<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.svg">
    <img src="docs/logo-light.svg" alt="DAWN logo: a teal sun rising over a horizon, next to the name DAWN" width="320">
  </picture>
</p>

# DAWN

DAWN is a full-stack online clothing shop built with the MERN stack. Customers browse, search and filter the catalog, fill a bag and pay on Stripe's hosted checkout page. Staff use a separate admin panel to manage products and accounts and to follow sales month by month. Both apps are React single-page apps that call one REST API built with Node.js, Express and MongoDB.

DAWN is a portfolio project, not a real shop: payments run in Stripe's test mode, so no money is taken and nothing is shipped.

**Live demo:** the [store](https://dawn-store.onrender.com) and the [admin panel](https://dawn-admin.onrender.com). Sign in to the store as `demo-customer` and to the admin panel as `demo-admin`, both with the password `dawn-demo`. To pay, use Stripe's test card `4242 4242 4242 4242` with any future date and any CVC. The API runs on a free plan that sleeps when nobody is using it, so the first page can take about a minute to load.

| Store: home | Store: category |
| --- | --- |
| ![The store's home page: a banner slide for the new season with a Shop now button, under the navbar with search, Log Out and a bag holding 3 items](docs/screenshots/store-home.jpg) | ![The Top wear category: color and size filters, a sort menu, and product cards with photo, name and price](docs/screenshots/store-category.jpg) |
| **Store: product** | **Store: bag** |
| ![A product page: the Chunky Knit Sweater's photo, description and price, with its three colors, a size menu, a quantity and Add to cart](docs/screenshots/store-product.jpg) | ![The bag: a trench coat, a sweater and sneakers, each with its color, size, quantity and price, next to an order summary with free shipping and Checkout now](docs/screenshots/store-bag.jpg) |
| **Admin: dashboard** | **Admin: products** |
| ![The admin dashboard: revenue, orders and average order this month compared to last month, new members per month for the past year, and the newest members and orders](docs/screenshots/admin-dashboard.png) | ![The admin's product list, newest first: photo, name, category, stock, price and date added, with Edit and Delete buttons](docs/screenshots/admin-products.png) |

<details>
<summary><b>More screenshots</b>: search, order confirmation, phone layout, product and user pages</summary>

| Store: home, further down | Store: search |
| --- | --- |
| ![The home page's category tiles (accessories, top wear, bottom wear, shoes, coats and jackets), then the start of the new arrivals](docs/screenshots/store-home-more.jpg) | ![Search results for "black": the products whose name, description, category or color mention it](docs/screenshots/store-search.jpg) |
| **Store: order confirmed** | **Admin: product** |
| ![The page Stripe sends the customer back to: thank you, the order number, what was bought, the total paid and the shipping address](docs/screenshots/store-order-confirmed.jpg) | ![A product's admin page: its sales over the last six months as a chart, its details, and the form to edit it, with its photo](docs/screenshots/admin-product.png) |
| **Admin: new product** | **Admin: users** |
| ![The New Product form, filled in: an image file or URL, title, description, price, categories, sizes, colors and stock](docs/screenshots/admin-new-product.png) | ![The admin's list of accounts, newest first: initials, username, name, email, role and date joined](docs/screenshots/admin-users.png) |
| **Admin: user** | |
| ![One account's page: its details on the left, and a form to change the name, username, email, password, picture and role](docs/screenshots/admin-user.png) | |

The store on a phone:

| Home | Product | Bag |
| --- | --- | --- |
| ![The home page on a phone: the category tiles, one under another](docs/screenshots/store-phone-home.jpg) | ![The product page on a phone: the photo, then the name, price, color, size and Add to cart](docs/screenshots/store-phone-product.jpg) | ![The bag on a phone: each item's photo next to its details, with the quantity and price below](docs/screenshots/store-phone-bag.jpg) |

</details>

The screenshots use the demo data from `npm run db:seed` (see [Getting started](#getting-started)). The shipping address on the order confirmation is made up.

## Features

**Store** (`E-Commerce/`)

- **Browse**: a home page with a banner slider, a tile for each category and the eight newest products, a page for each category, and one with every product. Sold-out products are shown faded and can't be added to the bag.
- **Search, filter and sort**: the search box matches every word you type against product names, descriptions, categories and colors. The color and size filters list the options of the products on the page, and products sort by newest or by price.
- **Product page**: pick a color, a size and a quantity (up to 20), then add it to the bag.
- **Bag**: kept in the browser, so it survives a reload. The same product in the same color and size adds up on one line, and totals are worked out to the cent.
- **Checkout**: signed-in customers pay on Stripe's hosted checkout page, so card details never reach DAWN's server. The API prices every line from the database: the browser only says which products, how many, and in which color and size. It also checks stock and options before sending the customer to Stripe. Afterwards, the store's confirmation page shows the order.
- **Accounts**: sign up and sign in with a username and password. Passwords are hashed with bcrypt, and failed sign-ins are rate-limited.
- **Phones**: below 600 px wide, the layout switches to one column (two for product cards), and the slider gives way to the category tiles.

**Admin panel** (`AdminPanel/`)

- **Admins only**: signing in with a customer account is refused with a message saying why.
- **Dashboard**: this month's revenue, orders and average order, each compared to last month; new members per month over the past year; and the five newest members and orders, with names and status.
- **Products**: a list, newest first, that sorts by any column. Add, edit and delete products (deleting asks first). Each product's page charts its sales over the last six months. Photos are uploaded to Firebase Storage, or given as a link.
- **Users**: a list of every account. Edit anyone's details, password and role, create accounts (customers or admins), and delete accounts (deleting asks first).

## Roles and permissions

| | Visitor | Customer | Admin |
| --- | :---: | :---: | :---: |
| Browse, search and filter products, and fill a bag | ✓ | ✓ | ✓ |
| Check out with Stripe and see the order afterwards | | ✓ | ✓ |
| Change their own account's details and password (through the API) | | ✓ | ✓ |
| Sign in to the admin panel | | | ✓ |
| Add, edit and delete products | | | ✓ |
| See sales figures and every order | | | ✓ |
| See, edit and delete any account, and make someone an admin | | | ✓ |

New accounts are always customers. Admin rights can only be given or taken away by another admin, never on your own account, so nobody can promote themselves or lock themselves out.

The API checks these rules on every request, from the token it issued at sign-in. The admin panel only shows its pages to admins, but that is for convenience: the API refuses the request either way.

## Tech stack

| Part | Technologies |
| --- | --- |
| Store | React 17, React Router 6, Redux Toolkit with redux-persist, styled-components, Material UI 4 icons, axios |
| Admin panel | React 17, React Router 6, Redux Toolkit with redux-persist, Material UI 4 with its Data Grid, Recharts, Firebase Storage, timeago.js |
| API | Node.js, Express 4, Mongoose 9, JSON Web Tokens (`jsonwebtoken`), bcryptjs, express-rate-limit, Stripe (Checkout Sessions and webhooks) |
| Database | MongoDB (a free MongoDB Atlas cluster works) |

Both front ends are built with Create React App.

## How it works

The store and the admin panel are separate React apps that call the same REST API. Signing in returns a JSON Web Token valid for three days, which the apps send back in a `token` header (`Bearer <token>`). The API checks it, reads and writes MongoDB through Mongoose, and returns JSON. Errors come back as `{ "message": "..." }`, with a message the apps show as is.

Checking out takes four steps:

1. The store sends the bag (product ids, quantities, colors and sizes) to `POST /api/checkout/session`.
2. The API looks up each product, refuses the checkout if something is sold out, missing or in an option the product doesn't come in, and creates a [Stripe Checkout Session](https://docs.stripe.com/payments/checkout) priced from the database. The store sends the customer to Stripe's payment page.
3. After paying, Stripe sends the customer back to the store's `/success` page, which asks the API to confirm. The API asks Stripe whether the session is paid, and if it is, saves the order with what Stripe charged.
4. Stripe also calls the API's webhook, so the order is saved even if the customer closes the tab. Orders are unique by session, so the page and the webhook never save one twice.

Product photos are uploaded from the admin panel straight to Firebase Storage, and only the photo's address is saved in the database. The store keeps the bag in the browser's local storage. The API's `/carts` endpoints are left from an earlier design, and the store doesn't use them.

```
DAWN/
├── E-CommerceAPI/          Express REST API
│   ├── index.js            Entry point: CORS, routes, Stripe webhook
│   ├── payments.js         Stripe Checkout: pricing a bag, saving paid orders once
│   ├── passwords.js        bcrypt hashing (and upgrading accounts from the old encryption)
│   ├── monthly.js          Month-by-month totals for the dashboard
│   ├── routes/             One file per resource: auth, users, products, orders, carts, checkout
│   ├── middleware/         Token and admin checks, sign-in rate limits, error responses
│   ├── models/             Mongoose schemas: User, Product, Order, Cart
│   └── db/seed.js          Demo data
├── E-Commerce/             The store (Create React App)
│   └── src/
│       ├── pages/          Home, product list, product, bag, order confirmation, sign in, sign up
│       ├── components/     Navbar, slider, categories, product cards, footer
│       ├── redux/          Signed-in user and bag, kept in local storage
│       ├── data.js         Slider and category tiles
│       └── requestMethods.js  The API's address, and the token on every request
└── AdminPanel/             The admin panel (Create React App)
    └── src/
        ├── pages/          Dashboard, product list, product, new product, user list, user, new user, sign in
        ├── components/     Top bar, sidebar, dashboard figures, chart, newest members and orders
        ├── redux/          Signed-in user and products
        ├── uploadImage.js  Uploads a photo to Firebase Storage
        └── firebase.js     Firebase settings, from .env
```

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 22, or 20.19 or later, which includes npm
- A MongoDB database: a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, or [MongoDB](https://www.mongodb.com/try/download/community) running locally
- Optional, for checkout: a [Stripe](https://stripe.com) account. Test mode is enough, and free.
- Optional, for uploading product photos: a [Firebase](https://firebase.google.com) project with Storage. Without one, the admin panel takes a photo's address instead.

### 1. Clone the repository

```bash
git clone https://github.com/MML711/DAWN.git
cd DAWN
```

### 2. Set up the API

```bash
cd E-CommerceAPI
npm install
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

Open `E-CommerceAPI/.env` and set:

- `MONGO_URL` to your MongoDB connection string, with a database name ending in `-dev`, for example `mongodb://127.0.0.1:27017/dawn-dev`.
- `JWT_SEC` to any long random string.
- For checkout, `STRIPE_KEY` to your Stripe test-mode secret key (it starts with `sk_test_`).

The other values in [`.env.example`](E-CommerceAPI/.env.example) already work for local development. See [Environment variables](#environment-variables).

To try the app with demo data, run:

```bash
npm run db:seed
```

It adds 21 products with photos (two of them sold out), 16 accounts and 48 orders spread over the last four months. Two of the accounts are there to sign in with, both with the password `dawn-demo`:

| Username | Name | Role |
| --- | --- | --- |
| `demo-admin` | Alex Morgan | Admin: signs in to the admin panel (and the store) |
| `demo-customer` | Sam Rivera | Customer: signs in to the store |

All the demo accounts use `example.com` email addresses. Run the command again to reset the demo data, or run `npm run db:seed -- --remove` to remove it. It only runs on a database whose name ends in `-dev` or `-demo`, and it never touches other accounts or products: if one of them uses a demo name, it stops without changing anything.

### 3. Set up the store and the admin panel

In two more terminals:

```bash
cd E-Commerce
npm install
cp .env.example .env
```

```bash
cd AdminPanel
npm install
cp .env.example .env
```

Both point at the API on `http://localhost:5000`, and the admin panel runs on port 3001, so the defaults work for local development. To upload product photos, also fill in the admin panel's `REACT_APP_FIREBASE_*` values from your Firebase project (see [Product photos](#product-photos-firebase-storage)).

### 4. Run it

```bash
# Terminal 1, in E-CommerceAPI/
npm run dev      # API on http://localhost:5000, restarts on file changes

# Terminal 2, in E-Commerce/
npm start        # Store on http://localhost:3000

# Terminal 3, in AdminPanel/
npm start        # Admin panel on http://localhost:3001
```

To try checkout, pay with Stripe's test card `4242 4242 4242 4242`, any future expiry date and any CVC. Locally, the confirmation page saves the order, so the webhook is optional. To try it too, use the [Stripe CLI](https://docs.stripe.com/stripe-cli): `stripe listen --forward-to localhost:5000/api/checkout/webhook` prints a signing secret, which goes in `STRIPE_WEBHOOK_SECRET`.

### 5. Create your first admin

If you added the demo data, sign in to the admin panel as `demo-admin` and skip this step.

New accounts are always customers. To make yours an admin:

1. Sign up in the store at http://localhost:3000/register.
2. In MongoDB (Atlas's Data Explorer, Compass or `mongosh`), set `isAdmin` to `true` on your account:

   ```js
   db.users.updateOne({ username: "your-username" }, { $set: { isAdmin: true } })
   ```

3. Sign in to the admin panel at http://localhost:3001.

From then on, you can make other accounts admins on their page in the admin panel.

## Environment variables

**`E-CommerceAPI/.env`**

| Variable | Example | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | Port the API listens on |
| `CLIENT_URLS` | `http://localhost:3000,http://localhost:3001` | The store's and the admin panel's addresses, comma-separated, with no trailing slash. Browsers may call the API only from these. |
| `MONGO_URL` | `mongodb://127.0.0.1:27017/dawn-dev` | MongoDB connection string, with the database name. `npm run db:seed` only fills a database whose name ends in `-dev` or `-demo`. |
| `JWT_SEC` | a long random string | Signs and checks sign-in tokens |
| `PASS_SEC` | | Only for databases with accounts from before bcrypt: the key their old encrypted passwords were made with. Each is re-saved with bcrypt at its next sign-in. Leave empty for a new database. |
| `STRIPE_KEY` | `sk_test_…` | Stripe secret key. Checkout is off until it and `STORE_URL` are set. |
| `STORE_URL` | `http://localhost:3000` | The store's address, with no trailing slash: where Stripe sends customers back to |
| `STRIPE_WEBHOOK_SECRET` | `whsec_…` | Signing secret of the Stripe webhook. Without it, an order is saved only when the customer comes back to the store after paying. |
| `TRUST_PROXY` | `1` | Production only, behind a hosting provider's proxy: how many proxies are in front of the API, so the sign-in limits see each visitor's own address. Leave unset otherwise. |

**`E-Commerce/.env`**

| Variable | Example | Purpose |
| --- | --- | --- |
| `REACT_APP_SERVER_URL` | `http://localhost:5000` | The API's address, with no trailing slash |
| `REACT_APP_PAYMENTS_TEST_MODE` | `true` | `true` while the API uses a Stripe test key: the bag then shows the test card number, and the footer says no money is taken |

**`AdminPanel/.env`**

| Variable | Example | Purpose |
| --- | --- | --- |
| `PORT` | `3001` | Port of the admin panel's development server, next to the store's 3000 |
| `REACT_APP_SERVER_URL` | `http://localhost:5000` | The API's address, with no trailing slash |
| `GENERATE_SOURCEMAP` | `false` | Leaves source maps out of production builds |
| `REACT_APP_FIREBASE_API_KEY`, `_AUTH_DOMAIN`, `_PROJECT_ID`, `_STORAGE_BUCKET`, `_MESSAGING_SENDER_ID`, `_APP_ID` | from Firebase | Your Firebase web app's settings (Project settings > Your apps). Without them, the admin panel asks for a photo's address instead of a file. |

Values starting with `REACT_APP_` are built into the JavaScript that browsers download, so never put a secret in them. Firebase's web settings are not secret: the Storage rules protect your files.

## Database

DAWN uses four MongoDB collections, through the Mongoose schemas in [`E-CommerceAPI/models/`](E-CommerceAPI/models/). Every document also has `createdAt` and `updatedAt`.

```mermaid
erDiagram
    users ||--o{ orders : places
    products ||--o{ orders : "appears in (as lines)"
    users ||--o| carts : "has (unused by the store)"

    users {
        ObjectId _id PK
        string firstname
        string lastname
        string username UK
        string email UK
        string password "bcrypt hash, never sent back"
        boolean isAdmin
        string img "picture address, optional"
    }
    products {
        ObjectId _id PK
        string title UK
        string desc
        string img "photo address"
        array categories
        array size
        array color
        number price "dollars"
        boolean inStock
    }
    orders {
        ObjectId _id PK
        string userId FK
        string stripeSessionId UK "one order per Stripe checkout"
        array products "lines: productId, title, price, quantity, color, size"
        number amount "total charged, dollars"
        object address "shipping address from Stripe"
        string status "pending, approved or declined"
    }
    carts {
        ObjectId _id PK
        string userId FK
        array products "productId, quantity"
    }
```

An order keeps each line's title and price as Stripe charged them, so later changes to a product don't change past orders. Declined orders don't count towards the dashboard's figures.

## API reference

All endpoints are under `/api`. Endpoints marked **signed in** need the token from sign-in in a `token` header (`Bearer <token>`). Without a valid one, the API answers `401`, and without permission, `403`. **Self or admin** means the account named in the address, or an admin.

| Method | Endpoint | Who | Description |
| --- | --- | --- | --- |
| POST | `/auth/register` | Anyone | Create an account (always a customer): `firstname`, `lastname`, `username`, `email`, `password`. A taken username or email answers `409`. |
| POST | `/auth/login` | Anyone | Sign in with `username` and `password`. Returns the account and an `accessToken` valid for 3 days. After 10 failed attempts for one account from one address, or 50 from one address, it answers `429` for 15 minutes. |
| GET | `/products` | Anyone | Every product. `?category=top` for one category, `?new=true` for the newest one. |
| GET | `/products/find/:id` | Anyone | One product |
| POST | `/products` | Admin | Add a product |
| PUT | `/products/:id` | Admin | Change a product |
| DELETE | `/products/:id` | Admin | Delete a product |
| GET | `/users` | Admin | Every account (`?new=true`: the five newest) |
| GET | `/users/find/:id` | Admin | One account |
| GET | `/users/stats` | Admin | New accounts per month, oldest first: `?months=` from 1 to 24 (default 12) |
| PUT | `/users/:id` | Self or admin | Change an account's name, username, email, password or picture. `isAdmin` only by another admin. |
| DELETE | `/users/:id` | Self or admin | Delete an account |
| GET | `/orders` | Admin | Every order, newest first (`?new=true`: the five newest, with each customer's name) |
| GET | `/orders/find/:userId` | Self or admin | An account's orders |
| GET | `/orders/income` | Admin | Revenue and order count per month, oldest first: `?months=` from 1 to 24 (default 2), `?pid=` for one product's lines only |
| POST | `/orders` | Admin | Enter an order by hand; it starts as pending. Customers' orders come from checkout. |
| PUT | `/orders/:id` | Admin | Change an order, for example its `status` |
| DELETE | `/orders/:id` | Admin | Delete an order |
| POST | `/carts` | Signed in | Save a cart for yourself |
| PUT | `/carts/:id` | Its owner or an admin | Change a cart |
| DELETE | `/carts/:id` | Its owner or an admin | Delete a cart |
| GET | `/carts/find/:userId` | Self or admin | An account's cart |
| GET | `/carts` | Admin | Every cart |
| POST | `/checkout/session` | Signed in | Start a checkout: `items`, a list of `{ productId, quantity, color, size }`. Returns `{ url }`, Stripe's payment page. Answers `400` with the reason if an item is sold out, gone, or in an option it doesn't come in, and `503` if payments aren't set up. |
| POST | `/checkout/confirm` | Signed in, the customer who paid | `{ sessionId }` from the return address. Returns `{ status: "paid", order }`, or `processing` or `unpaid`. Saves the order if the webhook hasn't yet. |
| POST | `/checkout/webhook` | Stripe | Saves the order when a checkout is paid. Requests without Stripe's signature answer `400`, and it answers `503` while `STRIPE_WEBHOOK_SECRET` isn't set. |

## Scripts

| Folder | Command | What it does |
| --- | --- | --- |
| `E-CommerceAPI/` | `npm run dev` | Runs the API in Node's watch mode, restarting when a file changes |
| `E-CommerceAPI/` | `npm start` | Runs the API with Node, as a host does |
| `E-CommerceAPI/` | `npm run db:seed` | Adds the demo data, or resets it. Add `-- --remove` to remove it. |
| `E-Commerce/`, `AdminPanel/` | `npm start` | Runs the development server |
| `E-Commerce/`, `AdminPanel/` | `npm run build` | Builds the production bundle into `build/` |

## Deployment

The API and the two front ends deploy separately.

- **Database:** a hosted MongoDB, such as a MongoDB Atlas cluster. Allow the API's host in Atlas's network access list.
- **API:** any Node.js host, such as Render. Start it with `npm start`. Set `MONGO_URL`, `JWT_SEC`, `CLIENT_URLS` (the deployed store's and admin panel's addresses), `STRIPE_KEY`, `STORE_URL` (the deployed store), and `TRUST_PROXY=1` behind the host's proxy.
- **Stripe webhook:** in the Stripe dashboard, under Developers > Webhooks, add the endpoint `<your API>/api/checkout/webhook` with the events `checkout.session.completed` and `checkout.session.async_payment_succeeded`. Put its signing secret in `STRIPE_WEBHOOK_SECRET`.
- **Store and admin panel:** set their `REACT_APP_*` values *before* `npm run build`, because Create React App builds them into the bundle. Then serve each `build/` folder from any static host. Both are single-page apps: have the host answer every path with `index.html`, so that links like `/product/…` work when opened directly.

### Product photos (Firebase Storage)

The admin panel uploads photos from the browser without signing in to Firebase, so the Storage rules decide who may upload. These rules let anyone see a photo, and let new images under 5 MB be added. Nobody can list, overwrite or delete files from outside the Firebase console:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{file} {
      allow get: if true;
      allow create: if request.resource.size < 5 * 1024 * 1024
                    && request.resource.contentType.matches('image/.*');
    }
  }
}
```

Anyone who finds the project's settings could still add images. Closing that would take Firebase sign-in for admins, or uploads through the API.

## History

I built DAWN in 2023 by following Lama Dev's MERN e-commerce tutorial (see [Credits](#credits)). In 2026 I reworked it with the help of Claude Code:

- **Security:** passwords are hashed with bcrypt (older ones are upgraded at sign-in), failed sign-ins are limited and all get the same message, and nobody can make themselves an admin. Password hashes are never sent back, carts and orders belong to the signed-in user, and only the store and the admin panel may call the API from a browser. The dependencies got their security updates, including Mongoose 9 and Firebase 13.
- **Checkout:** Stripe's hosted checkout page, priced by the server from the database, with each paid order saved once, by the confirmation page or the webhook.
- **Reliability:** the API no longer crashes on a wrong password or a password change, it answers with clear messages and the right status codes, and the apps sign people out when their session expires.
- **Admin panel:** the product, new product and user pages save what they show, deleting a product removes it from the database, and the dashboard's figures are real, month by month.
- **Store:** a bag you can change, with each product's color and size; search, filters and sorting that work; a layout that fits today's phones; and no dead links.
- **Setup:** settings in `.env` files with an example for each app, demo data from one command, a logo, screenshots and this README.

## Credits

- **Tutorial:** DAWN started from [Lama Dev](https://www.youtube.com/c/lamadev)'s MERN e-commerce tutorial series on YouTube, by Safak, whose source code is on GitHub at [safak/youtube](https://github.com/safak/youtube/tree/mern-ecommerce-app).
- **Photos:** product, banner and category photos are from [Pexels](https://www.pexels.com), free to use under the [Pexels license](https://www.pexels.com/license/). Each demo product in [`E-CommerceAPI/db/seed.js`](E-CommerceAPI/db/seed.js) notes its photo's number.
- **Font:** the store and the logo use [Urbanist](https://fonts.google.com/specimen/Urbanist), under the SIL Open Font License.

## License

DAWN is released under the [MIT License](LICENSE).

## Author

[@MML711](https://github.com/MML711)

Built in 2023; in 2026 I reworked its security, reliability and documentation with the help of Claude Code.
