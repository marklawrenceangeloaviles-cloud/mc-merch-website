require('dotenv').config();

const cors = require('cors');
const express = require('express');
const { randomBytes, randomUUID, scrypt, createHash, timingSafeEqual } = require('node:crypto');
const nodemailer = require('nodemailer');
const fs = require('node:fs');
const path = require('node:path');
const multer = require('multer');
const pool = require('./db');

const app = express();
const port = Number(process.env.PORT || 3000);
const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
const frontendUrl = (process.env.FRONTEND_URL || frontendOrigin).replace(/\/+$/, '');
const smtpPort = Number(process.env.SMTP_PORT || 587);
const mailTransport = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD && process.env.SMTP_FROM
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
    })
  : null;
async function sendStoreEmail(to, subject, text) {
  if (!mailTransport) return 'not_configured';
  try {
    const safeHtml = text.replace(/[&<>"']/g, (character) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[character]).replace(/\n/g, '<br>');
    await mailTransport.sendMail({
      from: process.env.SMTP_FROM,
      to,
      subject,
      text,
      html: `<div style="margin:0;background:#171717;padding:32px 16px;color:#f5f5f5;font-family:Arial,sans-serif"><div style="max-width:600px;margin:auto;border:2px solid #087f3d;background:#101010"><div style="background:#087f3d;padding:18px 24px;color:#fff;font-weight:bold;letter-spacing:3px;font-family:monospace">MC MERCH</div><div style="padding:24px;line-height:1.7">${safeHtml}</div></div></div>`,
    });
    return 'sent';
  } catch (error) {
    console.error('Customer email could not be sent:', error.message);
    return 'failed';
  }
}
const productUploadsPath = path.join(__dirname, '..', 'uploads', 'products');
const frontendBuildPath = path.join(__dirname, '..', '..', 'frontend', 'dist');
const allowedImageTypes = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp' };
const builtInImageKeys = new Set([
  'limited-1', 'limited-2', 'limited-3', 'limited-4', 'limited-5',
  'best-1', 'best-2', 'best-3', 'best-4', 'best-5',
  'tshirt-1', 'tshirt-2', 'tshirt-3', 'tshirt-4', 'tshirt-5',
  'plushie-1', 'plushie-2', 'plushie-3', 'plushie-4', 'plushie-5',
  'accessory-1', 'accessory-2', 'accessory-3', 'accessory-4', 'accessory-5',
]);
const isProductImageKey = (key) => builtInImageKeys.has(key) || /^custom-[a-f0-9-]{36}\.(png|jpg|webp)$/.test(key);
fs.mkdirSync(productUploadsPath, { recursive: true });
const productUpload = multer({
  storage: multer.diskStorage({
    destination: productUploadsPath,
    filename: (_req, file, callback) => callback(null, `custom-${randomUUID()}${allowedImageTypes[file.mimetype] || '.bin'}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0, parts: 1, fieldNestingDepth: 1 },
  fileFilter: (_req, file, callback) => {
    if (!allowedImageTypes[file.mimetype]) return callback(new Error('Choose a PNG, JPG, or WebP image.'));
    callback(null, true);
  },
});

app.use(cors({ origin: frontendOrigin, credentials: true }));
app.use(express.json());
app.use('/uploads/products', express.static(productUploadsPath, { dotfiles: 'deny', index: false }));

function requireAdmin(req, res, next) {
  const configuredKey = process.env.ADMIN_API_KEY || '';
  const providedKey = req.get('authorization')?.replace(/^Bearer\s+/i, '') || '';
  const configuredBuffer = Buffer.from(configuredKey);
  const providedBuffer = Buffer.from(providedKey);
  if (!configuredKey) return res.status(503).json({ message: 'Admin access is not configured on the server.' });
  if (configuredBuffer.length !== providedBuffer.length || !timingSafeEqual(configuredBuffer, providedBuffer)) {
    return res.status(401).json({ message: 'The admin key is incorrect.' });
  }
  next();
}

function readSessionToken(req) {
  const cookies = req.headers.cookie || '';
  const cookie = cookies.split(';').map((part) => part.trim()).find((part) => part.startsWith('mc_merch_session='));
  return cookie ? cookie.slice('mc_merch_session='.length) : '';
}

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

async function findCustomer(req) {
  const token = readSessionToken(req);
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  const [rows] = await pool.execute(
    `SELECT c.id, c.full_name, c.email, d.phone, d.delivery_address
     FROM customer_sessions s JOIN customers c ON c.id = s.customer_id
     LEFT JOIN customer_delivery_details d ON d.customer_id = c.id
     WHERE s.session_hash = ? AND s.expires_at > NOW() LIMIT 1`,
    [hashToken(token)]
  );
  return rows[0] || null;
}

async function attachCustomer(req, res, next) {
  try {
    req.customer = await findCustomer(req);
    next();
  } catch (error) {
    console.error('Customer session lookup failed:', error.message);
    res.status(500).json({ message: 'We could not verify your account session.' });
  }
}

async function requireCustomer(req, res, next) {
  await attachCustomer(req, res, () => {
    if (!req.customer) return res.status(401).json({ message: 'Sign in to view your account.' });
    next();
  });
}

function hashPassword(password, salt) {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, (error, derivedKey) => error ? reject(error) : resolve(derivedKey.toString('hex')));
  });
}

async function startCustomerSession(customer, res) {
  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await pool.execute('INSERT INTO customer_sessions (customer_id, session_hash, expires_at) VALUES (?, ?, ?)', [customer.id, hashToken(token), expiresAt]);
  const [details] = await pool.execute('SELECT phone, delivery_address FROM customer_delivery_details WHERE customer_id = ? LIMIT 1', [customer.id]);
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `mc_merch_session=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=604800${secure}`);
  return { id: customer.id, name: customer.full_name, email: customer.email, phone: details[0]?.phone || '', deliveryAddress: details[0]?.delivery_address || '' };
}

app.post('/api/auth/register', async (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!name || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || password.length < 8 || password.length > 128) {
    return res.status(400).json({ message: 'Enter your name, a valid email, and a password of 8–128 characters.' });
  }
  try {
    const salt = randomBytes(16).toString('hex');
    const passwordHash = await hashPassword(password, salt);
    const [result] = await pool.execute('INSERT INTO customers (full_name, email, password_salt, password_hash) VALUES (?, ?, ?, ?)', [name, email, salt, passwordHash]);
    const user = await startCustomerSession({ id: result.insertId, full_name: name, email }, res);
    const emailNotification = await sendStoreEmail(
      email,
      'Welcome to MC Merch!',
      `Hi ${name},\n\nWelcome to MC Merch! Your account is ready. You can now sign in to view your account and orders.\n\nExplore the store: ${frontendUrl}\n\nThank you,\nMC Merch`
    );
    res.status(201).json({ user, emailNotification });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'An account with that email already exists.' });
    console.error('Customer registration failed:', error.message);
    res.status(500).json({ message: 'We could not create your account.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!email || !password) return res.status(400).json({ message: 'Enter your email and password.' });
  try {
    const [rows] = await pool.execute('SELECT id, full_name, email, password_salt, password_hash FROM customers WHERE email = ? LIMIT 1', [email]);
    const customer = rows[0];
    if (!customer) return res.status(401).json({ message: 'Email or password is incorrect.' });
    const submittedHash = Buffer.from(await hashPassword(password, customer.password_salt), 'hex');
    const savedHash = Buffer.from(customer.password_hash, 'hex');
    if (submittedHash.length !== savedHash.length || !timingSafeEqual(submittedHash, savedHash)) {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }
    const user = await startCustomerSession(customer, res);
    res.json({ user });
  } catch (error) {
    console.error('Customer login failed:', error.message);
    res.status(500).json({ message: 'We could not sign you in.' });
  }
});

app.post('/api/auth/forgot-password', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return res.status(400).json({ message: 'Enter a valid email address.' });
  }
  if (!mailTransport) {
    return res.status(503).json({ message: 'Password reset email is not configured yet. Set up the mail settings in backend/.env.' });
  }

  const genericMessage = 'If an account exists for that email, a password reset link will be sent.';
  try {
    const [customers] = await pool.execute('SELECT id FROM customers WHERE email = ? LIMIT 1', [email]);
    if (!customers.length) return res.json({ message: genericMessage });

    const customerId = customers[0].id;
    const token = randomBytes(32).toString('hex');
    await pool.execute('DELETE FROM customer_password_resets WHERE customer_id = ? AND used_at IS NULL', [customerId]);
    await pool.execute(
      'INSERT INTO customer_password_resets (customer_id, token_hash, expires_at) VALUES (?, ?, ?)',
      [customerId, hashToken(token), new Date(Date.now() + 30 * 60 * 1000)]
    );

    const resetUrl = `${frontendUrl}/reset-password?token=${token}`;
    try {
      await mailTransport.sendMail({
        from: process.env.SMTP_FROM,
        to: email,
        subject: 'Reset your MC Merch password',
        text: `Use this link to reset your MC Merch password. It expires in 30 minutes. If you did not request this, ignore this email.\n\n${resetUrl}`,
        html: `<p>Use this link to reset your MC Merch password. It expires in 30 minutes.</p><p><a href="${resetUrl}">Reset my password</a></p><p>If you did not request this, you can ignore this email.</p>`,
      });
    } catch (mailError) {
      await pool.execute('DELETE FROM customer_password_resets WHERE token_hash = ?', [hashToken(token)]).catch(() => {});
      console.error('Password reset email could not be sent:', mailError.message);
      return res.status(503).json({ message: 'We could not send the reset email. Check the mail settings and try again.' });
    }
    return res.json({ message: genericMessage });
  } catch (error) {
    console.error('Password reset request failed:', error.message);
    return res.status(500).json({ message: 'We could not start the password reset. Please try again.' });
  }
});

app.post('/api/auth/reset-password', async (req, res) => {
  const token = typeof req.body?.token === 'string' ? req.body.token : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!/^[a-f0-9]{64}$/.test(token) || password.length < 8 || password.length > 128) {
    return res.status(400).json({ message: 'Use a valid reset link and a password of 8–128 characters.' });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    const [resets] = await connection.execute(
      'SELECT customer_id FROM customer_password_resets WHERE token_hash = ? AND used_at IS NULL AND expires_at > NOW() LIMIT 1 FOR UPDATE',
      [hashToken(token)]
    );
    if (!resets.length) {
      await connection.rollback();
      return res.status(400).json({ message: 'This reset link is invalid or expired. Request a new one.' });
    }

    const customerId = resets[0].customer_id;
    const salt = randomBytes(16).toString('hex');
    const passwordHash = await hashPassword(password, salt);
    await connection.execute('UPDATE customers SET password_salt = ?, password_hash = ? WHERE id = ?', [salt, passwordHash, customerId]);
    await connection.execute('UPDATE customer_password_resets SET used_at = NOW() WHERE token_hash = ?', [hashToken(token)]);
    await connection.execute('DELETE FROM customer_sessions WHERE customer_id = ?', [customerId]);
    await connection.commit();
    return res.json({ message: 'Your password has been changed. You can now sign in with your new password.' });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error('Password reset failed:', error.message);
    return res.status(500).json({ message: 'We could not reset your password. Please request a new link.' });
  } finally {
    if (connection) connection.release();
  }
});

app.get('/api/auth/me', requireCustomer, (req, res) => {
  res.json({ user: { id: req.customer.id, name: req.customer.full_name, email: req.customer.email, phone: req.customer.phone || '', deliveryAddress: req.customer.delivery_address || '' } });
});

app.patch('/api/account/delivery-details', requireCustomer, async (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
  const deliveryAddress = typeof req.body?.deliveryAddress === 'string' ? req.body.deliveryAddress.trim() : '';
  if (!name || name.length > 120 || !phone || phone.length > 40 || !deliveryAddress || deliveryAddress.length > 500) {
    return res.status(400).json({ message: 'Enter a name, phone number, and delivery address within the allowed lengths.' });
  }
  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    await connection.execute('UPDATE customers SET full_name = ? WHERE id = ?', [name, req.customer.id]);
    await connection.execute(
      `INSERT INTO customer_delivery_details (customer_id, phone, delivery_address) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE phone = ?, delivery_address = ?`,
      [req.customer.id, phone, deliveryAddress, phone, deliveryAddress]
    );
    await connection.commit();
    res.json({ user: { id: req.customer.id, name, email: req.customer.email, phone, deliveryAddress } });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error('Customer delivery details save failed:', error.message);
    res.status(500).json({ message: 'We could not save your delivery details.' });
  } finally {
    if (connection) connection.release();
  }
});

app.post('/api/auth/logout', async (req, res) => {
  const token = readSessionToken(req);
  if (/^[a-f0-9]{64}$/.test(token)) await pool.execute('DELETE FROM customer_sessions WHERE session_hash = ?', [hashToken(token)]).catch(() => {});
  res.setHeader('Set-Cookie', 'mc_merch_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0');
  res.json({ message: 'Signed out.' });
});

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'mc-merch-backend', database: 'connected' });
  } catch (error) {
    console.error('Database health check failed:', error.message);
    res.status(503).json({ status: 'error', service: 'mc-merch-backend', database: 'disconnected' });
  }
});

app.get('/api/products', async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim().slice(0, 100) : '';
  const conditions = ['is_active = 1'];
  const values = [];
  if (search) {
    conditions.push('(name LIKE ? OR category LIKE ? OR COALESCE(badge, \'\') LIKE ?)');
    const term = `%${search}%`;
    values.push(term, term, term);
  }
  if (category) {
    conditions.push('category = ?');
    values.push(category);
  }
  try {
    const [rows] = await pool.execute(
      `SELECT id, sku, name, category, price, stock_quantity, image_key, badge, is_featured
       FROM products WHERE ${conditions.join(' AND ')} ORDER BY id ASC`,
      values
    );
    res.json({ products: rows.map((product) => ({
      id: product.id,
      sku: product.sku,
      productName: product.name,
      productCategory: product.category,
      price: Number(product.price),
      stockQuantity: product.stock_quantity === null ? null : Number(product.stock_quantity),
      imageKey: product.image_key,
      rating: product.badge,
      isFeatured: Boolean(product.is_featured),
    })) });
  } catch (error) {
    console.error('Product catalog load failed:', error.message);
    res.status(500).json({ message: 'We could not load the product catalog.' });
  }
});

app.get('/api/admin/products', requireAdmin, async (_req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, sku, name, category, price, stock_quantity, image_key, badge, is_featured, is_active FROM products ORDER BY id ASC'
    );
    res.json({ products: rows.map((product) => ({
      id: product.id,
      sku: product.sku,
      name: product.name,
      category: product.category,
      price: Number(product.price),
      stockQuantity: product.stock_quantity === null ? null : Number(product.stock_quantity),
      imageKey: product.image_key,
      badge: product.badge || '',
      isFeatured: Boolean(product.is_featured),
      isActive: Boolean(product.is_active),
    })) });
  } catch (error) {
    console.error('Admin product list failed:', error.message);
    res.status(500).json({ message: 'We could not load products.' });
  }
});

app.patch('/api/admin/products/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const { name, category, price, badge, isFeatured, isActive, imageKey, stockQuantity } = req.body || {};
  if (!Number.isSafeInteger(id) || id < 1 || typeof name !== 'string' || !name.trim() || name.trim().length > 180 ||
      typeof category !== 'string' || !category.trim() || category.trim().length > 100 ||
      !Number.isFinite(Number(price)) || Number(price) <= 0 || Number(price) > 9999999.99 ||
      (badge !== '' && badge !== null && (typeof badge !== 'string' || badge.length > 40)) ||
      (imageKey !== undefined && (typeof imageKey !== 'string' || imageKey.length > 60 || !isProductImageKey(imageKey))) ||
      (stockQuantity !== undefined && (stockQuantity === null || !Number.isSafeInteger(Number(stockQuantity)) || Number(stockQuantity) < 0 || Number(stockQuantity) > 1000000000)) ||
      typeof isFeatured !== 'boolean' || typeof isActive !== 'boolean') {
    return res.status(400).json({ message: 'Check the product name, category, price, badge, and visibility settings.' });
  }
  try {
    let finalImageKey = imageKey;
    let finalStockQuantity = stockQuantity;
    if (finalImageKey === undefined || finalStockQuantity === undefined) {
      const [existing] = await pool.execute('SELECT image_key, stock_quantity FROM products WHERE id = ?', [id]);
      if (!existing.length) return res.status(404).json({ message: 'Product not found.' });
      if (finalImageKey === undefined) finalImageKey = existing[0].image_key;
      if (finalStockQuantity === undefined) finalStockQuantity = existing[0].stock_quantity;
    }
    const [result] = await pool.execute(
      'UPDATE products SET name = ?, category = ?, price = ?, stock_quantity = ?, badge = ?, image_key = ?, is_featured = ?, is_active = ? WHERE id = ?',
      [name.trim(), category.trim(), Number(price).toFixed(2), finalStockQuantity ?? null, badge || null, finalImageKey, Number(isFeatured), Number(isActive), id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Product not found.' });
    res.json({ message: 'Product updated.' });
  } catch (error) {
    console.error('Admin product update failed:', error.message);
    res.status(500).json({ message: 'We could not update this product.' });
  }
});

app.post('/api/admin/uploads/products', requireAdmin, productUpload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Choose an image to upload.' });
  try {
    const bytes = await fs.promises.readFile(req.file.path);
    const isPng = bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    const isWebp = bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
    const valid = (req.file.mimetype === 'image/png' && isPng) ||
      (req.file.mimetype === 'image/jpeg' && isJpeg) ||
      (req.file.mimetype === 'image/webp' && isWebp);
    if (!valid) {
      await fs.promises.unlink(req.file.path);
      return res.status(400).json({ message: 'That file does not match a PNG, JPG, or WebP image.' });
    }
    res.status(201).json({ imageKey: req.file.filename, imageUrl: `/uploads/products/${req.file.filename}` });
  } catch (error) {
    await fs.promises.unlink(req.file.path).catch(() => {});
    console.error('Product image upload failed:', error.message);
    res.status(500).json({ message: 'We could not save that image.' });
  }
});

app.post('/api/admin/products', requireAdmin, async (req, res) => {
  const { sku, name, category, price, imageKey, badge, isFeatured, stockQuantity } = req.body || {};
  const initialStock = stockQuantity === undefined ? 5 : Number(stockQuantity);
  if (typeof sku !== 'string' || !/^[A-Z0-9-]{2,40}$/.test(sku.trim()) ||
      typeof name !== 'string' || !name.trim() || name.trim().length > 180 ||
      typeof category !== 'string' || !category.trim() || category.trim().length > 100 ||
      !Number.isFinite(Number(price)) || Number(price) <= 0 || Number(price) > 9999999.99 ||
      !isProductImageKey(imageKey) ||
      !Number.isSafeInteger(initialStock) || initialStock < 0 || initialStock > 1000000000 ||
      (badge !== '' && badge !== null && (typeof badge !== 'string' || badge.length > 40)) ||
      typeof isFeatured !== 'boolean') {
    return res.status(400).json({ message: 'Check the SKU, name, category, price, image, badge, and featured setting.' });
  }
  try {
    const [result] = await pool.execute(
      'INSERT INTO products (sku, name, category, price, stock_quantity, image_key, badge, is_featured, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)',
      [sku.trim(), name.trim(), category.trim(), Number(price).toFixed(2), initialStock, imageKey, badge || null, Number(isFeatured)]
    );
    res.status(201).json({ id: result.insertId, message: 'Product added.' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'That SKU is already in the catalog. Choose a unique SKU.' });
    console.error('Admin product creation failed:', error.message);
    res.status(500).json({ message: 'We could not add this product.' });
  }
});

app.post('/api/newsletter', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Enter a valid email address.' });
  }

  try {
    await pool.execute('INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)', [email]);
    return res.status(201).json({ message: 'Your email has been saved. Email updates are not configured yet.' });
  } catch (error) {
    console.error('Newsletter signup failed:', error.message);
    return res.status(500).json({ message: 'We could not save your signup. Please try again.' });
  }
});

app.post('/api/orders', attachCustomer, async (req, res) => {
  const { customerName, email, phone, address, items } = req.body || {};
  const validText = (value, maxLength) => typeof value === 'string' && value.trim().length > 0 && value.trim().length <= maxLength;

  if (!validText(customerName, 120) || !validText(email, 254) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      !validText(phone, 40) || !validText(address, 500)) {
    return res.status(400).json({ message: 'Please provide a valid name, email, phone number, and delivery address.' });
  }
  if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
    return res.status(400).json({ message: 'Your cart is empty or has too many different items.' });
  }

  const requestedByProduct = new Map();
  for (const item of items) {
    const sku = typeof item?.sku === 'string' ? item.sku.trim() : '';
    const productName = typeof item?.productName === 'string' ? item.productName.trim() : '';
    const quantity = Number(item?.quantity);
    if ((!sku && !productName) || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return res.status(400).json({ message: 'A cart item is invalid. Please refresh your cart and try again.' });
    }
    const key = sku ? `sku:${sku}` : `name:${productName}`;
    const combined = requestedByProduct.get(key);
    const nextQuantity = quantity + (combined?.quantity || 0);
    if (nextQuantity > 99) return res.status(400).json({ message: 'Product quantity is too large. Please update your cart.' });
    requestedByProduct.set(key, { sku, productName, quantity: nextQuantity });
  }
  const requestedItems = [...requestedByProduct.values()];
  requestedItems.sort((left, right) => (left.sku || left.productName).localeCompare(right.sku || right.productName));

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    const orderItems = [];
    for (const requested of requestedItems) {
      const lookup = requested.sku
        ? await connection.execute('SELECT id, sku, name, category, price, stock_quantity FROM products WHERE sku = ? AND is_active = 1 FOR UPDATE', [requested.sku])
        : await connection.execute('SELECT id, sku, name, category, price, stock_quantity FROM products WHERE name = ? AND is_active = 1 FOR UPDATE', [requested.productName]);
      const product = lookup[0][0];
      if (!product) {
        await connection.rollback();
        return res.status(400).json({ message: 'A product in your cart is no longer available. Please refresh your cart.' });
      }
      const stock = product.stock_quantity === null ? null : Number(product.stock_quantity);
      if (stock !== null && requested.quantity > stock) {
        await connection.rollback();
        return res.status(409).json({ message: `${product.name} has only ${stock} left in stock. Update your cart and try again.` });
      }
      orderItems.push({ id: product.id, sku: product.sku, productName: product.name, category: product.category, price: Number(product.price), quantity: requested.quantity, stock });
    }

    const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const [orderResult] = await connection.execute(
      'INSERT INTO orders (customer_id, customer_name, email, phone, shipping_address, total_amount, status, payment_method) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [req.customer?.id || null, customerName.trim(), email.trim().toLowerCase(), phone.trim(), address.trim(), total.toFixed(2), 'pending', 'cash_on_delivery']
    );
    for (const item of orderItems) {
      await connection.execute(
        'INSERT INTO order_items (order_id, product_name, product_category, unit_price, quantity, line_total) VALUES (?, ?, ?, ?, ?, ?)',
        [orderResult.insertId, item.productName, item.category, item.price.toFixed(2), item.quantity, (item.price * item.quantity).toFixed(2)]
      );
      if (item.stock !== null) {
        await connection.execute('UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?', [item.quantity, item.id]);
      }
    }
    await connection.commit();
    connection.release();
    connection = null;
    const orderNumber = `MC-${orderResult.insertId}`;
    const itemLines = orderItems.map((item) => `- ${item.productName} x ${item.quantity} — PHP ${(item.price * item.quantity).toFixed(2)}`).join('\n');
    const emailNotification = await sendStoreEmail(
      email.trim().toLowerCase(),
      `MC Merch order received: ${orderNumber}`,
      `Hi ${customerName.trim()},\n\nWe received your MC Merch order ${orderNumber}.\n\nItems:\n${itemLines}\n\nTotal: PHP ${total.toFixed(2)}\nPayment: Cash on Delivery\nStatus: Pending\n\nThe store will confirm delivery details with you. You can view account orders at ${frontendUrl}/account/orders.\n\nThank you for shopping with MC Merch!`
    );
    return res.status(201).json({ orderNumber, status: 'pending', paymentMethod: 'cash_on_delivery', total: Number(total.toFixed(2)), emailNotification });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error('Order creation failed:', error.message);
    return res.status(500).json({ message: 'We could not save your order. Please try again.' });
  } finally {
    if (connection) connection.release();
  }
});

app.get('/api/account/orders', requireCustomer, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT o.id, o.total_amount, o.status, o.payment_method, o.created_at,
              oi.product_name, oi.product_category, oi.unit_price, oi.quantity, oi.line_total
       FROM orders o LEFT JOIN order_items oi ON oi.order_id = o.id
       WHERE o.customer_id = ?
       ORDER BY o.created_at DESC, o.id DESC, oi.id ASC LIMIT 500`,
      [req.customer.id]
    );
    const grouped = new Map();
    for (const row of rows) {
      if (!grouped.has(row.id)) grouped.set(row.id, {
        orderNumber: `MC-${row.id}`,
        total: Number(row.total_amount),
        status: row.status,
        paymentMethod: row.payment_method,
        createdAt: row.created_at,
        items: [],
      });
      if (row.product_name) grouped.get(row.id).items.push({
        name: row.product_name,
        category: row.product_category,
        unitPrice: Number(row.unit_price),
        quantity: row.quantity,
        lineTotal: Number(row.line_total),
      });
    }
    res.json({ orders: [...grouped.values()] });
  } catch (error) {
    console.error('Customer order history failed:', error.message);
    res.status(500).json({ message: 'We could not load your order history.' });
  }
});

app.get('/api/admin/orders', requireAdmin, async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT o.id, o.customer_name, o.email, o.phone, o.shipping_address,
              o.total_amount, o.status, o.payment_method, o.created_at,
              oi.product_name, oi.product_category, oi.unit_price, oi.quantity, oi.line_total
       FROM orders o LEFT JOIN order_items oi ON oi.order_id = o.id
       ORDER BY o.created_at DESC, o.id DESC, oi.id ASC LIMIT 500`
    );
    const byId = new Map();
    for (const row of rows) {
      if (!byId.has(row.id)) {
        byId.set(row.id, {
          id: row.id,
          orderNumber: `MC-${row.id}`,
          customerName: row.customer_name,
          email: row.email,
          phone: row.phone,
          address: row.shipping_address,
          total: Number(row.total_amount),
          status: row.status,
          paymentMethod: row.payment_method,
          createdAt: row.created_at,
          items: [],
        });
      }
      if (row.product_name) byId.get(row.id).items.push({
        productName: row.product_name,
        category: row.product_category,
        unitPrice: Number(row.unit_price),
        quantity: row.quantity,
        lineTotal: Number(row.line_total),
      });
    }
    res.json({ orders: [...byId.values()] });
  } catch (error) {
    console.error('Admin order list failed:', error.message);
    res.status(500).json({ message: 'We could not load orders.' });
  }
});

app.patch('/api/admin/orders/:id/status', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const allowedStatuses = ['pending', 'confirmed', 'cancelled'];
  if (!Number.isSafeInteger(id) || id < 1 || !allowedStatuses.includes(req.body?.status)) {
    return res.status(400).json({ message: 'Choose a valid order and status.' });
  }
  try {
    const [orders] = await pool.execute('SELECT customer_name, email, status, total_amount, payment_method FROM orders WHERE id = ? LIMIT 1', [id]);
    if (!orders.length) return res.status(404).json({ message: 'Order not found.' });
    const order = orders[0];
    if (order.status === req.body.status) {
      return res.json({ orderNumber: `MC-${id}`, status: order.status, emailNotification: 'not_needed' });
    }
    const [result] = await pool.execute('UPDATE orders SET status = ? WHERE id = ?', [req.body.status, id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Order not found.' });
    const emailNotification = await sendStoreEmail(
      order.email,
      `MC Merch order MC-${id} is ${req.body.status}`,
      `Hi ${order.customer_name},\n\nYour MC Merch order MC-${id} has been updated.\n\nStatus: ${req.body.status}\nTotal: PHP ${Number(order.total_amount).toFixed(2)}\nPayment: ${order.payment_method === 'cash_on_delivery' ? 'Cash on Delivery' : 'As provided when ordering'}\n\nThank you,\nMC Merch`
    );
    res.json({ orderNumber: `MC-${id}`, status: req.body.status, emailNotification });
  } catch (error) {
    console.error('Order status update failed:', error.message);
    res.status(500).json({ message: 'We could not update the order.' });
  }
});

if (fs.existsSync(frontendBuildPath)) {
  app.use(express.static(frontendBuildPath, { dotfiles: 'deny', index: false }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) return next();
    res.sendFile(path.join(frontendBuildPath, 'index.html'), (error) => {
      if (error) next(error);
    });
  });
}

const server = app.listen(port, () => {
  console.log(`MC Merch API listening on http://localhost:${port}`);
});

app.use((error, _req, res, next) => {
  if (error instanceof multer.MulterError) {
    const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    return res.status(status).json({ message: error.code === 'LIMIT_FILE_SIZE' ? 'Image must be 5 MB or smaller.' : 'Choose one image file.' });
  }
  if (error.message === 'Choose a PNG, JPG, or WebP image.') return res.status(400).json({ message: error.message });
  next(error);
});

async function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
