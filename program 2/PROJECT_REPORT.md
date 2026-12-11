# Project Report: StudentMart — E-Commerce & User Profile Management System

**Project Name:** StudentMart (Practical 02: User Profile Management & E-Commerce Web Application)  
**Repository:** https://github.com/Nnanirepo/reactlab2  
**Tech Stack:** React.js, Node.js, Express.js, MongoDB (MongoDB Compass & MongoDB Atlas)

---

## 1. Project Overview

StudentMart is a full-stack e-commerce and user profile management web application built using the MERN stack (MongoDB, Express.js, React, Node.js).  
It allows users to browse products across multiple categories (Electronics, Clothes, Accessories), manage a persistent shopping cart, register and log in securely, view and edit their personal profile, change their password, place orders with a saved Order History, and submit inquiries through a Contact page.

---

## 2. Technologies Used

### Frontend
- **React 18** (`react`, `react-dom`) — Component-based user interface and state management.
- **Vite 6** — Fast frontend build tool and development server.
- **CSS3 (Custom Design System)** — Warm cream surface (`#FAF9F6`), deep forest sidebar (`#13221D`), emerald (`#059669`) and terracotta (`#EA580C`) accents, responsive 4-column CSS Grid, and `prefers-reduced-motion` support.
- **Typography:** Google Fonts (**Rubik** for headings, **Nunito Sans** for body text).
- **Icons:** Inline SVG icons for crisp rendering across all screen sizes.

### Backend
- **Node.js & Express.js** — RESTful API server and static production file serving (`client/dist`).
- **bcryptjs** — Hashes user passwords with 10 salt rounds before storing in MongoDB.
- **jsonwebtoken (JWT)** — Issues and verifies signed Bearer tokens (`2h` expiration) for protected routes.
- **cors & dotenv** — Cross-origin support and environment variable management.

### Database (Mandatory Section)
- **MongoDB & Mongoose ODM** — Document-oriented NoSQL database used to store and retrieve all application data.
- **MongoDB Atlas & MongoDB Compass Setup:**
  - **MongoDB Atlas (Cloud):** Configured via `MONGO_URI` in `server/.env` (kept private in `.env`, excluded from Git via `.gitignore`).
  - **Local MongoDB & MongoDB Compass (Desktop GUI):** Connected on `mongodb://127.0.0.1:27017` using database **`studentmart_db`**. All stored records can be viewed, queried, and refreshed live inside **MongoDB Compass**.
  - **Automatic Failover:** `server.js` checks MongoDB Atlas first (`MONGO_URI`), automatically falls back to persistent local MongoDB (`127.0.0.1:27017/studentmart_db`) if Atlas is unreachable/paused, and uses `mongodb-memory-server` as a tertiary fallback.

---

## 3. MongoDB Database Collections & Schemas

Database Name: **`studentmart_db`**

### A. `users` Collection (`models/User.js`)
Stores registered user accounts and editable profile details:
| Field | Type | Constraints / Default | Description |
|---|---|---|---|
| `name` | String | Required, trimmed | User's full name |
| `email` | String | Required, unique, lowercase, trimmed | User's login email |
| `password` | String | Required (bcrypt hashed) | Hashed password (never returned to frontend) |
| `phone` | String | Default: `""` | Contact phone number |
| `department` | String | Default: `""` | Academic department |
| `year` | String | Default: `""` | Academic year |
| `address` | String | Default: `""` | Delivery / residential address |
| `createdAt` / `updatedAt` | Date | Auto-generated (`timestamps: true`) | Account creation & last update times |

### B. `orders` Collection (`models/Order.js`)
Stores every placed order linked to the authenticated user:
| Field | Type | Description |
|---|---|---|
| `userId` | ObjectId (`ref: "User"`) | References the user who placed the order |
| `items` | Array of Objects | Each item contains `productId`, `name`, `category`, `price`, `qty`, `image` |
| `totalAmount` | Number | Calculated subtotal of all items in the order |
| `status` | String | Default `"Placed"` |
| `createdAt` / `updatedAt` | Date | Order timestamp |

### C. `contactmessages` Collection (`models/ContactMessage.js`)
Stores messages submitted through the Contact Us form:
| Field | Type | Description |
|---|---|---|
| `name` | String | Sender's name |
| `email` | String | Sender's email address |
| `message` | String | Inquiry text |
| `createdAt` / `updatedAt` | Date | Submission timestamp |

---

## 4. Backend REST API Endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | Public | Health check for backend API |
| `POST` | `/api/auth/register` | Public | Validate inputs, hash password, create user in MongoDB |
| `POST` | `/api/auth/login` | Public | Verify credentials and return JWT token + user info |
| `GET` | `/api/profile/me` | Protected (JWT) | Retrieve current user's profile from MongoDB |
| `PUT` | `/api/profile/me` | Protected (JWT) | Update `name`, `email`, `phone`, `department`, `year`, `address` |
| `PUT` | `/api/profile/change-password` | Protected (JWT) | Verify current password, hash & save new password |
| `POST` | `/api/orders` | Protected (JWT) | Save placed cart order to `orders` collection |
| `GET` | `/api/orders` | Protected (JWT) | Retrieve logged-in user's past orders (newest first) |
| `POST` | `/api/contact` | Public | Save contact inquiry to `contactmessages` collection |
| `GET` | `/api/contact` | Public | Retrieve submitted contact messages |

---

## 5. Key Frontend Features Implemented

1. **Collapsible Left Taskbar (`Navbar.jsx`)**:
   - Compact left icon rail (`68px`) that expands (`268px`) on click to reveal **Home**, **Shopping**, **Order History**, **Profile**, **Contact**, **Cart (with live badge)**, and **Login / Sign Up / Logout**.
2. **Home & Shopping Catalog (`Home.jsx`)**:
   - 12 curated products across **Electronics**, **Clothes**, and **Accessories** displayed in a **4-column single-line grid** on desktop (`repeat(4, minmax(0, 1fr))`), with category filters, live search, price/rating sorting, and image fallback handling.
3. **Persistent Shopping Cart (`App.jsx`)**:
   - Slide-out cart drawer persisted in `localStorage` with quantity `+`/`-` controls, item removal, subtotal calculation, and database-backed **Place Order** checkout.
4. **Order History (`OrderHistory.jsx`)**:
   - Displays all previous orders from MongoDB with Order ID, date/time, status badge, item breakdown, and total amount.
5. **User Profile & Security (`Dashboard.jsx`)**:
   - View profile details, edit profile information, and securely change password (requires current password verification).
6. **Contact Page (`Contact.jsx`)**:
   - Displays support email (`snsbabn@gmail.com`), phone number (`+91 98452 73109`), store location, and a MongoDB-backed message form.

---

## 6. Folder Structure

```text
program 2/
├── PROJECT_REPORT.md
├── README.md
├── package.json
├── server/
│   ├── .env
│   ├── .env.example
│   ├── server.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Order.js
│   │   └── ContactMessage.js
│   └── routes/
│       ├── authRoutes.js
│       ├── profileRoutes.js
│       ├── orderRoutes.js
│       └── contactRoutes.js
└── client/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── index.css
        ├── App.jsx
        ├── App.css
        ├── api.js
        ├── components/
        │   ├── Navbar.jsx
        │   ├── Home.jsx
        │   ├── OrderHistory.jsx
        │   ├── Dashboard.jsx
        │   ├── Contact.jsx
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   └── Logout.jsx
        └── styles/
            ├── Navbar.css
            ├── Home.css
            ├── OrderHistory.css
            ├── Dashboard.css
            ├── Contact.css
            ├── Login.css
            └── Register.css
```
