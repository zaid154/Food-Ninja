# Food Ninja Backend

REST API for the Food Ninja storefront and admin dashboard, built with Node.js, Express 5, and MongoDB (Mongoose 9).

## Project Layout

```text
server/
├── config/connectionDb.js             # MongoDB connection and reconnect handling
├── controllers/                       # Recipe, category, cart, inquiry, order, payment, review, settings, user logic
├── middleware/
│   ├── authMiddleware.js              # requireAuth / requireAdmin JWT guards
│   └── securityMiddleware.js          # Rate limiters & NoSQL input sanitization
├── models/                            # Mongoose schemas (Recipe, Order, Cart, Category, User, Review, Inquiry, Settings)
├── routes/                            # Express 5 route definitions
├── utils/
│   ├── cacheManager.js                # Bounded in-memory TTL cache for catalog reads
│   ├── calculateServerOrderTotal.js   # Canonical server-side pricing calculation
│   ├── controllerHelpers.js           # Shared ID, ObjectId, owner-filter & error helpers
│   └── cuisineConstants.js            # Shared Indian, Snacks & Healthy category matchers
├── data/                              # Initial 128-dish, order & review seed datasets
├── seedData.js                        # Database seeder (npm run seed)
├── server.js                          # Express app, middleware & route mounts
└── package.json
```

## Run Locally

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
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
ADMIN_EMAIL=your_admin_email@example.com
ADMIN_PASSWORD=your_strong_admin_password
```

Start with `npm run dev` or `npm start`. Seed sample data with `npm run seed`.

## Key Behaviors

- **Catalog Filtering & Sorting (`GET /api/recipes`):** Supports `page`, `limit`, `all=true`, `search` (escaped via `escapeRegex`), `category`, `dietary=veg|non-veg` / `vegOnly=true`, and `sort=recommended|price_asc|price_desc|rating`. `Snacks` matches `Street Food` dishes (12) and `Healthy` matches healthy dish names excluding Desserts/Beverages (10) via `cuisineConstants.js`; `/api/categories` projects `name`, `category`, and `cuisine` so every `dishCount` matches the filtered menu total. Price sorting aggregates `effectivePrice` (lowest positive portion price when `hasPortions` is true).
- **Store Hours & Closed Notices (IST):** `GET /api/settings` returns `{ success: true, settings }` (`null` until first save), computing `isEffectiveOpen`, `isWithinHours`, and `effectiveClosedReason` in IST (daytime or overnight ranges). `POST /api/orders` and `POST /api/payment/create-order` return HTTP `403` when closed.
- **Security & Pricing:** `calculateServerOrderTotal.js` recalculates order pricing server-side. `paymentController.js` enforces Razorpay HMAC SHA256 verification (`crypto.timingSafeEqual`) + gateway payment lookup, and restricts demo mode to non-production setups without live keys.
- **Account Blocking:** `PATCH /api/users/:id/block` toggles `{ "isBlocked": true|false }` for non-admin accounts. Blocked customers cannot log in, place orders, or start checkout.

## API Routes

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/` | Public | Health check |
| `GET` | `/api/recipes` (`/api/foods`) | Public | Paginated dishes with dietary, search, category & sort |
| `POST`, `PUT`, `DELETE` | `/api/recipes`, `/api/recipes/:id` | Admin | Create, update, or delete dishes |
| `GET` | `/api/recipes/:id` | Public | Read single dish |
| `PUT`, `PATCH` | `/api/recipes/:id/stock` | Admin | Update dish availability |
| `GET` / `POST` | `/api/recipes/:id/reviews` | Public / Auth | Read or submit verified buyer reviews |
| `GET` | `/api/recipes/:id/review-eligibility` | Public / Auth | Check review eligibility (`optionalAuth`) |
| `GET` / `POST` | `/api/orders` | Auth / Admin | Signed-in customer's orders or all orders for Admin (`?email=`), or place order |
| `GET` | `/api/orders/:id` | Auth | Read one order (owner or admin) |
| `PUT` | `/api/orders/:id/status` | Auth / Admin | Cancel own `Placed` order or update status (Admin) |
| `POST` | `/api/users/register`, `/api/users/login`, `/api/users/logout` | Public | Auth lifecycle |
| `GET` | `/api/users/me` | Auth | Current user profile |
| `GET`, `PUT` | `/api/users/cart` | Auth | Read or save signed-in user's cart |
| `GET`, `PATCH` | `/api/users`, `/api/users/:id/block` | Admin | List users or block/unblock customer |
| `GET` / `POST`, `PUT`, `DELETE` | `/api/categories*` | Public / Admin | List or manage categories |
| `POST` | `/api/contact` | Public | Submit inquiry or order issue |
| `GET`, `PUT`, `PATCH`, `DELETE` | `/api/contact*` | Admin | List, reply, resolve, or delete inquiries |
| `GET` / `PUT` | `/api/settings` | Public / Admin | Read or update store settings |
| `GET` | `/api/payment/key` | Public | Read Razorpay public key ID |
| `POST` | `/api/payment/create-order`, `/api/payment/verify` | Auth | Create or verify payment order |

Reviews are also mounted under `/api/reviews/:id` and `/api/reviews/:id/eligibility`.
