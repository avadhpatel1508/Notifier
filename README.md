# Notifier

Notifier sends email or console notifications immediately or on a schedule. Use the dashboard to track delivery, the archive to inspect past sends, and the Scheduled filter to cancel a notification before the worker claims it.

[Live app](https://notifier-black.vercel.app/) · [GitHub repository](https://github.com/avadhpatel1508/Notifier) · [MIT License](LICENSE)

## Features

- **Compose and preview** a message for one recipient or several recipients in the same request.
- **Schedule delivery** using the browser’s local time. In **Notifications → Scheduled**, expand a record to cancel it.
- **Track delivery** with status totals, recent activity, and a searchable archive with 25 records per page.
- **Stay signed in** across tabs with a seven-day HttpOnly cookie. Signing out revokes the active session in Redis.

## Architecture

```mermaid
flowchart LR
    UI["React + Vite"]
    Proxy["Same-origin API proxy"]
    API["Express API"]
    DB[("MongoDB")]
    Redis[("Redis")]
    Worker["Notification worker"]
    Delivery["SMTP or console"]

    UI --> Proxy --> API
    API --> DB
    API -->|Sessions| Redis
    DB -->|Due notifications| Worker
    Worker <-->|BullMQ jobs| Redis
    Worker --> Delivery
    Worker -->|Delivery status| DB
```

The API first writes notification records to MongoDB. The worker polls for due records and uses their IDs and attempt counts to enqueue BullMQ jobs. It claims each notification in MongoDB before calling the provider. If Redis disconnects, pending records remain in MongoDB and the worker can enqueue them when Redis reconnects. Scheduled times determine when a record becomes eligible for dispatch, while the worker and queue determine when it runs.

| Status | Meaning |
| --- | --- |
| `queued` | Waiting for the worker or for the next retry. |
| `scheduled` | Set to run at a future time and eligible for cancellation until claimed. |
| `processing` | Claimed by the worker. |
| `sent` | The provider accepted the message. For email, this records SMTP acceptance. |
| `failed` | The provider rejected the message permanently or temporary rejections exhausted the retry limit. |
| `delivery_unknown` | The worker could not confirm the outcome. The archive shows **Delivery uncertain** and the worker does not resend it automatically. |
| `cancelled` | The user cancelled the schedule before the worker claimed it. |

The worker retries explicit temporary SMTP rejections with exponential backoff, up to three attempts total.

## Quick start

### Prerequisites

- Node.js **22.12 or later** and npm
- MongoDB and Redis instances reachable from the backend
- An SMTP account for email delivery. The console channel works without SMTP credentials.

Clone the repository.

```sh
git clone https://github.com/avadhpatel1508/Notifier.git
cd Notifier
```

### Backend

Run these commands from the repository root.

```sh
cd Backend
npm ci
cp .env.example .env
```

Set the database and Redis connection settings and provide a strong, random `JWT_SECRET` in `Backend/.env`. Add the SMTP settings if you plan to send email. Start the API and worker together.

```sh
npm run dev
```

The API listens on `http://localhost:3000` by default. To run a separate worker, set `RUN_NOTIFICATION_WORKER=false` on the API and run `npm run worker` in another terminal from `Backend`. The standalone production command is `node src/workers/notificationWorker.js`.

### Frontend

Open a second terminal at the repository root.

```sh
cd Frontend
npm ci
cp .env.example .env
npm run dev
```

Open [localhost:5173](http://localhost:5173). The local frontend proxies `/api` to `http://localhost:3000/api` by default. Keep the same hostname in your browser URL and backend `FRONTEND_ORIGIN`. In PowerShell, use `Copy-Item .env.example .env` in place of `cp`.

## Environment variables

Use the [backend template](Backend/.env.example) and the [frontend template](Frontend/.env.example). Put real credentials in Git-ignored local env files or your host’s environment settings.

| Backend variable | Purpose |
| --- | --- |
| `PORT` | HTTP port. Defaults to `3000` for local development. |
| `FRONTEND_ORIGIN` | Exact frontend origin, including scheme and any port, with no path or trailing slash. |
| `RUN_NOTIFICATION_WORKER` | Set to `false` to run the worker as a separate process. |
| `MONGO_URL` | MongoDB connection string. |
| `JWT_SECRET` | Secret used to sign session tokens. |
| `COOKIE_SECURE` | Set to `true` for the deployed HTTPS backend. The local HTTP template uses `false`. |
| `REDIS_URL` | Redis connection URL. Use `rediss://` with a TLS-enabled endpoint. |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASS`, `REDIS_TLS` | Alternative connection settings when `REDIS_URL` is omitted. |
| `REDIS_REQUIRE_TLS` | Set to `true` to require TLS for non-local Redis connections. |
| `REDIS_CA_CERT` | Optional provider CA certificate for Redis TLS. A quoted PEM can use escaped `\n` line breaks. |
| `EMAIL_HOST`, `EMAIL_PORT` | SMTP host and port. The mail client uses implicit TLS on port `465`. |
| `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM` | SMTP credentials and the sender address for queued email. |

The frontend uses `VITE_API_BASE_URL` for the upstream API. Set it to the public backend URL, such as `https://your-backend.onrender.com/api`, and keep credentials in the backend environment.

### Database upgrade

For a database created before display names stopped being unique, run this command once from `Backend` with the target database’s `MONGO_URL`.

```sh
npm run migrate:user-names
```

The migration removes the legacy unique name index and preserves the unique email index.

## Deployment

| Setting | Render backend | Vercel frontend |
| --- | --- | --- |
| Service or preset | Node Web Service | Vite |
| Root directory | `Backend` | `Frontend` |
| Build command | `npm ci` | `npm run build` |
| Start command | `npm start` | Managed by Vercel |
| Output directory | Managed by Render | `dist` |

On Render, configure the backend environment variables, use the platform-provided `PORT`, and keep the worker running. Free web services can sleep when idle and block SMTP ports including `587`. Use an always-on service with SMTP access when scheduled email must run without traffic. [Render Web Services](https://render.com/docs/web-services) · [Render Free plan limits](https://render.com/docs/free)

On Vercel, set `VITE_API_BASE_URL` in the production environment. The [Vercel configuration](Frontend/vercel.json) sends `/api/*` to the [API proxy](Frontend/api/router.js) and serves the React entry point for browser routes such as `/login` and `/dashboard`. The browser stays on the frontend origin so it can send its session cookie on API requests. [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)

## API reference

Browser requests use the same-origin `/api` proxy and the session cookie. Clients calling the Express backend directly can use `Authorization: Bearer <token>` with the token returned by login.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Create an account with `name`, `emailId`, and `password`. |
| POST | `/api/auth/login` | Public | Sign in with `emailId` and `password`. |
| GET | `/api/auth/getMe` | Session required | Retrieve the current profile. |
| POST | `/api/auth/logout` | Session optional | Revoke the supplied session and expire the cookie. |
| GET | `/api/dashboard` | Session required | Return status totals and up to five recent records. |
| POST | `/api/notification/create` | Session required | Queue or schedule one notification. |
| POST | `/api/notification/bulk` | Session required | Queue or schedule one record per unique recipient. |
| GET | `/api/notification` | Session required | List the current user’s notifications. |
| GET | `/api/notification/:id` | Session required | Retrieve one of the current user’s notifications. |
| POST | `/api/notification/:id/cancel` | Session required | Cancel an unclaimed scheduled notification. |
| POST | `/api/notification/create/sync` | Session required | Send one email inline without scheduling. |

The archive accepts `page` (starting at 1), `status`, and `search`. The response includes `hasMore`. The dashboard accepts `activity=all`, `activity=active`, or `activity=finished`.

For single sends, pass `recipient`, `channel` (`email` or `console`), `title`, and `message`. For bulk sends, replace `recipient` with a `recipients` array. To schedule either form, add a future ISO 8601 timestamp with a timezone. Omit `scheduledFor` to queue delivery immediately.

This request body schedules a bulk send with `POST /api/notification/bulk`.

```json
{
  "recipients": ["team@example.com", "ops@example.com"],
  "channel": "email",
  "title": "Maintenance reminder",
  "message": "The maintenance window starts in one hour.",
  "scheduledFor": "2030-02-01T09:30:00+05:30"
}
```

## Project structure

| Location | Contents |
| --- | --- |
| [Backend/server.js](Backend/server.js) | API and worker startup |
| [Backend/src/router](Backend/src/router) and [Backend/src/controllers](Backend/src/controllers) | Express routes and request handlers |
| [Backend/src/services](Backend/src/services) | MongoDB outbox polling, queue submission, and Redis session management |
| [Backend/src/workers](Backend/src/workers) and [Backend/src/providers](Backend/src/providers) | Notification processing and delivery |
| [Backend/src/models](Backend/src/models) | MongoDB schemas and indexes |
| [Frontend/src](Frontend/src) | React pages, routing, and shared components |
| [Frontend/api](Frontend/api) | Vercel API proxy |

The frontend uses React 19, Vite 8, React Router, Axios, and Tailwind CSS 4. The backend uses Express 5, Mongoose, ioredis, BullMQ, and Nodemailer.

To add another delivery channel, implement its provider, register it in [ProviderFactory.js](Backend/src/providers/ProviderFactory.js), update the channel enum in [Notification.js](Backend/src/models/Notification.js), and expose it in Compose if browser users should be able to select it.

## Checks

Run these checks from `Frontend`.

```sh
npm run lint
npm run build
```

## License

Notifier is available under the [MIT License](LICENSE).
