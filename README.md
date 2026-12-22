# Food Ninja — Full Stack Food Delivery Web App

Food Ninja is a full-stack food ordering platform built with the MERN stack (MongoDB, Express 5, React 18, Node.js). It provides a storefront with 128 seeded dishes across 11 categories, dietary & portion filtering, debounced instant search, verified buyer reviews, live order tracking, Razorpay checkout with server-side verification, kitchen operating hours scheduling (IST), and an admin dashboard with 80mm thermal receipt / KOT printing.

---

## Live Demo & Links

- **Live Storefront:** [https://foodninja-pro.vercel.app](https://foodninja-pro.vercel.app)
- **Author Portfolio:** [https://zaid-pro.vercel.app](https://zaid-pro.vercel.app)
- **Author Profile:** Mohd Zaid ([GitHub](https://github.com/zaid154) | [LinkedIn](https://www.linkedin.com/in/mohd-zaid-794090231/))

---

## Features

### Customer Experience
- **128-Dish Catalog Across 11 Categories:** Browse Biryani, Pizza, Burgers, Chinese, Indian, Rolls, Momos, Desserts, Beverages, Snacks, and Healthy dishes with dynamic admin-configured category themes and clean 12-per-page truncated pagination. `Snacks` maps to `Street Food` (12 dishes) and `Healthy` matches healthy dish names excluding Desserts/Beverages (10 dishes) via `server/utils/cuisineConstants.js`.
- **Pure Veg / Non-Veg Filtering & Instant Search:** Toggle `Pure Veg` (71 dishes) or `Non-Veg` (57 dishes) with server-side filtering (`?dietary=veg|non-veg` / `vegOnly=true`) and 250ms debounced instant search in both the navbar and `/menu` (synced safely to URL query params).
- **Accurate Portion-Aware Sorting:** `Price: Low to High` and `Price: High to Low` run via MongoDB aggregation over `effectivePrice` (minimum available portion price across Full / Half / Quarter plates).
- **Quick-Customize Portion Modal & Uniform Dish Pages:** Choose Full, Half, or Quarter plates from a modal/drawer on menu cards or on `/restaurant/:id` (with consistent fixed-height photo frames, macros, allergens, and MRP discounts). Unrated dishes show `New` instead of placeholder ratings.
- **Verified Buyer Reviews:** Review submission is unlocked strictly after order delivery and validated server-side.
- **Cart & Wishlist:** Signed-in users sync their cart to MongoDB (`GET/PUT /api/users/cart`); guests store carts in browser storage until login. Wishlist stays browser-local.
- **Store Hours & Closed Notices (IST):** Live banners in header, cart, and checkout reflect kitchen hours (daytime or overnight IST windows) or manual pause notices. `POST /api/orders` rejects orders with `403` when closed.
- **Razorpay / COD Checkout & Live Order Tracking:** Server recalculates all totals (`calculateServerOrderTotal.js`) and verifies Razorpay HMAC SHA256 signatures. Order pages (`/orders/:id`) show `Placed` → `Preparing` → `Out for Delivery` → `Delivered` with 10-second live auto-polling (pauses on hidden tabs via `visibilitychange`).
- **Support & Order Issue Desk:** Shared `OrderIssueForm` powers both the order-help modal and `/orders/:id/resolution` page, alongside `/contact` with click-to-copy info, inline validation, FAQs, and honest network error reporting.
- **Brand Identity & Motion:** Custom circular shuriken-leaf brand mark across Header, Footer, Auth, and Admin, plus a compact spinning intro preloader (`IntroPreloader.jsx`) respecting `prefers-reduced-motion`.

### Admin Operations (`/admin`)
- **Overview Dashboard (`/admin`):** 5 core metric cards (Revenue, Live Orders, Dishes, Categories, Inquiries), recent orders with dish photo thumbnails, and quick actions (`+ Add Dish`, `Settings`, `Storefront`).
- **Dishes Inventory (`/admin/foods`) & Editor (`/admin/foods/new`, `/admin/foods/edit/:id`):** Live stock toggles, category chips, search, portion pricing, `cover`/`contain` image fit, native `<select>` + `<datalist>` cuisine input, and nutrition macros (`/admin/dishes*` redirects here).
- **Orders Fulfillment (`/admin/orders`):** Date/status filters, dish photo thumbnails + Veg/Non-Veg dots per ordered item, status updates via native `<select>`, and **80mm POS thermal receipt / KOT printing** (`OrderInvoiceModal.jsx`).
- **Categories Manager (`/admin/categories`):** Manage card background themes, ordering, active state, and homepage showcase picks.
- **Store Settings (`/admin/settings`):** Open/pause toggle, announcement banner, IST operating hours via native `<input type="time" />`, delivery/packaging/GST fees, and extracted `SettingsLivePreview.jsx` bill preview.
- **Customers (`/admin/customers`) & Inquiries (`/admin/inquiries`):** Account block/unblock controls (protecting admin accounts) and separate tabs for urgent live order tickets and general inquiries.

---

## Security & Code Quality Highlights

- **Auth & RBAC:** Passwords hashed with `bcryptjs`; HS256 JWT via `httpOnly` cookie or `Authorization: Bearer` header, enforced by `requireAuth` and `requireAdmin` middleware.
- **Request & Regex Hardening:** `helmet`, CORS allowlist, `express-rate-limit`, custom request sanitizer (blocks NoSQL operators), and `escapeRegex` for all search queries.
- **Server-Side Pricing & Payment Security:** `calculateServerOrderTotal.js` computes canonical totals on the server; `paymentController.js` enforces Razorpay HMAC SHA256 verification (`crypto.timingSafeEqual`) + gateway payment lookup and restricts demo mode to non-production setups without live keys.
- **Lean Architecture & Single Defaults:** Simple bounded TTL in-memory cache (`server/utils/cacheManager.js`), single source of truth `DEFAULT_STORE_SETTINGS` (`client/src/utils/Constants.js`), shared Tailwind component utilities in `client/src/App.css` (`@layer components`: `.card`, `.input`, `.btn-primary`, `.btn-secondary`), modular split components (`menu/`, `dish/`, `contact/`, `checkout/`, `admin/`), `.jsx` extensions across UI modules, legacy `<Navigate replace />` redirects (`/help`, `/signup`, `/dish/:id`, `/food/:id`, `/order/:id`, `/admin/dishes*`), and zero stray client `console.*` logs.

---

## Tech Stack

- **Frontend:** React 18, React Router v6, Redux Toolkit, Motion (`motion/react`), Tailwind CSS v4, Vite 8
- **Backend:** Node.js, Express 5, Mongoose 9, Razorpay SDK, bcryptjs, jsonwebtoken
- **Database:** MongoDB Atlas
- **Testing:** Jest 30 & React Testing Library (**28 tests across 8 suites**)
- **Deployment:** Vercel (Frontend), Render (Backend API)

---

## Project Structure

```text
Food Ninja/
├── server/
│   ├── config/
│   │   └── connectionDb.js             # MongoDB connection and reconnect handling
│   ├── controllers/                    # Recipe, category, order, cart, review, inquiry, settings, payment, user logic
│   ├── middleware/
│   │   ├── authMiddleware.js           # requireAuth / requireAdmin JWT guards
│   │   └── securityMiddleware.js       # Rate limiters & NoSQL input sanitization
│   ├── models/                         # Mongoose schemas (Recipe, Order, Cart, Category, User, Review, Inquiry, Settings)
│   ├── routes/                         # REST routers (/recipes, /foods, /orders, /users, /categories, /reviews, /contact, /settings, /payment)
│   ├── utils/
│   │   ├── cacheManager.js             # Bounded in-memory TTL cache for catalog reads
│   │   ├── calculateServerOrderTotal.js# Canonical server-side pricing math
│   │   ├── controllerHelpers.js        # Shared ID, ObjectId, owner-filter & error helpers
│   │   └── cuisineConstants.js         # Shared Indian, Snacks & Healthy category matchers
│   ├── data/                           # 128-dish seed datasets (North, South/East/West, World, Orders/Reviews)
│   ├── seedData.js                     # Database seeder (npm run seed)
│   └── server.js                       # Express 5 entry point & route mounts
├── client/
│   ├── src/
│   │   ├── assets/                     # logo.png, logo-blades.png, logo-star.png
│   │   ├── Component/
│   │   │   ├── admin/                  # OverviewPage, DishesPage, DishFormPage, CategoriesPage, OrdersPage, CustomersPage, SettingsPage, InquiriesPage, LoginPage, OrderInvoiceModal, SettingsLivePreview
│   │   │   ├── checkout/               # DeliveryPayment, OrderSummary
│   │   │   ├── contact/                # InfoCards, FaqSection
│   │   │   ├── dish/                   # Hero, Tabs, ReviewsSection
│   │   │   ├── menu/                   # FilterBar, CategoryStrip, Pagination, PortionPickerModal
│   │   │   ├── CartAccountSync.js      # Keeps signed-in user's cart synced with MongoDB
│   │   │   ├── OrderIssueForm.jsx      # Shared support form (OrderHelpModal & OrderResolutionPage)
│   │   │   ├── MotionPrimitives.jsx    # Shared Motion configs & reveal helpers
│   │   │   ├── SharedUI.jsx            # Spinners, badges, store settings hook & safe links
│   │   │   └── __tests__/              # 7 component test suites (+ orderPricing.test.js in utils/)
│   │   ├── utils/                      # Store, slices, Constants, authClient, settingsClient, orderPricing, storage, brand.jsx, storeNotices
│   │   ├── App.css                     # Tailwind v4, @layer components & keyframes
│   │   └── App.jsx                     # Routes, redirects & layout shell
│   ├── public/favicon.ico
│   ├── index.html                      # Vite HTML entry
│   ├── vite.config.mjs                 # Vite 8 + React + Tailwind v4 config
│   ├── babel.config.js                 # Used by Jest (babel-jest) only; Vite uses Oxc
│   ├── jest.config.js
│   └── package.json
├── render.yaml
└── README.md
```

---

## Getting Started Locally

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas URI or local MongoDB instance

### 1. Backend Setup
```bash
cd server
npm install
```

Create `server/.env` (see `server/.env.example`):
```env
PORT=5005
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_64_char_random_hex_secret
CLIENT_URL=http://localhost:1234,https://your-frontend.vercel.app
RAZORPAY_KEY_ID=your_razorpay_key_id        # Optional in non-production demo mode
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
ADMIN_EMAIL=your_admin_email@example.com
ADMIN_PASSWORD=your_strong_admin_password
```

Seed the database and start the server:
```bash
npm run seed
npm start
# API running at http://localhost:5005
```

### 2. Frontend Setup
```bash
cd client
npm install
npm run dev   # or npm start
# Storefront running at http://localhost:1234
```

Optional `client/.env` (see `client/.env.example`):
```env
VITE_API_URL=http://localhost:5005/api
```
*(Legacy `REACT_APP_API_URL` is also supported via `vite.config.mjs`.)*

### 3. Tests, Production Build & Preview
```bash
cd client
npm test -- --watchAll=false
npm run build
npm run preview
```

### Vercel Deployment (`client/`)
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

---

## API Endpoints Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/recipes` / `/api/foods` | Public | Paginated dishes (`page`, `limit`, `all`, `search`, `category`, `dietary=veg\|non-veg`, `vegOnly=true`, `sort=recommended\|price_asc\|price_desc\|rating`) |
| `GET` | `/api/recipes/:id` | Public | Single dish by numeric `id` or MongoDB `_id` |
| `POST`, `PUT`, `DELETE` | `/api/recipes`, `/api/recipes/:id` | Admin | Create, update, or delete menu dish |
| `PATCH`, `PUT` | `/api/recipes/:id/stock` | Admin | Toggle live kitchen stock (`inStock`) |
| `GET` | `/api/recipes/:id/reviews` | Public | Fetch verified dish reviews |
| `POST` | `/api/recipes/:id/reviews` | Auth | Submit review (verified delivered buyer check) |
| `GET` | `/api/recipes/:id/review-eligibility` | Public / Auth | Check review eligibility (`optionalAuth`; returns `not_logged_in` when signed out) |
| `GET` | `/api/orders` | Auth / Admin | Signed-in user's own orders, or all store orders for Admin (supports `?email=`) |
| `GET` | `/api/orders/:id` | Auth | Order details (owner or admin) |
| `POST` | `/api/orders` | Auth | Place order (server validates hours, stock, totals & payment) |
| `PUT` | `/api/orders/:id/status` | Auth/Admin | Cancel own `Placed` order or update status (Admin) |
| `GET` / `PUT` | `/api/settings` | Public / Admin | Read or update store hours, pause notice & fees |
| `GET` / `POST`, `PUT`, `DELETE` | `/api/categories` | Public / Admin | List active categories or manage categories |
| `POST` | `/api/contact` | Public | Submit contact ticket or order issue |
| `GET`, `PUT`, `PATCH`, `DELETE` | `/api/contact*` | Admin | View, reply, resolve, or delete inquiries |
| `POST` | `/api/users/register`, `/api/users/login`, `/api/users/logout` | Public | Register, sign in, or sign out |
| `GET` | `/api/users/me` | Auth | Current authenticated user profile |
| `GET`, `PUT` | `/api/users/cart` | Auth | Read or persist signed-in user's cart |
| `GET`, `PATCH` | `/api/users`, `/api/users/:id/block` | Admin | List customers or block/unblock non-admin accounts |
| `GET` | `/api/payment/key` | Public | Razorpay public key ID |
| `POST` | `/api/payment/create-order`, `/api/payment/verify` | Auth | Create payment order & verify HMAC signature |

---

## License

This project is licensed under the MIT License.
