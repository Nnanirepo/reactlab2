# LOST PAWS – Lost & Found Pet Platform
## Complete Project Documentation & Technical Reference

---

## 1. Project Overview
**LOST PAWS** is a full-stack, responsive web application designed to help reunite missing pets with their owners by connecting pet owners with people who have found or spotted animals in their local areas.

### Core Capabilities
- **User Accounts & Session Persistence**: Email/password registration, login, logout, and profile management using JWT stored in `HttpOnly` cookies.
- **Lost & Found Pet Reporting**: Unified reporting flow (`LOST` / `FOUND`) supporting up to 5 photographs per report (uploaded to Cloudinary), interactive map pin selection, browser geolocation, and contact visibility controls.
- **Dynamic Animal Category & Breed System**: 11 predefined animal categories (`Dog`, `Cat`, `Cow`, `Buffalo`, `Rabbit`, `Bird`, `Goat`, `Sheep`, `Horse`, `Fish`, `Other Animal`) with category-dependent breed lists and custom animal/breed entry.
- **Geospatial Nearby Discovery (5 km Radius)**: MongoDB `2dsphere` index and `$geoNear` aggregation to find active reports within 5 km of the user's location (with manual city fallback when geolocation is unavailable).
- **Search, Filtering & Pagination**: Server-side filtering by keyword search, `LOST`/`FOUND`, animal category, breed, city, state, sorting (`newest`/`oldest`), and pagination.
- **Owner Controls & Privacy**: Report editing, image removal/addition, "Mark as Reunited" status updates, deletion with confirmation dialog and Cloudinary cleanup, and privacy-enforced contact numbers (`PUBLIC` vs `PRIVATE`).

---

## 2. Technology Stack & Dependencies

### Runtime & Tooling
- **Node.js**: `v24.16.0`
- **npm**: `11.13.0`
- **Version Control**: Git (`https://github.com/Nnanirepo/reactlab2.git`, branch `main`, subdirectory `LostPaws/`)

### Frontend (`frontend/package.json`)
- **Framework**: React `^19.3.1` (`react-dom ^19.3.1`)
- **Build Tool**: Vite `^8.4.0` (`@vitejs/plugin-react ^6.3.0`)
- **Routing**: React Router DOM `^7.18.7`
- **Maps & Tiles**: Leaflet `^1.9.4` + OpenStreetMap (`https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`)
- **Icons**: Lucide React `^1.86.0`
- **Linter**: Oxlint `^1.94.0`

### Backend (`backend/package.json`)
- **Server Framework**: Express `^5.3.0`
- **Database & ODM**: MongoDB Atlas (M0 Free Tier, MongoDB 8.0) + Mongoose `^9.13.1`
- **Authentication**: JSON Web Tokens (`jsonwebtoken ^9.0.3`), Password Hashing (`bcryptjs ^3.0.3`), Cookie Parsing (`cookie-parser ^1.4.7`)
- **File Upload & Image Storage**: Multer `^2.5.0` (memory storage) + Cloudinary `^2.11.0`
- **Security & Middleware**: CORS (`cors ^2.8.6`), Rate Limiting (`express-rate-limit ^8.7.5`), Environment Config (`dotenv ^18.0.10`)
- **Dev Runner**: Nodemon `^3.1.14`

---

## 3. Project Folder Structure

```text
LostPaws/
├── .env.example
├── .gitignore
├── PROJECT_DOCUMENTATION.md
├── backend/
│   ├── .env.production.example
│   ├── package.json
│   ├── server.js
│   ├── config/
│   │   ├── cloudinary.js
│   │   ├── db.js
│   │   └── petCategories.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── petController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   ├── rateLimiter.js
│   │   └── upload.js
│   ├── models/
│   │   ├── Notification.js
│   │   ├── PetReport.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── petRoutes.js
│   └── tests/
│       └── verifyBackend.js
└── frontend/
    ├── .env.example
    ├── .env.production.example
    ├── index.html
    ├── package.json
    ├── vercel.json
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── api/
        │   └── client.js
        ├── components/
        │   ├── ConfirmDialog.jsx
        │   ├── Footer.jsx
        │   ├── LocationMap.jsx
        │   ├── Navbar.jsx
        │   ├── PetCard.jsx
        │   ├── PetReportForm.jsx
        │   └── ProtectedRoute.jsx
        ├── context/
        │   └── AuthContext.jsx
        └── pages/
            ├── EditReportPage.jsx
            ├── FindPetPage.jsx
            ├── HomePage.jsx
            ├── LoginPage.jsx
            ├── MyReportsPage.jsx
            ├── NearbyPetsPage.jsx
            ├── NotFoundPage.jsx
            ├── PetDetailsPage.jsx
            ├── ProfilePage.jsx
            ├── RegisterPage.jsx
            └── ReportPetPage.jsx
```

