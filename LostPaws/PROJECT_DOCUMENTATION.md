# LOST PAWS – Lost & Found Pet Platform
## Complete Project Documentation & Technical Reference

---

## 1. Project Overview
**LOST PAWS** is a full-stack, responsive web application designed to help reunite missing pets with their owners by connecting pet owners with people who have found or spotted animals in their local areas.

### Live Deployment & Repository
- **Live Frontend (Render Static Site)**: https://lostpaws-dx38.onrender.com
- **Live Backend API (Render Web Service)**: https://lostpaws-api.onrender.com
- **GitHub Repository**: https://github.com/Nnanirepo/reactlab2/tree/main/LostPaws
- **Stable Restore Tag**: `v1.0-stable`
- **Database**: MongoDB Atlas (`Cluster0`, M0 Free Tier, AWS `ap-south-1`, database: `lostpaws`)
- **Image Storage**: Cloudinary Free Tier (`vzrphdgb` cloud)

### Core Capabilities
- **User Accounts & Cross-Site Session Persistence**: Email/password registration, login, logout, and profile management using JWT via `HttpOnly` cookies plus an `Authorization: Bearer` token fallback for strict cross-site browsers (Safari/mobile).
- **Lost & Found Pet Reporting**: Unified reporting flow (`LOST` / `FOUND`) with mandatory contact number, optional reward for `LOST` pets only, up to 5 photographs per report (uploaded to Cloudinary), interactive map pin selection, browser geolocation, and contact visibility controls (`PUBLIC` / `PRIVATE`).
- **Dynamic Animal Category & Breed System**: 11 predefined animal categories (`Dog`, `Cat`, `Cow`, `Buffalo`, `Rabbit`, `Bird`, `Goat`, `Sheep`, `Horse`, `Fish`, `Other Animal`) with category-dependent breed lists and custom animal/breed entry.
- **Geospatial Nearby Discovery (5 km Radius)**: MongoDB `2dsphere` index and `$geoNear` aggregation to find active reports within 5 km of the user's location (with manual city fallback when geolocation is unavailable).
- **Search, Filtering & Pagination**: Server-side filtering by keyword search, `LOST`/`FOUND`, animal category, breed, city, state, sorting (`newest`/`oldest`), and pagination.
- **Google Maps & Leaflet Integration**: Interactive Leaflet + OpenStreetMap maps for pinning and viewing locations, plus a one-click **Open in Google Maps** button on Pet Details.
- **Owner & Admin Controls**:
  - **Owners** can edit their reports, mark them as `REUNITED`, close cases (`CLOSED`), or delete them (with Cloudinary cleanup).
  - **Admin Authority (`trial12@gmail.com`)**: Can toggle between `User` and `Admin` mode from Profile, edit any pet's details (excluding the original reporter's `reward`), mark cases as `REUNITED` or `CLOSED`, and view/reopen closed cases from `/admin/closed`.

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
│   ├── scripts/
│   │   └── seedShowcase.js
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
            ├── AdminClosedCasesPage.jsx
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
- `role`: String, enum `['user', 'admin']` (default `'user'`)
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
- `contactNumber`: String, **required** (7–20 chars)
- `contactVisibility`: Enum `['PUBLIC', 'PRIVATE']` (default `'PUBLIC'`)
- `reward`: String, optional (max 80 chars, stored only when `reportType === 'LOST'`)
- `status`: Enum `['ACTIVE', 'REUNITED', 'CLOSED']` (default `'ACTIVE'`), indexed
- `flagCount`: Number (default `0`)
- `timestamps`: `createdAt`, `updatedAt`
- **Indexes**: `{ location: '2dsphere' }`, `{ createdAt: -1 }`, `{ status: 1, reportType: 1, animalCategory: 1, city: 1, state: 1 }`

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
- `POST /api/auth/register` — Rate-limited; creates user, sets `HttpOnly` JWT cookie (`token`, 7d expiry), returns `201` `{ user, token }`.
- `POST /api/auth/login` — Rate-limited; verifies password with `bcryptjs`, sets `HttpOnly` JWT cookie, returns `200` `{ user, token }`.
- `POST /api/auth/logout` — Clears `token` cookie.
- `GET /api/auth/me` — Protected; returns authenticated `{ user }`.
- `PUT /api/auth/profile` — Protected; updates `name`, `phone`, `preferredLocation`, `notificationPreferences`.
- `PATCH /api/auth/toggle-admin` — Protected; toggles `role` (`'user'` ↔ `'admin'`) strictly for `trial12@gmail.com` (`403` for all other emails).

