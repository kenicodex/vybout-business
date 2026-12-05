# Vybout Business

The business dashboard for Vybout. Businesses manage their places, events, creator jobs and promotions, and see how people find them.

Built with Next.js 16 (App Router), React 19, Tailwind CSS 4, react-hook-form + yup, TanStack Table and Recharts.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

### Environment

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the Vybout backend, for example `http://localhost:3000/api/v1`. When unset, the dashboard runs on fixtures from `lib/mock/business.ts`. |

Mock mode is read-only in practice: create and update actions echo the input and are not saved.

## Pages

| Route | Purpose |
|---|---|
| `/` | Business insights: profile views, post reach, event views, promotions, creator jobs |
| `/listings` | Your places and their review status |
| `/listings/new` | Add a place (submitted for review) |
| `/listings/[id]` | Place analytics, details, and start a promotion |
| `/events`, `/events/create`, `/events/[id]` | Events at your places |
| `/jobs`, `/jobs/create`, `/jobs/[id]` | Creator job board: post jobs, review applications, accept, complete |
| `/promotions` | Promotion history and spend |
| `/posts` | Visit posts and creator content tagged to your places |
| `/payments` | Promotion charges, creator commissions, ticket fees |
| `/settings` | Business profile |

Auth pages (`/login`, `/register`, `/forgot-password`, `/reset-password`) are still UI-only. Sign-in is not connected yet.

## API contract

All endpoints are under `/business` and require a business account token. Responses are wrapped by the backend as `{ success, message, data }`.

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/business/summary` | | `DashboardSummary` |
| GET / PATCH | `/business/profile` | profile fields | `BusinessProfile` |
| GET | `/business/places` | | `Listing[]` |
| POST | `/business/places` | listing fields | `Listing` (status `pending`) |
| GET | `/business/places/:id` | | `Listing` |
| GET | `/business/places/:id/analytics` | | `ListingAnalytics` |
| POST | `/business/places/:id/promotions` | `{ days }` | `Promotion` |
| GET | `/business/events` | | `BusinessEvent[]` |
| POST | `/business/events` | event fields | `BusinessEvent` |
| GET | `/business/events/:id` | | `BusinessEvent` |
| GET | `/business/jobs` | | `Job[]` |
| POST | `/business/jobs` | job fields | `Job` |
| GET | `/business/jobs/:id` | | `Job` |
| GET | `/business/jobs/:id/applications` | | `JobApplication[]` |
| POST | `/business/jobs/:id/applications/:applicationId/accept` | | `Job` |
| POST | `/business/jobs/:id/complete` | | `Job` |
| GET | `/business/promotions` | | `Promotion[]` |
| GET | `/business/posts` | | `BusinessPost[]` |
| GET | `/business/payments` | | `Payment[]` |

Types are defined in `types/business.ts`. Client functions are in `services/businessService.ts`.

## Business rules shown in the UI

- New places are reviewed before they appear on Vybout. Rejected places show the reason.
- Only approved places can host events, creator jobs, or promotions.
- Promotions cost ₦15,000 per day, for 1 to 30 days. Promoted places appear first in Nearby and Trending.
- Vybout keeps a 10% commission on creator jobs. The creator receives the rest.

## Scripts

```bash
npm run dev     # development server
npm run build   # production build
npm run start   # serve the production build
npm run lint    # ESLint
```
