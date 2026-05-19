# 📚 Smart Library Borrowing System

A full-stack web application built to manage book borrowing, cost calculation, expense tracking, and user balances among students.

## 🚀 Tech Stack
* **Backend:** Node.js, Express.js
* **Database:** MySQL (using Sequelize ORM)
* **Authentication:** JWT (JSON Web Tokens) & bcryptjs
* **Frontend:** Vanilla HTML, CSS (Glassmorphism UI), and JavaScript

## ✨ Features
* **Authentication:** Secure user signup, login, and profile fetching using JWT.
* **Book Catalog:** Preloaded database with 20 premium hardcoded books.
* **Borrowing Rules:** 
  * Students can only borrow **one book at a time**.
  * Prevents borrowing if the student has **pending dues/debt**.
  * Calculates estimated cost based on `pricePerDay × numberOfDays`.
* **Mocked Returns & Penalties:** 
  * Allows manual input of a return date to simulate past/future returns.
  * Automatically calculates overdue penalties (`duePerDay x overdue days`).
* **History & Payments:** 
  * Tracks complete borrowing history.
  * Simulates payment workflows (generating pending dues upon return and allowing students to clear their balance).
* **Dashboard:** Visual summary of active borrows, pending balances, total paid, and history count.

---

## 🛠️ Installation & Setup

### Prerequisites
1. Ensure you have **Node.js** installed on your machine.
2. Ensure you have **MySQL** installed and running (e.g., via XAMPP, MySQL Workbench, etc.).

### Step 1: Database Setup
Open your MySQL console or Workbench and run the following command to create the database:
```sql
CREATE DATABASE smart_library;
```

### Step 2: Backend Setup
1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install the required Node dependencies:
   ```bash
   npm install
   ```
3. Configure your Environment Variables. Open the `.env` file in the `backend` folder and ensure your MySQL credentials are correct (Update `DB_PASSWORD` if necessary):
   ```env
   DB_NAME=smart_library
   DB_USER=root
   DB_PASSWORD=YOUR_MYSQL_PASSWORD
   DB_HOST=localhost
   JWT_SECRET=super_secret_library_key_2024
   PORT=5000
   ```
4. Start the backend server:
   ```bash
   npm run dev
   ```
   *Note: Upon starting, the server will automatically sync the database schemas and seed the 20 hardcoded books into your MySQL database.*

### Step 3: Frontend Setup
The frontend uses Vanilla HTML/JS and relies on `fetch()`. To avoid CORS/Local file restrictions in modern browsers, run it through a simple local server.
1. Open a **new** terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Start a local static server:
   ```bash
   npx serve .
   ```
3. Open your browser and navigate to `http://localhost:3000` (or whichever port `npx serve` assigns).

---

## 🧪 Sample Login Credentials
You can either create a new account using the "Create an account" button on the UI, or use this sample account (if you register it first):
* **Email:** student@library.com
* **Password:** password123

---

## 📡 API Endpoints Overview

| Category | Method | Endpoint | Description |
|----------|--------|----------|-------------|
| **Auth** | `POST` | `/auth/signup` | Register a new student |
| **Auth** | `POST` | `/auth/login` | Authenticate and receive JWT |
| **Auth** | `GET`  | `/auth/profile` | Get current logged-in user profile |
| **Books** | `GET` | `/books` | Retrieve the 20 hardcoded books |
| **Borrow** | `POST` | `/borrows/validate` | Check if user is eligible to borrow |
| **Borrow** | `POST` | `/borrows` | Create a new active borrow record |
| **Borrow** | `GET`  | `/borrows/active` | Get the user's currently active borrow |
| **Borrow** | `POST` | `/borrows/:id/submit` | Simulate return, calculate fees & overdue |
| **History**| `GET`  | `/borrows/history` | View complete borrowing history |
| **Payments**| `GET` | `/payments/history` | View all pending and paid transactions |
| **Payments**| `POST`| `/payments/pay` | Simulate clearing all pending debts |
| **Dashboard**| `GET`| `/dashboard/summary` | Get aggregated stats for the UI |

---

## 🏛️ Project Architecture
The project strictly separates concerns. The backend acts as a stateless RESTful API. The frontend is a Single Page Application (SPA) that manages state dynamically via JavaScript, injecting UI updates into the DOM without refreshing the page. Foreign key constraints in the MySQL database strictly enforce data integrity between Users, Books, Borrows, and Payments.
