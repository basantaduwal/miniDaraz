# Mini Daraz

A full-stack MERN e-commerce storefront and order management platform built with React, Vite, Tailwind CSS, Express, and MongoDB. It includes role-based access control (`Customer` and `Admin`), JWT and Google OAuth authentication, product image uploads, a persistent shopping cart, multi-step checkout, and an administrative dashboard.

[![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![Express](https://img.shields.io/badge/Express-4.x-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://mongodb.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)

---

## Features

### Storefront & Customer Experience
- **Curated Storefront**: Hero showcase, department navigation (`Electronics`, `Clothing`, `Footwear`, `Home & Kitchen`, `Books`), and featured arrivals.
- **Catalog Search & Filtering**: Filter products by keyword, department, and minimum/maximum price range with URL-synced query parameters.
- **Product Details**: Contiguous purchase view displaying product imagery, category, live stock counts, and quantity selection.
- **Shopping Cart & Checkout**: Add, update, or remove items; enter shipping details; complete simulated card payment; and view order confirmation receipts.
- **Order History & Profile**: Track payment status (`Pending`, `Paid`) and fulfillment progress (`Pending`, `Processing`, `Shipped`, `Delivered`, `Cancelled`).

### Authentication & Security
- **JWT Authentication**: Register and sign in with hashed passwords (`bcryptjs`) and bearer tokens.
- **Google OAuth**: Sign in with Google via `@react-oauth/google` on the client and `google-auth-library` token verification on the server.
- **API Hardening**: Configured with `helmet`, `cors`, `express-rate-limit`, and `express-validator` request validation.

### Admin Console
- **Overview Metrics**: Live totals for paid revenue, catalog items, orders, and registered accounts.
- **Product Inventory CRUD**: Create, edit, and delete products with Multer local image uploads (`/uploads`).
- **Order Management**: Inspect customer orders and update delivery statuses.
- **User Directory**: View registered customer and administrator accounts.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, React Router 7, Axios, `@react-oauth/google` |
| **Backend** | Node.js, Express 4, Mongoose 8, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Multer |
| **Validation & Security** | `express-validator`, `express-rate-limit`, `helmet`, `cors`, `google-auth-library` |
| **Database** | MongoDB |

---

## Project Structure

```text
miniDaraz/
├── client/                     # React + Vite frontend workspace
│   ├── public/
│   ├── src/
│   │   ├── assets/             # Storefront and department photography
│   │   ├── components/         # Route guards (ProtectedRoute, AdminRoute)
│   │   ├── context/            # AuthContext and CartContext providers
│   │   ├── hooks/              # useAuth and useCart hooks
│   │   ├── layouts/            # MainLayout and AdminLayout
│   │   ├── pages/              # Storefront, checkout, auth, and admin pages
│   │   └── services/           # Axios instance with JWT & 401 interceptors
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                     # Express + Mongoose backend workspace
│   ├── config/                 # MongoDB connection setup
│   ├── controllers/            # Route handlers (auth, products, cart, orders, users)
│   ├── docs/                   # Database schema documentation
│   ├── middleware/             # Auth, error handling, rate limiting, Multer uploads
│   ├── models/                 # User, Product, Cart, Order Mongoose schemas
│   ├── routes/                 # Express API routers
│   ├── tests/                  # API integration tests
│   ├── uploads/                # Uploaded product images (created automatically)
│   ├── utils/                  # ApiError, asyncHandler, JWT generator
│   ├── validators/             # express-validator schemas
│   ├── app.js                  # Express app & static SPA serving
│   ├── package.json
│   └── server.js               # HTTP server entrypoint
├── .env.example
├── package.json                # npm workspaces & root scripts
└── README.md
```

---

## Getting Started

### Prerequisites
- **Node.js** 20+ (tested on Node.js 22)
- **npm** 9+
- **MongoDB** (local instance or MongoDB Atlas connection string)

### 1. Clone and Install Dependencies

```bash
git clone https://github.com/basantaduwal/miniDaraz.git
cd miniDaraz
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` (or `server/.env`) and fill in your values:

```bash
cp .env.example .env
```

```env
PORT=3000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/mini_daraz
JWT_SECRET=replace_with_a_strong_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret
VITE_API_URL=/api
VITE_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
```

> **Note:** If using Google OAuth locally, add your frontend origin (e.g. `http://localhost:3000`) as an Authorized JavaScript Origin in Google Cloud Console.

### 3. Run the Application

Build the frontend and start the Express server (serves both the React app and `/api` routes on port `3000`):

```bash
npm run dev
```

For separate frontend/backend hot-reloading during local development, run in two terminals:

```bash
npm run server:dev
npm run client:dev
```

---

## Available Scripts

Run from the repository root:

| Script | Description |
|---|---|
| `npm run dev` | Build the Vite client and start the Express server on port `3000` |
| `npm run build` | Build the production React bundle in `client/dist` |
| `npm start` | Start the Express server (`server/server.js`) |
| `npm run lint` | Run `oxlint` across the frontend workspace |
| `npm run server:dev` | Start the backend with `nodemon` |
| `npm run client:dev` | Start the Vite dev server |
| `npm test` | Run backend tests (`server/tests/api.test.js`) |

---

## API Reference

### Health
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Server health and uptime check |

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new customer account |
| `POST` | `/api/auth/login` | Public | Sign in with email and password |
| `POST` | `/api/auth/google` | Public | Sign in or register via Google ID token |
| `POST` | `/api/auth/logout` | Public | Log out current session |
| `GET` | `/api/auth/profile` | Private | Get authenticated user profile |

### Products (`/api/products`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/products` | Public | List products (`keyword`, `category`, `minPrice`, `maxPrice`) |
| `GET` | `/api/products/:id` | Public | Get single product details |
| `POST` | `/api/products` | Admin | Create product with `image` upload (`multipart/form-data`) |
| `PUT` | `/api/products/:id` | Admin | Update product fields and optional `image` |
| `DELETE` | `/api/products/:id` | Admin | Delete product and remove uploaded image |

### Cart (`/api/cart`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/cart` | Private | Get current user's cart |
| `POST` | `/api/cart` | Private | Add product (`productId`, `quantity`) to cart |
| `PUT` | `/api/cart/:productId` | Private | Update cart item quantity |
| `DELETE` | `/api/cart/:productId` | Private | Remove a single item from cart |
| `DELETE` | `/api/cart` | Private | Clear all items from cart |

### Orders & Users (`/api/orders`, `/api/users`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/orders` | Private | Place an order from current cart items |
| `POST` | `/api/orders/:id/pay` | Private | Simulate payment for an order |
| `GET` | `/api/orders/my-orders` | Private | List orders for the authenticated user |
| `GET` | `/api/orders/:id` | Private | Get order details (owner or Admin) |
| `GET` | `/api/orders` | Admin | List all orders |
| `PUT` | `/api/orders/:id/status` | Admin | Update order status |
| `GET` | `/api/users` | Admin | List all registered user accounts |

---

## Roles & Admin Access

- Newly registered users default to the `Customer` role.
- To grant `Admin` privileges, update the user's `role` field to `"Admin"` in MongoDB.

---

## License

ISC