# 🚗 Smart Parking Management System

A full-stack web application that enables users to reserve parking slots, manage bookings, and complete payments with a clean and reliable user experience.

---

## 📌 Features

* 🔐 User Authentication (Register/Login)
* 📅 Date-based Parking Slot Booking
* 🚫 Overlap Prevention (No double booking)
* 💳 Payment System (Pay Now / Pay Later)
* ⏳ Auto-expiry for unpaid reservations
* 📊 Reservation Management Dashboard
* 🔔 Global Toast Notifications (Real-time feedback)
* ⚡ Concurrency-safe backend (transactions + locking)

---

## 🛠 Tech Stack

### Backend

* Node.js (Express)
* MySQL (mysql2/promise)
* Transactions + Row-level locking

### Frontend

* React (Vite)
* Axios
* React Router

---

## 📂 Project Structure

```
Smart-Parking-Management-System/
│
├── smart-parking-backend/
├── smart-parking-frontend/
└── .gitignore
```

---

# 🚀 Setup Guide (Run Locally)

---

## 🔴 Prerequisites

Make sure you have:

* Node.js (v16 or higher)
* MySQL Server
* Git

Verify installation:

```
node -v
npm -v
mysql -u root -p
git --version
```

---

## 🟡 Step 1 — Clone Repository

```
git clone https://github.com/AdityaGG11/Smart-Parking-Management-System.git
cd Smart-Parking-Management-System
```

---

## 🟡 Step 2 — Backend Setup

```
cd smart-parking-backend
npm install
```

---

### ⚙️ Create `.env` File

Create a file:

```
smart-parking-backend/.env
```

Add:

```
PORT=5000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=smart_parking
```

---

## 🟡 Step 3 — Database Setup

Open MySQL and run:

```sql
CREATE DATABASE smart_parking;
USE smart_parking;

CREATE TABLE User (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100) UNIQUE,
  password VARCHAR(255)
);

CREATE TABLE ParkingSlot (
  id INT AUTO_INCREMENT PRIMARY KEY,
  status ENUM('available','occupied') DEFAULT 'available'
);

CREATE TABLE Reservation (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  slot_id INT,
  vehicle_type VARCHAR(50),
  start_date DATE,
  end_date DATE,
  total_days INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Payment (
  id INT AUTO_INCREMENT PRIMARY KEY,
  reservation_id INT,
  amount INT,
  status ENUM('pending','paid','failed'),
  transaction_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

### ➕ Insert Sample Parking Slots

```sql
INSERT INTO ParkingSlot (status)
VALUES 
('available'), ('available'), ('available'),
('available'), ('available'), ('available');
```

---

## 🟡 Step 4 — Run Backend

```
npm run dev
```

Expected:

```
Server running on http://localhost:5000
```

---

## 🟡 Step 5 — Frontend Setup

```
cd ../smart-parking-frontend
npm install
```

---

## 🟡 Step 6 — Run Frontend

```
npm run dev
```

Open:

```
http://localhost:5173
```

---

# 🟢 Application Flow

1. Register/Login
2. Select date
3. View available slots
4. Reserve slot
5. Choose:

   * Pay Now
   * Pay Later
6. Manage reservations
7. Cancel or complete payment

---

# ⚠️ Important Notes

* Backend must be running before frontend
* `.env` file must NOT be committed to Git
* Database must be created manually
* Slot availability is computed dynamically (not stored)

---

# ❗ Common Issues & Fixes

### ❌ Database Connection Error

✔ Check `.env` credentials

---

### ❌ Port Already in Use

Change:

```
PORT=5001
```

---

### ❌ No Slots Visible

Run:

```sql
SELECT * FROM ParkingSlot;
```

---

### ❌ Payment Fails

✔ Ensure backend is running
✔ Ensure reservation is valid

---

# 🧠 Key System Design Rules

* Backend is the single source of truth
* No frontend business logic duplication
* No overlapping reservations
* Payment handled strictly via backend
* UI reflects backend state accurately

---

# 🎯 Final Status

✔ Fully functional system
✔ Backend logic complete
✔ Frontend UX stable
✔ End-to-end tested
✔ Ready for demo / academic submission

---

# 🚀 Future Improvements

* UI/UX enhancements
* Mobile responsiveness
* Admin dashboard
* Real payment gateway integration (Stripe/Razorpay)

---

# 👨‍💻 Author

**Aditya Kumar**

---

# ⭐ If you like this project

Give it a ⭐ on GitHub!
