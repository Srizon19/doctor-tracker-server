# Doctor Tracker – Secure Administrative Portal

## 📝 Description
Doctor Tracker is a secure, full-stack administrative web application designed to streamline the management of medical staff and their corresponding patients. Built with a focus on performance optimization, clean UX, and data visualization, the portal provides administrators with a real-time dashboard to analyze patient growth, doctor workloads, and condition statistics. The application leverages a decoupled architecture, utilizing Next.js Server Components for instant, secure data fetching, and an Express/MongoDB backend for robust, indexed data persistence.

---

## 🚀 Setup Guide (Local Installation)

### Prerequisites
- Node.js (v18 or higher)
- MongoDB Atlas Account (or local MongoDB)
- Git

### 1. Backend Setup (Express + MongoDB)
```bash
# Clone the repository
git clone https://github.com/Srizon19/doctor-tracker-server.git
cd doctor-tracker-server

# Install dependencies
npm install

```

### Create a .env file in the backend root. Here is the .env.example:

```bash
# Server Configuration
PORT=4000
CLIENT_ORIGIN=http://localhost:3000

# Database Configuration
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/doctor-tracker?retryWrites=true&w=majority

# Authentication
JWT_SECRET=super_secret_random_string_at_least_32_characters_long

```

### Seed the database with initial demo data (Admin, Doctors, and Patients):

```bash
node seed.js

```

### Start the backend development server:

```bash
npm run dev
```

## Step 2: Frontend Setup (Next.js)

Open a new terminal window:

```bash
# Clone the repository
git clone https://github.com/your-username/doctor-tracker-client.git
cd doctor-tracker-client

# Install dependencies
npm install
```

Create a .env.local file in the frontend root. Here is the .env.example:

```bash
# URL of the Express backend
API_INTERNAL_URL=http://localhost:4000

# Must match the JWT_SECRET from the backend
JWT_SECRET=super_secret_random_string_at_least_32_characters_long

```

Start the frontend development server:

```bash
npm run dev
```

Visit http://localhost:3000 and log in using the demo credentials:

- Email: admin@doctortracker.app

- Password: Admin@123

## System Architecture

The application uses a decoupled, same-origin proxy architecture to ensure maximum security and performance across different deployment platforms (Vercel + Render).

### High-Level Data Flow & Service Interactions:

- Client (Browser): The user accesses the Next.js frontend (Vercel). The browser holds a first-party httpOnly cookie containing a JWT.
 
- Edge Network (Next.js Middleware): Requests to protected routes (/dashboard, /doctors, /patients) are intercepted at the Edge. The middleware verifies the JWT using jose. If invalid, the user is redirected to /login.

- Server Components (Vercel): For initial page loads, Next.js Server Components read the httpOnly cookie and forward it to the Express API via a secure, server-to-server fetch request.

- Rewrite Proxy: For client-side mutations (POST/PUT/DELETE), requests are sent to /api/*. Next.js rewrites proxy these requests to the Express backend. This ensures the browser treats the API as same-origin.

- Backend (Express): The API validates the JWT, queries MongoDB using indexed fields, and returns the JSON response.

- Database (MongoDB Atlas): Stores the Users, Doctors, and Patients collections.

## Technical Decisions

### Decision 1: Next.js Rewrites as a Same-Origin Proxy (Instead of CORS + Third-Party Cookies)

**The Problem:** The frontend (Vercel) and backend (Render) are hosted on different domains. If the browser called the Render API directly, the httpOnly authentication cookie would be treated as a third-party cookie. Modern browsers (Safari, Chrome) block third-party cookies by default, which would break authentication. Setting SameSite=None weakens CSRF protection.

**The Solution:** We configured Next.js rewrites to forward all /api/* requests to the Render backend. The browser thinks it is communicating with the Vercel domain, so the Express backend's Set-Cookie header is attributed to Vercel. This ensures the cookie is first-party, allowing us to use strict SameSite=Lax protection, preventing CSRF attacks while guaranteeing cross-browser compatibility.


### Decision 2: URL `searchParams` and Server Components over Redux/Context API

**The Problem:** 
Traditional React SPAs rely on global state (Redux/Context) to manage pagination, search queries, and filters. This increases bundle size, causes unnecessary client-side re-renders, and breaks the browser's back/forward navigation.

**The Solution:** 
Because we use the Next.js App Router, we eliminated global state for data fetching entirely. 

- **Filtering & Pagination:** We store search queries, filters, and page numbers directly in the URL `searchParams` (e.g., `/patients?condition=Diabetes&page=2`). The Server Component reads these params, fetches the filtered data, and renders it. This makes URLs shareable, ensures the back button works perfectly, and keeps the client bundle incredibly small.

- **Mutations:** For adding/deleting data, we use a lightweight `apiClient` and call `router.refresh()` to tell Next.js to re-fetch the Server Component data. No global state library is required.

## Visual Evidence

I have uploaded both Desktop view and Mobile view to this drive

https://drive.google.com/drive/folders/1_e9XgcWxGwEW3RqUuIHosQwi7sMS_f4K?usp=sharing


---

## 📎 Appendix: Additional Project Information

### Core Features
- **Authentication:** JWT in HTTP-Only cookies, Edge Middleware protection, and brute-force rate limiting.
- **Doctor Management:** Full CRUD, search, specialization filtering, and pagination.
- **Patient Management:** Global patient list with edit/delete, condition filtering, and doctor filtering.
- **Dashboard:** Interactive Recharts (Area, Bar, Donut) utilizing MongoDB aggregation pipelines.

### Tech Stack
- **Frontend:** Next.js 15 (App Router), Tailwind CSS, Recharts, React Hook Form, Zod.
- **Backend:** Node.js, Express, MongoDB, Mongoose.
- **Security:** `helmet`, `express-rate-limit`, `bcryptjs`, `jose`, `jsonwebtoken`.

### Performance & Scalability Optimizations
- **Database Indexing:** Added compound and single-field indexes in MongoDB on `createdAt`, `doctor`, `specialization`, and `name` to ensure O(log n) lookups.
- **Aggregation Pipelines:** The Dashboard uses `$group`, `$lookup`, and `$project` to calculate all statistics in a single database query.
- **Parallel Routing:** The Dashboard uses Next.js Parallel Routes (`@stats` and `@charts`) with `<Suspense>` to stream UI components independently.
- **Debounced Search:** Search bars are debounced by 300ms to prevent flooding the API on every keystroke.

### REST API Endpoints
- `POST /api/auth/login` - Authenticate user.
- `GET /api/auth/me` - Get current session.
- `GET /api/doctors` - List/filter doctors.
- `POST /api/doctors` - Create doctor.
- `GET /api/doctors/:id` - Get single doctor.
- `GET /api/patients` - List/filter patients.
- `POST /api/patients` - Create patient.
- `PUT /api/patients/:id` - Update patient.
- `DELETE /api/patients/:id` - Delete patient.
- `GET /api/dashboard/stats` - Get aggregated analytics.
