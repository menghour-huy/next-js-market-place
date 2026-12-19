# Next.js MarketPlace

A marketplace frontend built with **Next.js**, **React**, and **TypeScript**. This project uses the Next.js App Router and is structured to keep authentication and API integration logic separate from the UI.

> **Project status:** In development. The current implementation includes a marketplace landing page ld be treated as planned until implemented.
and a login flow integrated with the MarketPlace .NET API. Additional marketplace features shou
## Overview

This repository contains the web frontend for the MarketPlace platform. It is intended to provide a fast, seacrh-friendly web experience and communicate with the backend API for authentication and future commerce features.

### Current implementation

- Next.js App Router application.
- Marketplace landing page.
- Login and registration pages with automatic sign-in after registration.
- Signed-in navigation, logout, and a protected account page.
- Server action for submitting login credentials.
- Authentication application use case and domain contracts.
- HTTP repository and shared HTTP client for backend communication.
- Environment-based API configuration.

Product browsing, individual store storefronts, shopping cart, checkout, order management, and payment workflows are potential future features and are not represented here as completed functionality.

## Technology stack

| Area | Technologies |
| --- | --- |
| Framework | Next.js 16 |
| UI library | React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Linting | ESLint 9, eslint-config-next |
| Backend integration | HTTP client calling the MarketPlace .NET API |
| Package manager | npm (lockfile included) |

## Architecture and project structure

The codebase separates UI routes from application use cases, domain contracts, and API integration.

```text
src/
├── app/                         # Next.js App Router routes and layouts
│   ├── login/
│   │   ├── page.tsx              # Login route
│   │   ├── LoginForm.tsx         # Login form UI
│   │   └── actions.ts            # Login server action
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                  # Marketplace landing page
├── application/
│   └── auth/
│       └── LoginUser.ts          # Login use case
├── di/
│   └── container.ts              # Dependency wiring
├── domain/
│   └── auth/
│       ├── AuthRepository.ts     # Authentication repository contract
│       ├── AuthSession.ts        # Authentication session model
│       └── User.ts               # User model
└── infrastructure/
    ├── dtos/                     # API data-transfer objects
    ├── http/                    # Shared HTTP client
    ├── mappers/                 # API-to-domain mapping
    └── repositories/            # HTTP repository implementations

public/                           # Static assets
.env.example                      # Example local API configuration
package.json                      # Scripts and dependencies
next.config.ts                    # Next.js configuration
tsconfig.json                     # TypeScript configuration
eslint.config.mjs                 # ESLint configuration
```

### Authentication request flow

```text
Login page / LoginForm
        |
        v
Next.js Server Action
        |
        v
LoginUser application use case
        |
        v
AuthRepository contract
        |
        v
AuthHttpRepository / HTTP client
        |
        v
MarketPlace .NET Web API
        |
        v
Authentication response mapping
```

This separation helps keep UI concerns, application behavior, domain contracts, and API communication maintainable as the project grows.

### Sessions and protected pages

The home page is public. After login, the access token is stored in an HTTP-only cookie and the navigation displays the user's name and a logout button. The `/account` page requires authentication and redirects visitors to login; after login they return to their account.

On each authenticated page request, the server sends the token to the API's protected user-profile endpoint. The token subject is used only to select the profile: the API validates the token before the frontend treats the user as authenticated. Future protected pages and server actions must perform their own server-side authorization checks rather than relying on hidden UI. The API must also enforce ownership and permissions for its protected resources.

Logging out asks the API to revoke the access token and, when available, the refresh token before clearing both HTTP-only cookies. If revocation fails, the user remains signed in and can retry. Expired or rejected tokens require a new login; automatic token refresh is not implemented. API connection and profile errors are surfaced rather than treated as a successful session.

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) compatible with your installed Next.js version.
- npm.
- The [MarketPlace .NET backend](https://github.com/menghour-huy/MarketPlace) running locally or at a reachable API URL if you want to test login.

### 1. Clone the repository

```bash
git clone https://github.com/menghour-huy/next-js-market-place.git
cd next-js-market-place
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure environment variables

Copy the example environment file:

**Windows PowerShell**
```powershell
Copy-Item .env.example .env.local
```

**macOS / Linux**
```bash
cp .env.example .env.local
```

Review `.env.local` and set the backend API values:

```dotenv
API_BASE_URL=https://localhost:7149/
API_LOGIN_PATH=/api/auth/login
API_REGISTER_PATH=/api/auth/register
API_LOGOUT_PATH=/api/auth/logout
```

These values match the checked-in example configuration. Update the base URL and authentication paths to match your backend environment. The local HTTPS API must be running and trusted by your development machine.

If Node.js does not use your trusted local HTTPS certificate, start the development server with system CA support (on a Node.js version that supports it):

```powershell
$env:NODE_OPTIONS="--use-system-ca"
npm run dev
```

> Do not commit `.env.local`, credentials, access tokens, or production secrets to source control.

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Build and run for production

Create an optimized production build:

```bash
npm run build
npm run start
```

The production server uses the environment configuration appropriate to your deployment.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run test:auth` | Test protected account access against a mock API (run `npm run build` first) |

## Related repository

This frontend is designed to work with the companion backend:

- **Backend API:** [menghour-huy/MarketPlace](https://github.com/menghour-huy/MarketPlace)

The API base URL and authentication endpoint are configured through environment variables so the frontend can target a local or deployed backend.

## Development notes

- Keep API URLs and environment-specific configuration outside source code.
- Add new routes under `src/app` using the App Router conventions.
- Keep use-case logic in `src/application`, business-facing contracts in `src/domain`, and external API integration in `src/infrastructure`.
- Run `npm run lint` and `npm run build` before opening a pull request.
- Before production release, review authentication/session handling, error states, accessibility, SEO metadata, and deployment configuration.

## Roadmap

Potential next steps for the marketplace frontend include:

- Registration and account lifecycle screens.
- Store-specific storefront routes and product detail pages.
- Product search, filtering, and category navigation.
- Shopping cart and checkout experience.
- Customer order history and order status.
- SEO metadata and structured product data.
- Automated tests and CI checks.

These items are roadmap ideas and should not be interpreted as implemented features.

## License

No license has currently been specified in this repository. Add a license file to clarify the terms under which others may use, modify, or redistribute this project.