### Pet Reports (`/api/pets`)
- `GET /api/pets/categories` — Public; returns `{ categories, breedsByCategory }`.
- `GET /api/pets` — Public (`optionalAuth`); filters by `search`, `animalCategory`, `breed`, `reportType`, `city`, `state`, `status` (default `'ACTIVE'`), `sort` (`'newest'`/`'oldest'`), `page`, `limit` (max 50). Returns `{ reports, pagination }`.
- `GET /api/pets/nearby` — Public (`optionalAuth`); requires `lat` & `lng`, optional `radius` (default 5 km, max 50 km), `sort` (`'nearest'`/`'newest'`), `reportType`, `animalCategory`. Uses MongoDB `$geoNear` aggregation and returns `distanceKm` on each report.
- `GET /api/pets/my-reports` — Protected; returns all reports created by `req.user._id`.
- `GET /api/pets/closed` — Protected (Admin only); returns all `CLOSED` and `REUNITED` reports.
- `GET /api/pets/:id` — Public (`optionalAuth`); returns report details and enforces `contactVisibility` (`contactNumber` stripped unless `PUBLIC` or requester is owner).
- `POST /api/pets` — Protected; `multipart/form-data` with up to 5 images (`upload.array('images', 5)`), validates required `contactNumber`, uploads to Cloudinary (`lostpaws/pets`), stores GeoJSON `[longitude, latitude]`, and saves `reward` when `reportType === 'LOST'`.
- `PUT /api/pets/:id` — Protected + Ownership or Admin check; updates fields (preserves `reward` when edited by a non-owner admin), removes deleted images from Cloudinary, uploads new images (max 5 total).
- `PATCH /api/pets/:id/reunited` — Protected + Ownership or Admin check; sets `status: 'REUNITED'`.
- `PATCH /api/pets/:id/close` — Protected + Ownership or Admin check; sets `status: 'CLOSED'`.
- `PATCH /api/pets/:id/reopen` — Protected (Admin only); sets `status: 'ACTIVE'`.
- `DELETE /api/pets/:id` — Protected + Ownership or Admin check; deletes Cloudinary images and removes MongoDB document.
- `POST /api/pets/:id/flag` — Increments `flagCount` on a listing.

---

## 7. Frontend Architecture, Design & Pages

### Design System & Responsive Layout (`frontend/src/index.css`)
- **Palette**: Warm off-white background (`#faf7f2`), white cards (`#ffffff`), light beige secondary surfaces (`#f2ece1`), dark charcoal text (`#1e1e1e`), soft coral/orange primary accent (`#e86a33`).
- **Typography**: `Plus Jakarta Sans`
- **Responsive Breakpoints**:
  - **Laptop / Desktop (`> 1024px`)**: Inline navbar, 4-column pet card grid, 5-column filter grid, 2-column Pet Details layout.
  - **iPad / Tablet (`<= 1024px`)**: Adaptive 3-column grids and stacked Pet Details layout.
  - **Mobile / Phone (`<= 820px` & `<= 600px`)**: Collapsible hamburger menu, stacked full-width hero CTAs, 1-column filter & pet grids, compact map height (`230px`), and `overflow-x: hidden`.
- **Accessible Primitives**: Native `<dialog>` modal (`showModal()`, `overscroll-behavior: contain`) in `ConfirmDialog.jsx`, semantic `<search>`, and `:user-invalid` form validation styling.

