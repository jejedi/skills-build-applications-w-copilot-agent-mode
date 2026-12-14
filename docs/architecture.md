# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Keep route-specific components under `octofit-tracker/frontend/src/components` and use the shared `getJson` client for all `/api` requests. Components own loading, empty, error, and populated presentation states; they must not access Mongoose or backend services directly.
- Logic tier decision: Keep Express routes thin and delegate validation, database access, and response shaping to `octofitService.ts`. Routes translate service errors to HTTP responses, with deliberate 4xx responses for invalid input or missing records rather than exposing internal failures.
- Data tier decision: Define validation and relationships in Mongoose models, and keep seed logic idempotent. Seed representative users, teams, activities, and workouts without deleting unrelated records or duplicating the seeded fixtures.
- Activity tracking approach: Validate `userId`, `teamId`, `type`, and `minutes` before querying. Resolve both existing references, return a deliberate 4xx for malformed or missing references, and store `points` equal to valid minutes plus the current `occurredAt` timestamp.
- Team management approach: Require a non-empty team name, accept a mascot and optional member IDs, validate member IDs, and persist a default empty members array when omitted. List teams without changing their submitted name, mascot, or members.
- Leaderboard approach: Aggregate activity points by team ID, include every team with a zero total when it has no activities, sort by total points descending with a stable team-name tie-breaker, and assign a 1-based rank.
- Workout suggestions approach: Find the matching user by normalized email, use the most recent activity to infer an endurance or strength focus when possible, otherwise use the user's fitness goal. Select the first matching workout and include a reason tied to the recent activity or goal; return a deliberate 4xx for an unknown email.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Result: Passed (5 tests).
  - Failure meaning: A Mongoose model contract or the idempotent seed behavior is broken. Inspect model validation, fixture relationships, and seed updates before changing API or presentation code.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Result: Passed (4 tests).
  - Failure meaning: A route or service violates the API contract. Inspect request validation, reference lookup, response shapes, status codes, leaderboard aggregation, or workout matching.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Result: Passed (15 tests).
  - Failure meaning: A route component or shared API client no longer satisfies the presentation contract. Inspect fetch paths, loading/empty/error states, accessible output, and data rendering.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Result: Not run in this test pass.
  - Failure meaning: Backend TypeScript no longer type-checks. Inspect type errors in models, services, routes, configuration, or seed code before running behavioral tests again.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Result: Not run in this test pass.
  - Failure meaning: Frontend TypeScript or Vite production compilation is broken. Inspect component/API types and Vite build errors before running behavioral tests again.

## Test history

- **Data-tier contract** — `npm run test:data --prefix octofit-tracker/backend`
  - Result: Passed with 5 tests before the email validation change, then passed with 6 tests after adding the focused malformed-email test.
  - The temporary malformed-email test was removed because the GitHub Actions `contract-data` grader protects the contract test file.
- **GitHub Actions data grader** — `node .github/scripts/grade-step.mjs contract-data`
  - Result: Passed with 5 tests after restoring the protected contract test.
  - Failure meaning: The protected `octofit-tracker/backend/tests/data.contract.test.ts` file had been modified.
- **GitHub Actions static validation** — `node .github/scripts/grade-step.mjs step2-data`
  - Result: Passed.
- **Backend build** — `npm run build --prefix octofit-tracker/backend`
  - Result: Passed.
- **Activity API contract** — `npm run test:api --prefix octofit-tracker/backend -- --testNamePattern "creates and lists valid activities"`
  - Result: Passed.
  - Verified existing `userId`/`teamId` fixtures, deliberate 4xx responses, activity creation, points, date, and listing.
- **Team API contract** — `npm run test:api --prefix octofit-tracker/backend -- --testNamePattern "creates teams"`
  - Result: Passed.
- **Leaderboard API contract** — `npm run test:api --prefix octofit-tracker/backend -- --testNamePattern "orders leaderboard"`
  - Result: Passed.
- **Workout suggestion API contract** — `npm run test:api --prefix octofit-tracker/backend -- --testNamePattern "suggests workouts"`
  - Result: Passed.
- **Complete API contract** — `npm run test:api --prefix octofit-tracker/backend`
  - Result: Passed with 4 tests.
- **Security change** — Added Mongoose email-format validation to `User.email`.
  - Result: The focused malformed-email test passed locally, and the protected GitHub Actions contract was restored afterward.
