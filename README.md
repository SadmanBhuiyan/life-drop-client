# Life Drop — Client

**Life Drop** is a blood donation platform that connects people who need blood with willing donors nearby. This repository contains the Next.js App Router frontend with a simple, minimal DaisyUI design.

## Project Information

- **Name:** Life Drop
- **Purpose:** Let donors find and respond to blood donation requests, and let volunteers and admins manage requests, users and funding from a responsive dashboard.
- **Live URL:** https://life-drop-95f1ef.vercel.app
- **Backend repository:** [`[../life-drop-server](https://github.com/SadmanBhuiyan/life-drop-server)`](https://github.com/SadmanBhuiyan/life-drop-server) (Express + MongoDB API in a single `index.js`)
- **Tech stack:** Next.js App Router (JavaScript), DaisyUI + Tailwind CSS v4, Better Auth with MongoDB adapter and JWT plugin, Express + MongoDB backend

## Features

### Public

- Home page with banner, **Join as a donor** and **Search Donors** buttons, featured "How it works" section, contact form and contact number, and a themed footer with useful links and the new X logo.
- Navbar changes with auth state: logo, Donation Requests and Login when logged out; logo, Donation Requests, Funding and avatar dropdown (Dashboard, Logout) when logged in.
- Public donation requests page showing pending requests only as cards with recipient, location, blood group, date, time and View button.
- Donor search page with blood group, district and upazila filters. No donors are shown until the search button is pressed.
- Login and registration pages with email/password. No social login, email verification or forgot/reset password flow.
- Registration fields: email, name, avatar (ImgBB upload), blood group, district, upazila, password and confirm password. New accounts are active donors.
- Floating blood donation chatbot with a medical-advice disclaimer. Uses Google Gemini when configured on the server, otherwise a built-in guide. It can also answer website questions using live aggregate counts (open requests, active donors, total funding) without exposing private data.

### Private

- Private donation request details page with all creation information, a Donate button, and a confirmation modal with read-only donor name and email. Confirming changes status from `pending` to `inprogress`.
- Private funding page with total funds, funding history table (user name, amount, date) and a Give fund flow. Supports manual recording or Stripe Checkout depending on server configuration.
- Dashboard with a responsive sidebar-only layout (no public navbar on top) and role-based navigation:
  - **Donor dashboard home:** welcome message, up to 3 recent own requests, status/donor info, Done/Cancel buttons only while `inprogress`, edit/delete confirmation/view actions, "View my all request" button, and request activity charts.
  - **My Donation Requests:** all own requests with status filter and pagination.
  - **Create / Edit Donation Request:** read-only requester name/email, recipient name, district, upazila, hospital, full address, blood group, date, time and message. Status defaults to `pending` and is not an input.
  - **Profile:** read-only form until Edit is clicked, then Save/Cancel; email is never editable; avatar, name, blood group, district and upazila can be updated.
  - **Admin dashboard home:** welcome message, stat cards for total users (donors), total funding and total blood donation requests, charts and recent requests.
  - **All Users (admin):** status filter, pagination, avatar/name/email/role/status and a three-dot menu for block/unblock, make volunteer and make admin.
  - **All Blood Donation Requests (admin/volunteer):** same list features as My Donation Requests; admin can edit, delete, view and update status on all requests; volunteers can view/filter all requests and update status only.
- All private routes are protected by `src/proxy.js` and JWT verification on the Express API.

## Packages Used

### Runtime dependencies

| Package | Purpose |
| --- | --- |
| `next` | React framework with App Router |
| `react`, `react-dom` | User interface |
| `daisyui` | Component library and custom Life Drop themes |
| `tailwindcss` | Utility-first CSS (processed with `@tailwindcss/turbopack`) |
| `better-auth` | Email/password authentication, sessions and JWT plugin |
| `@better-auth/mongo-adapter` | Connects Better Auth to MongoDB |
| `mongodb` | Official MongoDB driver for the Better Auth database adapter |
| `lucide-react` | Icons |
| `sonner` | Toast notifications |
| `next-themes` | Light/dark theme switching |

### Development dependencies

`@tailwindcss/turbopack`, `eslint`, `eslint-config-next`, `babel-plugin-react-compiler`.

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. A local `.env` file has been created with blank spaces for your secrets. Fill in the values (or copy `.env.example` to `.env` on a fresh clone):

   ```bash
   cp .env.example .env
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

> The home page and build work even before real env values are added. Login, registration and database pages need `MONGODB_URI` and `BETTER_AUTH_SECRET` to work. In local development a fallback secret is used when `BETTER_AUTH_SECRET` is blank; production deployments must set a real secret.
>
> **Important:** run the server (`npm run dev` in `life-drop-server`, port 8000) at the same time as the client. If the server is not running, pages that load data show a "Could not connect to the Life Drop server" message.

### Available scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm start` | Start the production server |
| `npm run lint` | Run ESLint |

## Environment Variables

Never commit real secrets; `.env` and `.env.*` are ignored except `.env.example`.

| Variable | Required | Description |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | Yes (production) | Long random secret used by Better Auth |
| `BETTER_AUTH_URL` | Yes | Public URL of this client app |
| `NEXT_PUBLIC_APP_URL` | Yes | Public URL of this client app (trusted origins) |
| `NEXT_PUBLIC_SERVER_URL` | Yes | URL of the Life Drop Express server |
| `MONGODB_URI` | Yes | MongoDB connection string (same database as the server, `life_drop`) |

Optional features such as ImgBB uploads, Gemini chatbot and Stripe are configured in the server `.env`.

## Routes

### Public routes

| Route | Description |
| --- | --- |
| `/` | Home page |
| `/donation-requests` | Pending donation requests |
| `/donors` | Donor search |
| `/login` | Login page |
| `/register` | Donor registration |

### Private routes

| Route | Access | Description |
| --- | --- | --- |
| `/donation-requests/[id]` | Any logged-in user | Request details + Donate confirmation modal |
| `/funding` | Any logged-in user | Funding history + Give fund |
| `/dashboard` | Any logged-in user | Role-aware dashboard overview |
| `/dashboard/my-donation-requests` | Donor | Own requests, filter + pagination |
| `/dashboard/create-donation-request` | Any active user | Create request form |
| `/dashboard/edit-donation-request/[id]` | Owner or admin | Edit request form |
| `/dashboard/profile` | Any logged-in user | Editable profile with read-only email |
| `/dashboard/all-users` | Admin | User management |
| `/dashboard/all-blood-donation-request` | Admin, volunteer | All requests management |

## Roles

| Role | Access |
| --- | --- |
| `donor` | Default role. Register, view requests, respond to requests, manage own profile and own requests |
| `volunteer` | Create and manage donation requests; view/filter all requests and update status only |
| `admin` | Full access, including user blocking/role promotion and managing all requests |

New users start as active donors. To create the first admin, change a user's `role` to `"admin"` directly in the MongoDB `user` collection.

## Data and Integrations

- **District and upazila data:** `src/lib/bangladesh-data.js` is generated from [nuhil/bangladesh-geocode](https://github.com/nuhil/bangladesh-geocode) with 64 districts and 497 upazilas.
- **Avatar uploads:** uploaded to ImgBB through the server `POST /api/uploads` endpoint using `IMGBB_API_KEY`.
- **Chatbot:** floating widget on public pages, calling `POST /api/chatbot`. Replies always include the medical disclaimer.
- **Funding:** the Give fund modal calls `POST /api/payments/checkout`; if Stripe is configured on the server the user is redirected to Stripe Checkout, otherwise the contribution is recorded directly through `POST /api/funds`.

## Project Structure

```text
src/
  app/
    (auth)/login, register       Auth pages
    (main)/                      Public layout + home, requests, donors, funding
    dashboard/                   Sidebar dashboard pages for all roles
    api/auth/[...all]/route.js   Better Auth route handler
    globals.css                  Tailwind + DaisyUI Life Drop themes
    layout.js                    Fonts, metadata and providers
  components/
    auth/                        Login and registration forms
    chatbot/                     Floating blood donation chatbot
    dashboard/                   Sidebar shell, overview, charts, users, requests, profile
    donors/                      Donor search
    funding/                     Funding page and modal
    home/                        Home contact form
    requests/                    Public list, details, tables and request form
    ui/                          Shared badge, avatar, upload, pagination, confirm dialog
  lib/
    api.js                       Fetch helpers for all Express endpoints
    auth-client.js               Better Auth React client + JWT token helper
    auth.js                      Better Auth server config (MongoDB + JWT)
    bangladesh-data.js           District and upazila dataset
    constants.js                 Blood groups, statuses, labels and badge styles
    db.js                        MongoDB client and database
    format.js                    Date, time, initials and currency formatters
    roles.js                     Role labels and safe redirect helper
    validation.js                Small form validation helpers
  proxy.js                       Redirects logged-out users away from private routes
```

## Deployment Notes

- Deploy the Express server first and set its `CLIENT_URL` to the deployed client URL.
- Set `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` to the deployed client URL.
- Set `NEXT_PUBLIC_SERVER_URL` to the deployed server URL.
- Add all environment variables in Vercel project settings. Never upload `.env` files.
- Keep `.env`, credentials and keys out of git; they are listed in `.gitignore`.
