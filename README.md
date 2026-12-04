# Healthdict

React + TypeScript + Vite website for Nourish by Hannah (nutrition plans, appointments, contact and resources).

## Getting started

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check and build to dist/
npm run lint     # run oxlint
npm run deploy   # build and publish dist/ with gh-pages
```

## Project structure

```
public/                       Static files served as-is (favicon)
src/
├── main.tsx                  App entry point (router + mount)
├── App.tsx                   Route definitions
├── index.css                 Global styles and fonts
├── components/               Shared UI used across pages
│   ├── Navbar.tsx
│   ├── Logo.tsx
│   └── Calendar.tsx
├── pages/                    One folder per route; each owns its styles
│   ├── home/                 "/"  (and unknown routes)
│   ├── appointments/         "/book-appointment"
│   ├── contact/              "/contact"
│   └── resources/            "/resources"
│       └── sections/         Pricing, Terms, Privacy Policy, Disclaimer
├── services/
│   └── api.ts                Backend API client
└── assets/                   Images and SVGs imported by components
```

### Conventions

- **Components** that are reused go in `components/`. Anything specific to one page stays in that page's folder.
- **Styles** sit next to the component that uses them (`HomePage.tsx` + `HomePage.css`).
- **Routes** are declared only in `App.tsx`.
- **API calls** go through `services/api.ts`, not directly from components.
