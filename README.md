# Bank Ledger
A REST API for a double-entry bank ledger built with Node.js, Express, and MongoDB. Users can register, open accounts, transfer funds between accounts, and check balances. Transactions are recorded immutably in a ledger, and email notifications are sent for registration and completed transfers.
## Features
- **User authentication** — Register and login with JWT (cookie or Bearer token)
- **Account management** — Create bank accounts linked to authenticated users
- **Fund transfers** — Move money between accounts with balance and status validation
- **Double-entry ledger** — Every transaction creates paired debit/credit ledger entries; balance is derived from the ledger, not stored on the account
- **Idempotent transactions** — Each transaction uses a unique idempotency key to prevent duplicate processing
- **MongoDB transactions** — Transfers run inside a database session for consistency
- **Admin fund injection** — Admin users can add funds to any account via a system account
- **Email notifications** — Welcome and transaction emails via Gmail OAuth2 (Nodemailer)
## Tech Stack
| Layer        | Technology                          |
| ------------ | ----------------------------------- |
| Runtime      | Node.js                             |
| Framework    | Express 5                           |
| Database     | MongoDB (Mongoose)                  |
| Auth         | JWT, bcrypt, cookie-parser          |
| Email        | Nodemailer (Gmail OAuth2)           |
## Architecture
Balances are **not** stored directly on accounts. Each transfer creates:
1. A **transaction** record (`PENDING` → `COMPLETED`)
2. Two **ledger** entries — a debit on the source account and a credit on the destination account
Account balance is computed as `totalCredit - totalDebit` from ledger entries. Ledger records are immutable (updates and deletes are blocked at the schema level).
User ──► Account ──► Ledger ◄── Transaction │ debit / credit

## Project Structure
bank_ledger/ ├── server.js # Entry point, DB connection, server start ├── src/ │ ├── app.js # Express app and route mounting │ ├── config/ │ │ └── database.js # MongoDB connection │ ├── controller/ │ │ ├── auth.controller.js │ │ ├── account.controller.js │ │ └── transaction.controller.js │ ├── middleware/ │ │ └── auth.middleware.js │ ├── model/ │ │ ├── user.model.js │ │ ├── account.model.js │ │ ├── transaction.model.js │ │ └── ledger.model.js │ ├── router/ │ │ ├── auth.router.js │ │ ├── account.router.js │ │ └── transaction.router.js │ └── service/ │ └── email.service.js ├── package.json └── .env # Environment variables (not committed)

## Prerequisites
- Node.js 18+
- MongoDB instance (local or Atlas)
- Gmail account with OAuth2 credentials (for email notifications)
## Environment Variables
Create a `.env` file in the project root:
```env
# Database
MONGO_URI=mongodb://localhost:27017/bank_ledger
# JWT
JWT_SECRET=your_jwt_secret_here
# Email (Gmail OAuth2)
EMAIL_USER=your@gmail.com
CLIENT_ID=your_google_oauth_client_id
CLIENT_SECRET=your_google_oauth_client_secret
REFRESH_TOKEN=your_google_oauth_refresh_token
# Optional
APP_URL=http://localhost:3000
Installation
git clone <repository-url>
cd bank_ledger
npm install
Running the Server
Development (with auto-reload):

npm run dev
Production:

npm start
The server starts on port 3000 by default.

Authentication
Protected routes require a JWT, provided either as:

An HTTP cookie named token (set automatically on register/login), or
An Authorization header: Bearer <token>
The add funds endpoint requires an admin user (role: "admin"). Create an admin user directly in MongoDB or seed one before using that route.

API Reference
Base URL: http://localhost:3000

Auth
Method	Endpoint	Auth	Description
POST
/api/auth/register
No
Register a new user
POST
/api/auth/login
No
Login and get token
Register / Login body:

{
  "email": "user@example.com",
  "name": "Jane Doe",
  "password": "securepassword"
}
Login only requires email and password.

Accounts
Method	Endpoint	Auth	Description
POST
/api/account/createAccount
Yes
Create an account for the logged-in user
Response (201):

{
  "status": "SUCCESS",
  "account": {
    "_id": "...",
    "user": "...",
    "status": "ACTIVE",
    "currency": "INR"
  }
}
Transactions
Method	Endpoint	Auth	Description
POST
/api/transaction/create
Yes
Transfer funds between two accounts
POST
/api/transaction/add-funds
Admin
Inject funds from the system account
POST
/api/transaction/balance/:id
Yes
Get balance for an account by ID
Create transaction body:

{
  "fromAccount": "<source_account_id>",
  "toAccount": "<destination_account_id>",
  "amount": 1000
}
Add funds body (admin only):

{
  "toAccount": "<destination_account_id>",
  "amount": 5000
}
Get balance:

POST /api/transaction/balance/<account_id>
Balance response (200):

{
  "status": "success",
  "message": {
    "balance": 5000
  }
}
Business Rules
Accounts must be in ACTIVE status to send or receive transfers
Transfer amount must be greater than 0 and less than 1,000,000,000
Source account must have sufficient balance
Destination account balance after credit must not exceed 1,000,000,000
Ledger entries cannot be modified or deleted after creation
Each transaction is assigned an idempotency key server-side
Example Workflow
# 1. Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","name":"Jane","password":"password123"}'
# 2. Create account (use token from register/login)
curl -X POST http://localhost:3000/api/account/createAccount \
  -H "Authorization: Bearer <token>"
# 3. Add funds (admin token required)
curl -X POST http://localhost:3000/api/transaction/add-funds \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{"toAccount":"<account_id>","amount":10000}'
# 4. Transfer between accounts
curl -X POST http://localhost:3000/api/transaction/create \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"fromAccount":"<from_id>","toAccount":"<to_id>","amount":500}'
# 5. Check balance
curl -X POST http://localhost:3000/api/transaction/balance/<account_id> \
  -H "Authorization: Bearer <token>"
Scripts
Command	Description
npm start
Start the server
npm run dev
Start with nodemon (hot reload)
npm test
Not configured yet
License
ISC

---
A few notes on what I included:
- **Double-entry ledger** is called out as the core design — that’s the main differentiator of this project.
- **Admin setup** is mentioned because `add-funds` requires a user with `role: "admin"` and a linked system account; there’s no seed script in the repo yet.
- **Env vars** are listed by name only (from your code), not copied from `.env`.
If you want, I can also add sections for Docker, Postman c
