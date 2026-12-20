# Food Ninja Frontend

React 18 storefront and admin dashboard built with React Router v6, Redux Toolkit, Motion, Tailwind CSS v4, and Parcel 2.

## Main Features

- **Storefront & Menu (`/`, `/menu`):** Browse 128 dishes across 11 categories with dynamic admin-configured category themes, 12-per-page pagination, `Pure Veg` / `Non-Veg` dietary toggles, 250ms debounced instant search, and `effectivePrice` sorting.
- **Dish Details & Quick-Customize (`/restaurant/:id`):** Portion picker modal on menu cards and uniform fixed-height photo frames on dish pages with Full / Half / Quarter pricing, nutrition macros, allergens, and honest `New` labels on unrated dishes.
- **Cart, Checkout & Live Tracking (`/cart`, `/checkout`, `/orders/:id`):** MongoDB cart sync for signed-in users (guest storage otherwise), Razorpay/COD checkout, and 10-second live order tracking polling (paused automatically on hidden tabs).
- **Verified Reviews & Support:** Delivered-buyer reviews, shared `OrderIssueForm` across `OrderHelpModal` and `/orders/:id/resolution`, and `/contact` with inline validation, copy-to-clipboard toasts, FAQ accordion, and `sessionStorage`-cached founder GitHub info.
- **Admin Dashboard (`/admin`):**
  - **Overview (`/admin`):** 5 KPI cards, recent orders with dish photo thumbnails, and quick actions.
  - **Dishes & Editor (`/admin/dishes`, `/admin/foods/new`, `/admin/foods/edit/:id`):** Live stock toggle, portion pricing, `cover`/`contain` fit, native `<select>`/`<datalist>` pickers, and macros.
  - **Orders (`/admin/orders`):** Date/status filters, dish thumbnails + Veg/Non-Veg dots, status updates, and **80mm thermal receipt / KOT printing** (`OrderInvoiceModal.js`).
  - **Categories, Customers, Inquiries & Settings:** Theme presets, customer block/unblock, urgent order tickets, native `<input type="time" />` IST hours, and `SettingsLivePreview.js` bill preview.

## Source Layout

```text
client/
├── src/
│   ├── assets/                     # logo.png, logo-blades.png, logo-star.png
│   ├── Component/
│   │   ├── admin/                  # Overview, Dishes, DishForm, Categories, Orders, Customers, Settings, Inquiries, Login, OrderInvoiceModal, SettingsLivePreview
│   │   ├── checkout/               # CheckoutDeliveryPayment, CheckoutOrderSummary
│   │   ├── contact/                # ContactInfoCards, ContactFaqSection
│   │   ├── dish/                   # DishHero, DishTabs, DishReviewsSection
│   │   ├── menu/                   # MenuFilterBar, MenuCategoryStrip, MenuPagination, PortionPickerModal
│   │   ├── OrderIssueForm.js       # Shared order support form
│   │   ├── MotionPrimitives.js     # Shared Motion config & reveal helpers
│   │   ├── SharedUI.js             # Spinners, VegBadge, useStoreSettings, SafeLink
│   │   └── __tests__/              # 7 component test suites
│   ├── mockData/fileMock.js        # Jest asset mock
│   ├── utils/                      # Store, slices, Constants (DEFAULT_STORE_SETTINGS), authClient, settingsClient, orderPricing (+ .test.js), storage, brand, storeNotices
│   ├── App.css                     # Tailwind v4 imports & keyframes
│   └── App.js                      # Routes & legacy <Navigate replace /> redirects
├── favicon.ico
├── index.html                      # Parcel entry point
├── jest.config.js
└── package.json
```

## Run Locally

```bash
cd client
npm install
npm start
```

Runs at [http://localhost:1234](http://localhost:1234) and connects to the backend API at [http://localhost:5005](http://localhost:5005) on `localhost`. Override with `REACT_APP_API_URL` or `API_URL` in `client/.env`:

```env
API_URL=http://localhost:5005/api
```

## Available Scripts

| Command | Purpose |
|---|---|
| `npm start` | Start Parcel dev server at `http://localhost:1234` |
| `npm test -- --watchAll=false` | Run all 8 Jest suites (28 tests) |
| `npm run build` | Production build to `dist/` (recommended: remove `.parcel-cache` and `dist` first when changing `url:` assets) |
