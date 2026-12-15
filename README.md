# truVOX — OC Station Workspace (React)

React + Vite version of the Officer in Charge (OC) pages.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

Sign in with **"Sign in as Officer in Charge"**. The "Citizen" button shows route protection (blocked from /oc/*).

## Use your own CSS

`src/styles/style.css` and `responsive.css` are only starter files. Replace them with your original
`css/style.css` and `css/responsive.css`, then copy the classes under the "NEW classes" comment
at the bottom of the starter `style.css` into your file.

## Structure

```
src/
  App.jsx                  routes (/oc/*, /login)
  main.jsx                 entry, providers
  context/AuthContext.jsx  demo login + role
  services/api.js          MOCK API  <- replace with real fetch() calls later
  data/mockData.js         seed data
  utils/                   constants, format, sla
  hooks/useFetch.js        loading / error / reload
  components/              Layout, Modal, DataTable, StatusBadge, ProtectedRoute
  pages/Login.jsx, Errors.jsx
  pages/oc/                Dashboard, Complaints, ComplaintReview, ComingSoon
```

## Done (30%)

- Layout (topbar + sidebar), router, OC route protection
- Shared: Modal, DataTable (loading/empty/error/pagination), StatusBadge
- Pages: Dashboard (with "Needs your action"), Complaints list, Complaint Review
  (under review / accept / reject / request info / GD entry / create case / notes / timeline)

## Next

Week 2: Cases, Assignments · Week 3: Case Detail (7 tabs) · Week 4: Escalations, Reports, backend integration.
To add a page: create it in `src/pages/oc/`, then replace its `<ComingSoon />` route in `App.jsx`.

Demo data is saved in localStorage. To reset: clear site data, or call `resetDemoData()` from `services/api.js`.