---

## 4. Database Design (MongoDB Atlas + Mongoose)

### 4.1 `User` Collection (`backend/models/User.js`)
- `name`: String, required, trimmed (2–80 chars)
- `email`: String, required, unique, lowercase, trimmed
- `password`: String, required, min 6 chars, `select: false`, hashed via `bcryptjs` (`genSalt(10)`) in `pre('save')` hook
- `phone`: String, optional (max 20 chars)
- `profileImage`: String, optional
- `preferredLocation`: `{ city: String, state: String }`
- `notificationPreferences`: `{ inApp: Boolean }` (default `true`)
- `timestamps`: `createdAt`, `updatedAt`

### 4.2 `PetReport` Collection (`backend/models/PetReport.js`)
- `petName`: String, required (max 100 chars)
- `animalCategory`: String, required, enum of 11 categories, indexed
- `customAnimalName`: String, optional (used when `animalCategory === 'Other Animal'`)
- `breed`: String, optional (default `'Other / Unknown'`), indexed
- `colour`: String, required
- `gender`: String, enum `['Male', 'Female', 'Unknown', '']` (default `'Unknown'`)
- `description`: String, required (max 2000 chars)
- `images`: Array of `{ url: String, publicId: String }` (max 5 images)
- `reportType`: String, required, enum `['LOST', 'FOUND']`, indexed
- `latitude`: Number, required (-90 to 90)
- `longitude`: Number, required (-180 to 180)
- `location`: GeoJSON `{ type: 'Point', coordinates: [longitude, latitude] }` with **`2dsphere` index**
- `address`: String, required
- `city`: String, required, indexed
- `state`: String, required, indexed
- `reportedDate`: Date (default `Date.now`)
- `reporter`: ObjectId ref `'User'`, required, indexed
- `contactNumber`: String, optional
- `contactVisibility`: Enum `['PUBLIC', 'PRIVATE']` (default `'PUBLIC'`)
- `status`: Enum `['ACTIVE', 'REUNITED', 'CLOSED']` (default `'ACTIVE'`), indexed
- `flagCount`: Number (default `0`)
- `timestamps`: `createdAt`, `updatedAt`
- **Compound Indexes**: `{ location: '2dsphere' }`, `{ createdAt: -1 }`, `{ status: 1, reportType: 1, animalCategory: 1, city: 1, state: 1 }`

### 4.3 `Notification` Collection (`backend/models/Notification.js`)
- `user`: ObjectId ref `'User'`, required, indexed
- `type`: Enum `['REPORT_CREATED', 'REPORT_REUNITED', 'SYSTEM']`
- `message`: String, required
- `relatedReport`: ObjectId ref `'PetReport'`
- `read`: Boolean (default `false`)
- `timestamps`: `createdAt`, `updatedAt`

---

