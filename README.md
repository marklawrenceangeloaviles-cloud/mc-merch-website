# MC Merch

A Minecraft-themed shop built with React, Vite, and Tailwind CSS, with an Express and MySQL backend.

## Run locally

### 1. Prepare MySQL

Create the `mc_merch` database, then run these scripts from MySQL Workbench in order:

1. `backend/sql/products.sql`
2. `backend/sql/orders.sql`
3. `backend/sql/newsletter.sql`
4. `backend/sql/accounts.sql`
5. `backend/sql/product_stock.sql`
6. `backend/sql/password_reset.sql`
7. `backend/sql/customer_delivery_details.sql`

### 2. Start the backend

In a terminal:

```powershell
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env`, then fill in the local MySQL password, a private admin key, and the Gmail SMTP App Password. Keep `.env` private; it is excluded from Git.

Start the API:

```powershell
npm run dev
```

The health check is `http://localhost:3000/api/health`.

### 3. Start the frontend

In a second terminal:

```powershell
cd frontend
npm install
```

Copy `frontend/.env.example` to `frontend/.env`, then run:

```powershell
npm run dev
```

Vite prints the local website address in the terminal, usually `http://localhost:5173`.

## Test deployment (Railway Free)

The app can run as one web service: Express serves both the API and the built React site from the same address. Add a MySQL service in the same Railway project. Railway's current Free plan includes $5 of monthly usage credit and does not require a card. Services sleep when idle and stop if the credit runs out; stay on Free and do not upgrade for this test.

1. Push the latest `main` branch to GitHub, then create a Railway project from this private repository.
2. Add a MySQL service to the same project. The app will connect over Railway's private network. For the one-time schema import from MySQL Workbench, temporarily enable Public Access (TCP Proxy) on the database; turn it off again after the import. The proxy uses a small amount of metered network egress.
3. On the web service, leave the root directory as `/`, set build command to `npm run build`, and start command to `npm start`.
4. Add these variables to the web service, using Railway's reference-variable picker for the MySQL service:

   - `DB_HOST` = MySQL service `MYSQLHOST`
   - `DB_PORT` = MySQL service `MYSQLPORT`
   - `DB_USER` = MySQL service `MYSQLUSER`
   - `DB_PASSWORD` = MySQL service `MYSQLPASSWORD`
   - `DB_NAME` = `mc_merch`
   - `FRONTEND_ORIGIN` = the web service's `https://<domain>` address
   - `FRONTEND_URL` = the same `https://<domain>` address
   - `ADMIN_API_KEY` = a long random value you generate locally

   Keep secret values in Railway's Variables tab, never in GitHub or frontend variables. Add `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM` there only if hosted password-reset and order emails are needed.
5. If uploaded product images should survive redeploys, attach a persistent volume to the web service at `/app/backend/uploads`. The Free plan currently includes one 0.5 GB volume.
6. Generate the web service's public domain. Use that domain as `FRONTEND_ORIGIN` and `FRONTEND_URL`, then redeploy.
7. In MySQL Workbench, connect using the host, port, username, and password shown in the MySQL service's `MYSQL_PUBLIC_URL`. Create the `mc_merch` database and run the seven SQL scripts listed in **Prepare MySQL** above against it. Turn off Public Access when finished. Use only this empty test database; do not copy local customer or order records.
8. Open `https://<domain>/api/health`. It should report `status: ok` and `database: connected`; then open `https://<domain>` to test the store.

The free service may take a little time to wake after being idle. This is a test deployment: orders are saved as requests and COD is not a payment. Do not enter real customer or payment details. Uploaded images can be lost on redeploy without the volume above.
