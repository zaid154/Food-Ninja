# Food Ninja Frontend

React 18 storefront and admin dashboard built with React Router v6, Redux Toolkit, Motion, Tailwind CSS v4, and Vite 8.

## Main Features

- **Storefront & Menu (`/`, `/menu`):** Browse 120 dishes across 11 categories with dynamic admin-configured category themes, 12-per-page pagination, `Pure Veg` / `Non-Veg` dietary toggles, 250ms debounced instant search, and server-side price/rating sorting.
- **Dish Details & Quick-Customize (`/restaurant/:id`):** Portion picker modal on menu cards and uniform fixed-height photo frames on dish pages with Full / Half / Quarter pricing, nutrition macros, allergens, and honest `New` labels on unrated dishes.
- **Cart, Checkout & Live Tracking (`/cart`, `/checkout`, `/orders/:id`):** MongoDB cart sync for signed-in users (guest storage otherwise), Razorpay/COD checkout, and 10-second live order tracking polling (paused automatically on hidden tabs).
- **Verified Reviews & Support:** Delivered-buyer reviews and `/contact` with inline validation, copy-to-clipboard toasts, FAQ accordion, and `sessionStorage`-cached founder GitHub info.
- **Admin Dashboard (`/admin`):**
  - **Overview (`/admin`):** 5 KPI cards, recent orders with dish photo thumbnails, and quick actions.
  - **Dishes & Editor (`/admin/foods`, `/admin/foods/new`, `/admin/foods/edit/:id`):** Live stock toggle, portion pricing, `cover`/`contain` fit, native `<select>`/`<datalist>` pickers, and macros (`/admin/dishes*` redirects here).
  - **Orders (`/admin/orders`):** Date/status filters, dish thumbnails + Veg/Non-Veg dots, status updates, and **80mm thermal receipt / KOT printing** (`OrderInvoiceModal.jsx`).
  - **Categories, Customers, Inquiries & Settings:** Theme presets, customer block/unblock, urgent order tickets, native `<input type="time" />` IST hours, and live bill settings.

## Source Layout

```text
client/
├── src/
│   ├── assets/                     # logo.png, logo-blades.png, logo-star.png
│   ├── Component/
│   │   ├── admin/                  # OverviewPage, DishesPage, DishFormPage, CategoriesPage, OrdersPage, CustomersPage, SettingsPage, InquiriesPage, LoginPage, OrderInvoiceModal
│   │   ├── checkout/               # DeliveryPayment, OrderSummary
│   │   ├── contact/                # InfoCards, FaqSection
│   │   ├── dish/                   # Hero, Tabs, ReviewsSection
│   │   ├── menu/                   # FilterBar, CategoryStrip, Pagination, PortionPickerModal
│   │   ├── HomePage, MenuPage, DishPage, DishCard, CartPage, CheckoutPage, WishlistPage
│   │   ├── OrdersPage, OrderDetailsPage, OrderConfirmationPage, LoginPage, RegisterPage
│   │   ├── AboutPage, ContactPage, PrivacyPage, TermsPage, LegalDocumentLayout
│   │   ├── Header, Footer, AdminLayout, ProtectedRoute, AppDialog, RouteErrorPage
│   │   ├── ToastContext.jsx, Usercontext.js, MotionPrimitives.jsx, SharedUI.jsx
│   │   └── __tests__/              # 7 component test suites
│   ├── mockData/fileMock.js        # Jest asset mock
│   ├── utils/                      # Store, slices, Constants (DEFAULT_STORE_SETTINGS), authClient, settingsClient, orderPricing (+ .test.js), storage, brand.jsx, storeNotices
│   ├── App.css                     # Tailwind v4, @layer components (.card/.input/.btn-*) & keyframes
│   └── App.jsx                     # Routes & legacy <Navigate replace /> redirects
├── public/favicon.ico
├── index.html                      # Vite entry point
├── vercel.json                     # Vercel SPA & API rewrite config
├── vite.config.mjs                 # Vite 8 + React + Tailwind v4 config
├── babel.config.js                 # Used by Jest (babel-jest) only; Vite uses Oxc
├── jest.config.js
└── package.json
```

## Run Locally

```bash
cd client
npm install
npm start
```

Runs at [http://localhost:1234](http://localhost:1234) and connects to the backend API at [http://localhost:5005](http://localhost:5005) on `localhost`. Override with `VITE_API_URL` (legacy `REACT_APP_API_URL` also works) in `client/.env`:

```env
VITE_API_URL=http://localhost:5005/api
```

## Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` / `npm start` | Start Vite dev server at `http://localhost:1234` |
| `npm test -- --watchAll=false` | Run all 8 Jest suites (27 tests) |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview built `dist/` bundle at `http://localhost:1234` |