## 5. Animal Categories & Dynamic Breed Lists (`backend/config/petCategories.js`)
Maintained locally on the backend and served via `GET /api/pets/categories`:
1. **Dog**: Labrador Retriever, Golden Retriever, German Shepherd, Shih Tzu, Pomeranian, Beagle, Pug, Rottweiler, Indian Pariah Dog, Indie / Mixed Breed, Other / Unknown
2. **Cat**: Persian, Siamese, Maine Coon, Bengal, British Shorthair, Indian Domestic Shorthair, Indie / Mixed Breed, Other / Unknown
3. **Cow**: Gir, Sahiwal, Jersey, Holstein Friesian, Red Sindhi, Other / Unknown
4. **Buffalo**: Murrah, Surti, Jaffarabadi, Other / Unknown
5. **Rabbit**: Holland Lop, Netherland Dwarf, Angora, Lionhead, Other / Unknown
6. **Bird**: Parrot, Budgerigar, Cockatiel, Lovebird, Pigeon, Other / Unknown
7. **Goat**: Boer, Jamunapari, Beetal, Sirohi, Other / Unknown
8. **Sheep**: Deccani, Nellore, Mandya, Other / Unknown
9. **Horse**: Arabian, Thoroughbred, Marwari, Kathiawari, Other / Unknown
10. **Fish**: Goldfish, Betta, Guppy, Molly, Koi, Other / Unknown
11. **Other Animal**: Allows manual entry of animal name (`customAnimalName`) and optional breed.

---

## 6. Backend REST API Reference

### Health & System
- `GET /api/health` — Returns `{ status: 'ok', service: 'lostpaws-api' }`.

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Rate-limited; creates user, sets `HttpOnly` JWT cookie (`token`, 7d expiry), returns `201` `{ user }`.
- `POST /api/auth/login` — Rate-limited; verifies password with `bcryptjs`, sets `HttpOnly` JWT cookie, returns `200` `{ user }`.
- `POST /api/auth/logout` — Clears `token` cookie.
- `GET /api/auth/me` — Protected; returns authenticated `{ user }`.
- `PUT /api/auth/profile` — Protected; updates `name`, `phone`, `preferredLocation`, `notificationPreferences`.

### Pet Reports (`/api/pets`)
- `GET /api/pets/categories` — Public; returns `{ categories, breedsByCategory }`.
- `GET /api/pets` — Public (`optionalAuth`); filters by `search`, `animalCategory`, `breed`, `reportType`, `city`, `state`, `status` (default `'ACTIVE'`), `sort` (`'newest'`/`'oldest'`), `page`, `limit` (max 50). Returns `{ reports, pagination }`.
- `GET /api/pets/nearby` — Public (`optionalAuth`); requires `lat` & `lng`, optional `radius` (default 5 km, max 50 km), `sort` (`'nearest'`/`'newest'`), `reportType`, `animalCategory`. Uses MongoDB `$geoNear` aggregation and returns `distanceKm` on each report.
- `GET /api/pets/my-reports` — Protected; returns all reports created by `req.user._id`.
- `GET /api/pets/:id` — Public (`optionalAuth`); returns report details and enforces `contactVisibility` (`contactNumber` stripped unless `PUBLIC` or requester is owner).
- `POST /api/pets` — Protected; `multipart/form-data` with up to 5 images (`upload.array('images', 5)`), uploads to Cloudinary (`lostpaws/pets`), stores GeoJSON `[longitude, latitude]`.
- `PUT /api/pets/:id` — Protected + Ownership check (`403` if non-owner); updates fields, removes deleted images from Cloudinary, uploads new images (max 5 total).
- `PATCH /api/pets/:id/reunited` — Protected + Ownership check; sets `status: 'REUNITED'`.
- `DELETE /api/pets/:id` — Protected + Ownership check; deletes Cloudinary images and removes MongoDB document.
- `POST /api/pets/:id/flag` — Increments `flagCount` on a listing.

---

## 7. Frontend Architecture & Pages

### Design System (`frontend/src/index.css`)
- **Palette**: Warm off-white background (`#faf7f2`), white cards (`#ffffff`), light beige secondary surfaces (`#f2ece1`), dark charcoal text (`#1e1e1e`), soft coral/orange primary accent (`#e86a33`).
- **Typography**: `Plus Jakarta Sans`
- **Accessible Primitives**: Native `<dialog>` modal (`showModal()`, `overscroll-behavior: contain`) in `ConfirmDialog.jsx`, semantic `<search>` and `:user-invalid` form validation styling.

