# PROMPTS.md - AI Tooling Interaction History

This file records the prompts and instructions used during the development of the Car Dealership Inventory System TDD Kata.

---

## 1. Initial Prompt & Project Setup

```text
TDD Kata: Car Dealership Inventory System

Objective:
The goal of this kata is to design, build, and test a full-stack Car Dealership Inventory System. This project will test your skills in API development, database management, frontend implementation, testing, and modern development workflows, including the use of AI tools.

Core Requirements:
1. Backend API (RESTful): Node.js/TypeScript with Express/NestJS, Python, or Ruby.
2. Database: Connect to a database (MongoDB/PostgreSQL/SQLite).
3. User Authentication: Token-based auth (JWT) with user registration & login.
4. Protected API Endpoints:
   - Auth: POST /api/auth/register, POST /api/auth/login
   - Vehicles: POST /api/vehicles, GET /api/vehicles, GET /api/vehicles/search, PUT /api/vehicles/:id, DELETE /api/vehicles/:id (Admin)
   - Inventory: POST /api/vehicles/:id/purchase, POST /api/vehicles/:id/restock (Admin)
5. Frontend Application: HTML5, CSS3, Tailwind, React.
6. Process & Guidelines:
   - 1. Test-Driven Development (TDD): Write tests before implementing functionality. Red-Green-Refactor pattern in commit history.
   - 4. AI Usage Policy: Add AI co-author to git commits. README with "My AI Usage" section. PROMPTS.md file with chat history.
```

---

## 2. Directory Structure & Dependencies Setup

```text
First we need to create all professional directory structure with all needed dependencies and make sure to follow TDD with Red-Green-Refactor commits for every feature.
```

- Created `backend/package.json` with `express`, `mongoose`, `jsonwebtoken`, `bcryptjs`, `cors`, `jest`, `supertest`, `mongodb-memory-server`.
- Created `frontend/package.json` with `react`, `vite`, `tailwindcss`, `lucide-react`, `axios`.
- Pushed initial commit: `chore: setup project directory structure and dependencies`.

---

## 3. TDD Cycle 1: User Registration (`POST /api/auth/register`)

```text
Implement User Registration with TDD Red-Green-Refactor cycles and commit each stage to git with AI co-author.
```

- **RED**: Added failing integration test in `backend/__tests__/auth.test.js`.
  - Commit: `test(auth): add failing tests for user registration (RED)`
- **GREEN**: Implemented `User` schema and `registerUser` controller in `authController.js` & `authRoutes.js`.
  - Commit: `feat(auth): implement user registration endpoint (GREEN)`
- **REFACTOR**: Added email normalization and response payload sanitizer.
  - Commit: `refactor(auth): refine registration input validation and payload sanitization (REFACTOR)`

---

## 4. TDD Cycle 2: User Login & JWT Auth Middleware (`POST /api/auth/login`, `protect`, `adminOnly`)

```text
Implement User Login and JWT Auth middleware following Red-Green-Refactor commits.
```

- **RED**: Added failing test cases for login, invalid password, missing token, and admin authorization.
  - Commit: `test(auth): add failing tests for user login and JWT auth middleware (RED)`
- **GREEN**: Implemented `loginUser` controller and `protect`/`adminOnly` middleware functions.
  - Commit: `feat(auth): implement user login and JWT authentication middleware (GREEN)`
- **REFACTOR**: Extracted token header helper and added token expiration error handling.
  - Commit: `refactor(auth): clean up auth middleware and JWT error handling (REFACTOR)`

---

## 5. TDD Cycle 3: Vehicle Creation & Listing (`POST /api/vehicles` & `GET /api/vehicles`)

```text
Implement Vehicle Creation (Admin protected) and Listing endpoints following TDD Red-Green-Refactor commits.
```

- **RED**: Added failing tests in `backend/__tests__/vehicle.test.js`.
  - Commit: `test(vehicles): add failing tests for creating and listing vehicles (RED)`
- **GREEN**: Implemented `Vehicle` Mongoose schema and `createVehicle`/`getVehicles` handlers.
  - Commit: `feat(vehicles): implement vehicle creation and listing endpoints (GREEN)`
- **REFACTOR**: Refactored number parsing, input trimming, and default fallback image handling.
  - Commit: `refactor(vehicles): optimize vehicle list query and schema input handling (REFACTOR)`

---

## 6. TDD Cycle 4: Vehicle Search & Filtering (`GET /api/vehicles/search`)

```text
Implement Vehicle Search & Filtering by make, model, category, and price range with TDD Red-Green-Refactor commits.
```

- **RED**: Added failing tests for case-insensitive make search, category filtering, and price range bounds.
  - Commit: `test(vehicles): add failing tests for vehicle search and filtering (RED)`
- **GREEN**: Implemented `searchVehicles` controller and `/search` route.
  - Commit: `feat(vehicles): implement vehicle search and filtering endpoint (GREEN)`
- **REFACTOR**: Extracted `buildVehicleQuery` helper and added regex escaping.
  - Commit: `refactor(vehicles): polish search filter logic and regex sanitization (REFACTOR)`

---

## 7. TDD Cycle 5: Vehicle Update & Delete (`PUT /api/vehicles/:id` & `DELETE /api/vehicles/:id`)

```text
Implement Vehicle Update and Delete endpoints (Admin only) with TDD Red-Green-Refactor commits.
```

- **RED**: Added failing tests for updating price/stock and deleting vehicles.
  - Commit: `test(vehicles): add failing tests for update and delete vehicle endpoints (RED)`
- **GREEN**: Implemented `updateVehicle` and `deleteVehicle` route handlers.
  - Commit: `feat(vehicles): implement vehicle update and delete endpoints (GREEN)`
- **REFACTOR**: Added ObjectId format validation and 404 response handling.
  - Commit: `refactor(vehicles): streamline update/delete authorization and ObjectId validation (REFACTOR)`

---

## 8. TDD Cycle 6: Inventory Purchase & Restock (`POST /api/vehicles/:id/purchase` & `POST /api/vehicles/:id/restock`)

```text
Implement Vehicle Purchase (decrement stock) and Restock (Admin increment stock) endpoints with TDD Red-Green-Refactor commits.
```

- **RED**: Added failing tests in `backend/__tests__/inventory.test.js`.
  - Commit: `test(inventory): add failing tests for purchase and restock operations (RED)`
- **GREEN**: Implemented `purchaseVehicle` and `restockVehicle` controllers.
  - Commit: `feat(inventory): implement vehicle purchase and restock endpoints (GREEN)`
- **REFACTOR**: Refactored to atomic Mongoose `$inc` operations (`findOneAndUpdate`).
  - Commit: `refactor(inventory): enhance stock boundary checks and atomic updates (REFACTOR)`

---

## 9. Frontend Application & Documentation

```text
Build luxury single-page application (SPA) using React and Tailwind CSS with search filters, vehicle cards, purchase flow, admin controls, and complete documentation.
```

- Developed React SPA with components: `Navbar`, `VehicleCard`, `AuthModal`, `VehicleModal`, `RestockModal`, `Toast`.
- Created MongoDB seed script `backend/src/seed.js` for local database (`mongodb://localhost:27017/car-dealership`).
- Built production bundle with Vite.
- Generated `README.md` and `PROMPTS.md`.
- Commit: `docs: add comprehensive README with My AI Usage section and PROMPTS.md`.
