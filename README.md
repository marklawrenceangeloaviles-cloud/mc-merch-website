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

## Deployment notes

GitHub stores the source code. A live store also needs a frontend host, a server for the Express API, and a hosted MySQL database. Set the production API URL in the frontend host and configure the backend environment variables in the backend host; never put database passwords, Gmail App Passwords, or the admin key in frontend variables or committed files.

Uploaded product images are currently saved on the backend's local disk. A hosted backend needs persistent file storage or object storage if those uploads must survive redeploys.