### All 12 Routes (`frontend/src/App.jsx`)
1. `/` — **Home**: Hero, Find a Pet / Report a Pet actions, Nearby Pets preview, Recently Reported section.
2. `/login` — **Login**: Email/password sign-in.
3. `/register` — **Register**: Account creation with password confirmation.
4. `/find` — **Find a Pet**: Search bar, status/category/dynamic-breed/city/state filters, suggested city chips (Bengaluru, Mysuru, Chennai, Coimbatore, Kochi, Thiruvananthapuram + any custom city), sort, and pagination.
5. `/nearby` — **Nearby Pets**: Browser Geolocation API + 5 km `$geoNear` query, distance display, Nearest/Newest sort, manual city fallback.
6. `/report/lost` — **Report Lost Pet** (Protected).
7. `/report/found` — **Report Found Pet** (Protected).
8. `/pets/:id` — **Individual Pet Details**: Photo gallery, Leaflet/OpenStreetMap location map, reporter info, contact visibility, share, flag, and owner-only Edit/Reunited/Delete controls.
9. `/pets/:id/edit` — **Edit Pet Report** (Protected, owner-only).
10. `/my-reports` — **My Reports** (Protected): Manage personal reports, mark reunited, edit, or delete.
11. `/profile` — **User Profile** (Protected): View/edit name, phone, preferred city/state, logout.
12. `*` — **404 Not Found**.

---

## 8. Security & Production Configuration
- **Password Security**: Hashed with `bcryptjs` (salt rounds: 10); password excluded from queries by default (`select: false`).
- **Cookie Security**: `HttpOnly` JWT cookie (`token`), `sameSite: 'none'` and `secure: true` in production over HTTPS (`sameSite: 'lax'` in local dev).
- **Proxy & Rate Limiting**: `app.set('trust proxy', 1)` in `backend/server.js` for reverse proxies; `express-rate-limit` (30 requests / 15 min) on `/api/auth/register` and `/api/auth/login`.
- **Upload Validation**: Multer memory storage restricted to `image/jpeg`, `image/jpg`, `image/png`, `image/webp`, max 5 MB per file, max 5 files per report.
- **Environment & Secret Hygiene**: `.gitignore` excludes `.env` and `.env.*` (keeping only `.env.example` and `.env.*.example` templates). Frontend bundle contains zero backend secrets.
- **SPA Routing**: `frontend/vercel.json` rewrites all routes to `/index.html`.

---

## 9. Testing & Verification Results
- **Backend Integration Test Suite (`backend/tests/verifyBackend.js`)**: **12 / 12 checks passed** against live MongoDB Atlas and Cloudinary (health check, categories/breeds, register + cookie, logout + 401 guard, login + profile update, multi-image Cloudinary upload, private contact visibility, city/type/category/breed filters, 5 km `$geoNear` distance query, 403 ownership enforcement, edit/my-reports/reunited/delete + Cloudinary cleanup).
- **Full-Stack Browser E2E Test**: **13 / 13 user journey steps passed** (registration, session persistence across reload, lost dog report with 2 Cloudinary images, pet details + Leaflet map + contact visibility, Find a Pet filters, Nearby Pets 5 km query, edit report, mark as reunited, active listing exclusion, delete report, logout + protected route redirect, and mobile `390×844` responsiveness).
- **Static Checks**: `npm run lint` (`oxlint`) **0 errors** (1 Fast Refresh hint); `npm run build` (`vite build`) **passed** (367 ms).

---

## 10. Hosting & Deployment Summary
- **Backend (Render Free Tier)**: Deployed & **Live** at `https://lostpaws-api.onrender.com` (Root Directory: `LostPaws/backend`, Build: `npm install`, Start: `npm start`, Singapore region). Verified `GET /api/health` and `GET /api/pets/categories` over HTTPS.
- **Database (MongoDB Atlas M0 Free Tier)**: Active (`Cluster0`, `ap-south-1`, `lostpaws` database, `0.0.0.0/0` network access).
- **Image Storage (Cloudinary Free Tier)**: Active (`vzrphdgb` cloud).
- **Frontend (Vercel Hobby Free Tier)**: Configured in `LostPaws/frontend` (`vercel.json`, `.env.production.example`) ready for deployment with `VITE_API_URL=https://lostpaws-api.onrender.com/api`.
- **Estimated Monthly Cost**: **\$0 / month** across all free tiers (note: Render free-tier web services sleep after 15 minutes of inactivity, causing a ~30–50s cold start on the first request).