### All 13 Routes (`frontend/src/App.jsx`)
1. `/` — **Home**: Hero, Find a Pet / Report a Pet actions, Nearby Pets preview, Recently Reported section.
2. `/login` — **Login**: Email/password sign-in.
3. `/register` — **Register**: Account creation with password confirmation.
4. `/find` — **Find a Pet**: Search bar, status/category/dynamic-breed/city/state filters, suggested city chips (Bengaluru, Mysuru, Chennai, Coimbatore, Kochi, Thiruvananthapuram + any custom city), sort, and pagination.
5. `/nearby` — **Nearby Pets**: Browser Geolocation API + 5 km `$geoNear` query, distance display, Nearest/Newest sort, manual city fallback.
6. `/report/lost` — **Report Lost Pet** (Protected, includes optional `Reward`).
7. `/report/found` — **Report Found Pet** (Protected).
8. `/pets/:id` — **Individual Pet Details**: Photo gallery, Leaflet/OpenStreetMap location map, **Open in Google Maps** button, reporter info, contact visibility, share, flag, and owner/admin controls (`Mark as Reunited`, `Close Case`, `Reopen Case`, `Edit Report`, `Delete Report`).
9. `/pets/:id/edit` — **Edit Pet Report** (Protected, owner or admin; locks `reward` for non-owner admins).
10. `/my-reports` — **My Reports** (Protected): Manage personal reports, mark reunited, edit, or delete.
11. `/profile` — **User Profile** (Protected): View/edit name, phone, preferred city/state, logout, and **Admin Authority** toggle (`trial12@gmail.com` only).
12. `/admin/closed` — **Closed Cases** (Protected, Admin only): View all `CLOSED`/`REUNITED` cases and reopen them to `ACTIVE`.
13. `*` — **404 Not Found**.

---

## 8. Showcase Dataset (`backend/scripts/seedShowcase.js`)
Seeded 9 showcase pet reports in MongoDB Atlas (`lostpaws`) under demo reporter `Aarav Nair` (`showcase@lostpaws.in`):
- **Bengaluru, Karnataka (Nearby)**: `Bruno` (Dog, `LOST`, `₹5,000`), `Milo` (Cat, `LOST`, `₹2,500`), `Coco` (Bird, `FOUND`), `Snowball` (Rabbit, `LOST`, `₹1,500`, private contact)
- **Mysuru, Karnataka**: `Gauri` (Cow, `LOST`, `₹8,000`)
- **Chennai, Tamil Nadu**: `Simba` (Dog, `FOUND`)
- **Coimbatore, Tamil Nadu**: `Pepper` (Goat, `LOST`, `₹3,000`)
- **Kochi, Kerala**: `Shadow` (Horse, `LOST`, `₹15,000`)
- **Thiruvananthapuram, Kerala**: `Cleo` (Cat, `FOUND`)

---

## 9. Security & Production Configuration
- **Password Security**: Hashed with `bcryptjs` (salt rounds: 10); password excluded from queries by default (`select: false`).
- **Session Security**: `HttpOnly` JWT cookie (`token`, `sameSite: 'none'`, `secure: true` in production) paired with `Authorization: Bearer` header fallback stored in `localStorage` (`lostpaws_token`) for cross-site browser compatibility.
- **Role & Ownership Enforcement**: Admin mode toggle restricted strictly to `trial12@gmail.com`; closed-case listing and reopening restricted to `role === 'admin'`; non-owner admins blocked from modifying report `reward` on both client and server.
- **Proxy & Rate Limiting**: `app.set('trust proxy', 1)` in `backend/server.js`; `express-rate-limit` (30 requests / 15 min) on `/api/auth/register` and `/api/auth/login`.
- **Upload Validation**: Multer memory storage restricted to `image/jpeg`, `image/jpg`, `image/png`, `image/webp`, max 5 MB per file, max 5 files per report.
- **Environment & Secret Hygiene**: `.gitignore` excludes `.env` and `.env.*` (keeping only `.env.example` and `.env.*.example` templates). Frontend bundle contains zero backend secrets.

---

## 10. Testing & Cost Summary
- **Backend Integration Suite (`backend/tests/verifyBackend.js`)**: **12 / 12 checks passed** against live MongoDB Atlas and Cloudinary.
- **Static Checks**: `npm run lint` (`oxlint`) **0 errors** (1 Fast Refresh hint); `npm run build` (`vite build`) **passed**.
- **Responsive Verification**: Verified Phone (`390×844`), iPad (`768×1024`), and Laptop (`1280×800`) on the live site with **0 horizontal overflow**.
- **Estimated Monthly Cost**: **\$0 / month** (Render Free Web Service + Render Free Static Site + MongoDB Atlas M0 + Cloudinary Free). Note: Render Free Web Services sleep after 15 minutes of inactivity (~30–50s cold start on first wake).
