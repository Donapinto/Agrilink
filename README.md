# AgriLink

AgriLink aggregates farmer demand for agricultural machinery and services (tractor land preparation, sowing, sprayer and drone spraying, harvesting, post-harvest transport) and connects it with machinery owners, Custom Hiring Centres and drone pilots in rural Pune district.

Built for the Milestone 2 brief (React / Next.js, Context API, Tailwind CSS, REST API integration, AI integration) and shaped around the farm mechanization case study.

live demo: https://agrilink-psi-beryl.vercel.app/

## The problem

Small and marginal farmers cannot afford their own machinery. Providers exist, but they are scattered across villages. Farmers spend days phoning operators, face unclear prices, and hit scheduling conflicts during Kharif and Rabi sowing. Providers sit idle in quiet weeks because they cannot see where demand is.

## What the app does

| Role | Can do |
| --- | --- |
| Farmer | Post a request (form, or describe it in English, Marathi or Hindi with AI intake), see ranked providers with reasons, request a booking, cancel or delete open requests |
| Provider | List equipment with services, rates, villages served and unavailable dates; edit or delete listings; confirm, decline, start and complete bookings |
| Coordinator | View the demand board (also visible to everyone) |
| Anyone | Demand board, rate reference, pilot impact dashboard |

### Key features

- **Demand board:** open requests grouped by village and service, with totals, earliest start date and a search box.
- **Matching:** providers are filtered by service, then ranked by village or taluka match, price, and completed jobs. Each result lists the reasons for its rank. Busy or unavailable providers are shown but cannot be booked.
- **Booking workflow:** requested, confirmed, in progress, completed, with declined and cancelled branches. Each transition is limited to the role allowed to make it.
- **Rate reference:** posted rates by service, unit and taluka (lowest, average, highest).
- **Impact dashboard:** counts from the database, plus clearly labelled estimates for value and calls avoided.
- **AI intake:** free text is converted into form fields. Gemini or OpenAI is used if a key is set, otherwise a built-in rule-based parser runs, so the app works offline. The farmer always reviews the result before posting.

## Tech stack

- Next.js 14 (App Router), React 18, functional components, props destructuring
- React Context API (`createContext`, `Provider`, `useContext`) for the signed-in user, shared service filter and data refresh
- `useState` and `useEffect` for forms and data loading
- Controlled forms with client-side validation, re-checked on the server
- Tailwind CSS with Flexbox and Grid, mobile-first
- REST API routes under `app/api`, called with `fetch`, with loading and error states
- JSON-file database (`data/db.json`) for the pilot

## Run it locally

Requirements: Node.js 18.18 or newer.

```bash
npm install
cp .env.example .env.local     # optional: add an AI key
npm run seed                   # optional: reset to sample data
npm run dev
```

Open http://localhost:3000 and choose a user from the menu at the top right. Try:

- **Farmer:** Ramesh Jadhav. Open "My requests" and click "Find providers" on the drone spraying request.
- **Provider:** Vitthal Shinde. Open "Bookings" to confirm the sowing booking.
- **Anyone:** demand board, rates and impact.

## Configuration

All secrets come from environment variables. Nothing sensitive is committed.

| Variable | Purpose |
| --- | --- |
| `AI_PROVIDER` | `gemini`, `openai`, or empty for rules only |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Gemini access (default model set in `.env.example`) |
| `OPENAI_API_KEY`, `OPENAI_MODEL` | OpenAI access |
| `AGRILINK_DB_PATH` | Where the JSON database lives (default `data/db.json`) |
| `AGRILINK_CALLS_PER_BOOKING` | Assumption used for "calls avoided" (default 4) |

Keep `.env.local` out of Git. It is already in `.gitignore`.

## Project structure

```
app/
  page.js                  landing page
  layout.js                root layout, wraps the app in AppProvider
  assistant/page.js        AI intake
  about/page.js            About page
  farmer/request/new/      post a request
  farmer/requests/         my requests, matches and bookings
  provider/equipment/      list and manage equipment
  provider/bookings/       confirm and progress bookings
  demand/ rates/ impact/   public dashboards
  api/                     REST routes (users, requests, equipment, bookings, assistant, demand, rates, impact)
components/                reusable UI (cards, buttons, badges, forms, navbar, role gate)
context/AppContext.js      Context provider, useApp hook, apiFetch and useApiData helpers
lib/                       business logic: matching, analytics, validation, AI parser, dates, constants
data/seed.json             sample users, equipment, requests and bookings
scripts/seed.js            resets the local database
```

## Deploying

1. Push the repository to GitHub (never commit `.env.local`).
2. Import the repo into Vercel and add the environment variables in the Vercel dashboard.
3. Vercel's project folder is read-only at runtime, so the JSON database cannot be written there. For a demo, set `AGRILINK_DB_PATH=/tmp/db.json`. Data then resets when the function restarts. For real use, replace `lib/db.js` with a hosted database such as Supabase or Postgres.

## Known limits

- **Identity is a pilot switcher, not login.** Anyone can pick any user. Add phone OTP or similar before real use.
- **Storage is a single JSON file.** It suits a local pilot, not concurrent multi-user traffic.
- **Rates, villages and calendars are sample data.** Replace them with figures gathered in the field, and label any remaining assumption.
- **Distance is approximated by village and taluka**, not by road distance or GPS.
- **Hourly estimates assume 4 working hours per day.**
- **Impact figures are partly estimates.** "Calls avoided" is a multiplier, so measure a real baseline during the pilot.

## Suggested pilot plan

1. Record a baseline: how many calls and days a farmer takes to secure a booking today.
2. Onboard a few farmers, providers and one coordinator in one taluka.
3. Run the pilot for a season and log requests, bookings and completion times.
4. Compare with the baseline and write the impact report.

## Screenshots

![Demand board](screenshots/screenshot-1.png)
![Rate reference](screenshots/screenshot-2.png)
![Impact dashboard](screenshots/screenshot-3.png)
![About page](screenshots/screenshot-4.png)
![AI intake](screenshots/screenshot-5.png)
![AI intake result](screenshots/screenshot-6.png)
![Post a service request](screenshots/screenshot-7.png)


