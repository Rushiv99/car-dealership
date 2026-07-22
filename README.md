# 🚗 Car Dealership Inventory System (TDD Kata)

A full-stack luxury Car Dealership Inventory System built following strict **Test-Driven Development (TDD)** principles with a complete Red-Green-Refactor git commit history. The application features a RESTful Express/MongoDB backend API and a modern, responsive React + Tailwind CSS single-page application (SPA).

---

## 🌟 Key Features

### 🔑 Authentication & Role Authorization
- **JWT Token Authentication**: Secure token-based auth for user sessions.
- **Role-Based Access Control**:
  - **Standard Users**: Browse inventory, search/filter vehicles, purchase available vehicles.
  - **Admin Managers**: Full inventory management rights (Add new vehicles, Update details, Restock quantities, and Delete vehicles).

### 🚘 Vehicle & Inventory Management
- **Catalog Browsing**: View all available luxury vehicles with price, stock status, category, and specifications.
- **Search & Filtering**: Filter by Make, Model, Category (Sports, SUV, Electric, Sedan, Wagon, Hypercar), and Price Range.
- **Atomic Stock Management**: Purchasing automatically decrements quantity; restocking increments stock. Purchase button automatically disables when quantity reaches 0.

---

## 🏗️ Technology Stack

- **Backend**: Node.js, Express.js, MongoDB, Mongoose ODM, JWT (`jsonwebtoken`), `bcryptjs`, CORS.
- **Testing Suite**: Jest, Supertest, `mongodb-memory-server` (isolated in-memory test runner).
- **Frontend**: React (Vite), Tailwind CSS, Lucide React icons, Axios.
- **Database**: MongoDB (Local Compass instance at `mongodb://localhost:27017/car-dealership`).

---

## 🚦 Local Setup & Running Guide

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [MongoDB](https://www.mongodb.com/) running locally (e.g. MongoDB Compass at `mongodb://localhost:27017`)

---

### 1️⃣ Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# (Optional) Seed initial demo vehicles and accounts into MongoDB
node src/seed.js

# Start backend dev server (runs on http://localhost:5000)
npm run dev
```

#### Demo Accounts (Created by `seed.js`)
- **Admin Account**: `admin@dealership.com` / `adminpassword123`
- **Customer Account**: `user@example.com` / `password123`

---

### 2️⃣ Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start Vite dev server (runs on http://localhost:5173)
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🧪 Test Suite Execution (TDD)

The backend features an isolated, in-memory MongoDB test suite (`mongodb-memory-server`) to ensure 100% test independence and rapid execution.

```bash
cd backend
npm test
```

### Test Results Summary
```text
PASS __tests__/inventory.test.js
PASS __tests__/vehicle.test.js
PASS __tests__/auth.test.js

Test Suites: 3 passed, 3 total
Tests:       25 passed, 25 total
Snapshots:   0 total
Time:        19.049 s
```

---

## 🔄 TDD Commit History (Red-Green-Refactor)

The project history documents strict Red-Green-Refactor commit cycles for every core feature:

1. `chore: setup project directory structure and dependencies`
2. 🔴 `test(auth): add failing tests for user registration (RED)`
3. 🟢 `feat(auth): implement user registration endpoint (GREEN)`
4. 🔵 `refactor(auth): refine registration input validation and payload sanitization (REFACTOR)`
5. 🔴 `test(auth): add failing tests for user login and JWT auth middleware (RED)`
6. 🟢 `feat(auth): implement user login and JWT authentication middleware (GREEN)`
7. 🔵 `refactor(auth): clean up auth middleware and JWT error handling (REFACTOR)`
8. 🔴 `test(vehicles): add failing tests for creating and listing vehicles (RED)`
9. 🟢 `feat(vehicles): implement vehicle creation and listing endpoints (GREEN)`
10. 🔵 `refactor(vehicles): optimize vehicle list query and schema input handling (REFACTOR)`
11. 🔴 `test(vehicles): add failing tests for vehicle search and filtering (RED)`
12. 🟢 `feat(vehicles): implement vehicle search and filtering endpoint (GREEN)`
13. 🔵 `refactor(vehicles): polish search filter logic and regex sanitization (REFACTOR)`
14. 🔴 `test(vehicles): add failing tests for update and delete vehicle endpoints (RED)`
15. 🟢 `feat(vehicles): implement vehicle update and delete endpoints (GREEN)`
16. 🔵 `refactor(vehicles): streamline update/delete authorization and ObjectId validation (REFACTOR)`
17. 🔴 `test(inventory): add failing tests for purchase and restock operations (RED)`
18. 🟢 `feat(inventory): implement vehicle purchase and restock endpoints (GREEN)`
19. 🔵 `refactor(inventory): enhance stock boundary checks and atomic updates (REFACTOR)`
20. 🎨 `feat(frontend): implement React + Tailwind CSS SPA for car dealership`
21. 📝 `docs: add comprehensive README with My AI Usage section and PROMPTS.md`

---

## 🤖 My AI Usage

### AI Tools Employed
- **Antigravity AI / Gemini 3.6 Flash (High)**: Pair programming AI assistant used throughout the entire lifecycle of the kata.

### How AI Was Utilized
1. **TDD Suite Architecture & Test Generation**: Used AI to generate clean Jest and Supertest integration tests against `mongodb-memory-server` prior to writing controller logic (RED phase).
2. **Boilerplate & Controller Implementation**: Used AI to scaffold Mongoose models (`User`, `Vehicle`) and Express routes/controllers (`authController`, `vehicleController`) to pass tests (GREEN phase).
3. **Refactoring & Code Quality**: Prompted AI to introduce atomic Mongoose update operations (`$inc`), regex escaping for search filters, and standard response sanitizers (REFACTOR phase).
4. **UI Styling & Aesthetics**: Used AI to design a modern dark glassmorphic React frontend with Tailwind CSS, custom badges, toast notifications, and interactive modals.
5. **Git Co-authorship**: Appended `Co-authored-by: Antigravity AI <AI@users.noreply.github.com>` trailer to all commits generated with AI pair programming.

### Reflection on AI Workflow Impact
Using AI as a pair programmer accelerated the TDD feedback loop significantly. It allowed rapid iteration through Red-Green-Refactor cycles by quickly translating requirements into failing test specifications, then synthesizing clean, robust code to satisfy those tests. AI assistance proved particularly effective for edge-case handling (such as stock boundary assertions and Mongoose query sanitization) while ensuring code maintainability and adherence to SOLID principles.

---

## 📄 License
ISC License
