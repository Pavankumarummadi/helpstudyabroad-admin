# Help Study Abroad – Admin Dashboard

A modern, responsive admin dashboard built with **Next.js 14**, **Material UI (MUI)**, **Zustand**, and **NextAuth**, powered by the [DummyJSON](https://dummyjson.com/) public API.

---

## Features

- 🔐 **Authentication** – Login via DummyJSON API with NextAuth session + Zustand token storage
- 👥 **Users List** – Paginated table with search, linking to individual user detail pages
- 🛒 **Products List** – Paginated grid with search + category filter, linking to detail pages
- 📄 **Detail Pages** – Full user/product detail views with image carousel for products
- ⚡ **Caching** – Zustand-based cache avoids repeat API calls for the same query
- 📱 **Responsive** – Works on mobile, tablet, and desktop

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| **Next.js 14** | App Router, SSR, routing |
| **Material UI (MUI)** | UI components, theming |
| **Zustand** | Auth, users, products state + async API actions |
| **NextAuth v4** | Session management |
| **DummyJSON API** | Backend data source |
| **TypeScript** | Type safety |

---

## Why Zustand?

> See also: comments in `src/store/index.ts`

- **Minimal boilerplate** – No actions/reducers/dispatch needed (unlike Redux)
- **Built-in async** – Just use `async/await` inside `set()`
- **Tiny bundle** – ~1KB gzipped
- **No Provider needed** – Works anywhere, including outside React tree
- **Persist middleware** – Built-in localStorage persistence for auth token

---

## Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/helpstudyabroad-admin.git
cd helpstudyabroad-admin
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Copy the example env file and fill in values:

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```
NEXTAUTH_SECRET=any-random-string-here
NEXTAUTH_URL=http://localhost:3000
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Test Credentials

Use any valid DummyJSON user. Example:

| Field | Value |
|-------|-------|
| Username | `emilys` |
| Password | `emilyspass` |

---

## Project Structure

```
src/
├── app/
│   ├── api/auth/[...nextauth]/   # NextAuth API route
│   ├── dashboard/                # Dashboard home
│   ├── login/                    # Login page
│   ├── users/
│   │   ├── page.tsx              # Users list (search + pagination)
│   │   └── [id]/page.tsx         # Single user detail
│   ├── products/
│   │   ├── page.tsx              # Products grid (search + category + pagination)
│   │   └── [id]/page.tsx         # Single product detail (image carousel)
│   ├── layout.tsx                # Root layout with providers
│   ├── page.tsx                  # Redirects to /dashboard
│   └── providers.tsx             # MUI ThemeProvider + SessionProvider
├── components/
│   ├── AuthGuard.tsx             # Protects authenticated routes
│   └── SidebarLayout.tsx         # Responsive sidebar navigation
└── store/
    └── index.ts                  # Zustand stores (auth, users, products)
```

---

## Caching Strategy

All list queries are cached in Zustand by a key of format `limit-skip-query-category`.

**Why?** Navigating back from a detail page re-uses cached data instantly without an API call, improving perceived performance and reducing network usage.

---

## Build for Production

```bash
npm run build
npm start
```
