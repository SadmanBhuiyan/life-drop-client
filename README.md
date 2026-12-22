# Life Drop — Client

Life Drop is a blood donation platform that connects people who need blood with willing donors nearby. This repository contains the Next.js App Router frontend.

## Project Information

- **Name:** Life Drop
- **Purpose:** Let donors find and respond to blood donation requests, and let volunteers and admins manage requests, users and funding from a simple dashboard.
- **Live URL:** `To be added after deployment` (for example `https://life-drop.vercel.app`)
- **Backend repository:** `../life-drop-server` (Express + MongoDB API, with all routes in one `index.js`)

## Current Status

This is the initialized foundation. The design system, authentication setup, route protection and home page shell are ready. Feature pages (login/register, donation requests, donor search, dashboards, funding and chatbot) will be added step by step.

## Planned Features

- Public home page with banner, "Join as a donor" and "Search Donors" buttons, featured section, contact info and footer.
- Email/password registration and login with Better Auth, MongoDB adapter and JWT plugin.
- User registration details: name, email, avatar (ImgBB), blood group, district, upazila and password.
- Roles: `donor` (default), `volunteer` and `admin`. Admins can block or unblock users from the dashboard.
- Public donation requests list; private request details with a "Donate" confirmation flow.
- Donor dashboard with recent requests and full request management (create, edit, delete, status filter, pagination).
- Admin dashboard with total users, total funding and total requests, plus user and request management.
- Volunteer dashboard with request overview and status updates.
- Private funding page with a payment flow (gateway to be selected).
- Public donor search by blood group, district and upazila.
- AI blood-donation chatbot with a medical disclaimer.
- Responsive, minimal DaisyUI interface with light and dark themes.

## Packages Used

### Runtime dependencies

| Package | Purpose |
| --- | --- |
| `next` | React framework with App Router |
| `react`, `react-dom` | User interface |
| `daisyui` | Component library and themes (Tailwind CSS v4 plugin) |
| `tailwindcss` | Utility-first CSS (configured through `@tailwindcss/turbopack`) |
| `better-auth` | Authentication, session management and JWT plugin |
| `@better-auth/mongo-adapter` | Connects Better Auth to MongoDB |
| `mongodb` | Official MongoDB driver |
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

2. Copy `.env.example` to `.env.local` (or `.env`) and fill in the values:

   ```bash
   cp .env.example .env.local
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

### Available scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm start` | Start the production server |
| `npm run lint` | Run ESLint |

## Environment Variables

Copy `.env.example` to `.env.local` and fill in real values. Never commit real secrets; `.env*` files are ignored, except `.env.example`.

| Variable | Required | Description |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | Yes | Long random secret used by Better Auth |
| `BETTER_AUTH_URL` | Yes | Public URL of this client app |
| `NEXT_PUBLIC_APP_URL` | Yes | Public URL of this client app (used for trusted origins) |
| `NEXT_PUBLIC_SERVER_URL` | Yes | URL of the Life Drop Express server |
| `MONGODB_URI` | Yes | MongoDB connection string (shared with the server) |

Payment variables will be added once Stripe or SSLCommerz is chosen. ImgBB uploads and the chatbot provider will also use environment variables added during those features.

## Project Structure

```text
src/
  app/
    api/auth/[...all]/route.js   Better Auth route handler
    globals.css                  Tailwind + DaisyUI themes
    layout.js                    Fonts, metadata and providers
    page.js                      Initial home page shell
  components/
    footer.jsx                   Themed site footer
    logo.jsx                     Life Drop logo
    navbar.jsx                   Responsive navbar with auth state
    providers.jsx                Theme and toast providers
    theme-toggle.jsx             Light/dark switch
  lib/
    api.js                       Fetch helpers for the Express API
    auth-client.js               Better Auth React client + JWT token helper
    auth.js                      Better Auth server config (MongoDB + JWT)
    constants.js                 Blood groups and status lists
    db.js                        MongoDB client and database
    format.js                    Small formatting helpers
    roles.js                     Role labels and safe redirect helper
  proxy.js                       Redirects logged-out users away from private routes
```

## Roles

| Role | Access |
| --- | --- |
| `donor` | Register, view requests, respond to requests, manage own profile and requests |
| `volunteer` | Create and manage donation requests, update request status |
| `admin` | Full access, including user role changes, blocking and funding overview |

New sign-ups always start as `donor` with an `active` status. To create the first admin, change a user's `role` to `"admin"` directly in the MongoDB `user` collection.

## Deployment Notes

- Deploy the Express server first and set its `CLIENT_URL` to the deployed client URL.
- Set `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` to the deployed client URL.
- Set `NEXT_PUBLIC_SERVER_URL` to the deployed server URL.
- Add all environment variables in the Vercel project settings. Do not upload `.env` files.
- Keep `.env`, credentials and keys out of git; they are listed in `.gitignore`.
