# 🔔 Notifier — Real-Time Asynchronous Notification Engine

<div align="center">

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Node.js](https://img.shields.io/badge/Node.js-v18%2B-green.svg)
![Express](https://img.shields.io/badge/Express-5.x-lightgrey.svg)
![React](https://img.shields.io/badge/React-19.x-blue.svg)
![Vite](https://img.shields.io/badge/Vite-8.x-646CFF.svg)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38B2AC.svg)
![Redis](https://img.shields.io/badge/Redis-BullMQ-DC382D.svg)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248.svg)

**An asynchronous notification service for email and console delivery.**

[Key Features](#-key-features) • [Architecture](#-system-architecture) • [Tech Stack](#-tech-stack) • [Quick Start](#-quick-start) • [API Reference](#-api-endpoints) • [Project Structure](#-project-structure)

</div>

---

## 📖 Overview

**Notifier** is a full-stack, distributed notification platform designed to decouple time-consuming notification delivery (such as SMTP email dispatch and console alerts) from the core API request-response cycle.

By leveraging **Redis** and **BullMQ**, notification payloads are queued instantly and executed concurrently by background worker processes with exponential backoff retries.

---

## ✨ Key Features

### 🚀 Backend & Queue Engine
- **Asynchronous Message Queue**: Offloads message dispatching using **BullMQ** and **Redis** for instantaneous API response times.
- **Provider Factory Architecture**: Extensible Open/Closed design pattern enabling seamless addition of new channels (`Email`, `Console`, and future `SMS`, `Slack`, `Push`).
- **Resilient Retry Mechanism**: Automatic exponential backoff retries with dead-letter and failure logging.
- **Bulk Notification Support**: Parse and queue multiple recipient messages in parallel.
- **JWT Authentication & Security**: Secure token-based authorization and route protection.
- **Real-Time Lifecycle Tracking**: Live notification state machine (`QUEUED` ➔ `PROCESSING` ➔ `SENT` / `FAILED`).

### 💎 Frontend & UI/UX
- **Live Preview Dispatcher**: Real-time notification preview card rendered as you compose messages and select delivery channels.
- **Searchable Archive**: Live search and filterable status tabs (`All`, `Sent`, `Queued`, `Processing`, `Failed`).

---

## 🏛️ System Architecture

```text
                               ┌────────────────────────────────────────┐
                               │   Frontend Client (React 19 + Vite)    │
                               │      Glassmorphic Dashboard & Form     │
                               └──────────────────┬─────────────────────┘
                                                  │
                                       REST API (JWT Auth)
                                                  │
                                                  ▼
                               ┌────────────────────────────────────────┐
                               │      Express Backend API Server        │
                               └──────────────────┬─────────────────────┘
                                                  │
                      ┌───────────────────────────┴───────────────────────────┐
                      ▼                                                       ▼
        ┌───────────────────────────┐                           ┌───────────────────────────┐
        │  MongoDB Database         │                           │   Redis In-Memory Queue   │
        │  (Status: QUEUED)         │                           │   (BullMQ Producer)       │
        └───────────────────────────┘                           └─────────────┬─────────────┘
                                                                              │
                                                                       Pulls Job Payload
                                                                              │
                                                                              ▼
                                                                ┌───────────────────────────┐
                                                                │ Background Worker Process │
                                                                │ (Status: PROCESSING)      │
                                                                └─────────────┬─────────────┘
                                                                              │
                                                                       ProviderFactory
                                                                              │
                                                       ┌──────────────────────┴──────────────────────┐
                                                       ▼                                             ▼
                                         ┌───────────────────────────┐                 ┌───────────────────────────┐
                                         │      Email Provider       │                 │     Console Provider      │
                                         │     (Nodemailer SMTP)     │                 │      (Standard Out)       │
                                         └─────────────┬─────────────┘                 └─────────────┬─────────────┘
                                                       │                                             │
                                                       └──────────────────────┬──────────────────────┘
                                                                              │
                                                                   Updates Job Outcome
                                                                              ▼
                                                                ┌───────────────────────────┐
                                                                │  MongoDB Status Update    │
                                                                │  (SENT or FAILED + Retry) │
                                                                └───────────────────────────┘
```

---

## 🔄 Notification Lifecycle State Machine

```text
               ┌──────────┐
               │  QUEUED  │ (Job saved to MongoDB & enqueued to BullMQ)
               └────┬─────┘
                    │ Worker picks up job
                    ▼
             ┌──────────────┐
             │  PROCESSING  │ (Provider attempting delivery)
             └──────┬───────┘
                    │
          ┌─────────┴─────────┐
          │ (Success)         │ (Error / Exception)
          ▼                   ▼
    ┌──────────┐        ┌──────────┐
    │   SENT   │        │  FAILED  │
    └──────────┘        └────┬─────┘
                             │
                      Attempts < Max ?
                      ┌──────┴──────┐
                      ▼             ▼
                 [Auto Retry]   [Dead Letter / Logged]
```

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 19, Vite
- **Styling**: Tailwind CSS v4, Vanilla CSS Design Tokens
- **Icons**: Lucide React
- **Routing & Feedback**: React Router v7, React Hot Toast
- **HTTP Client**: Axios

### Backend & Database
- **Runtime**: Node.js, Express.js (v5)
- **Database**: MongoDB with Mongoose ODM
- **Queue & Cache**: Redis, BullMQ, ioredis
- **Mail Delivery**: Nodemailer (SMTP)
- **Security & Validation**: JSON Web Token (JWT), bcryptjs, validator

---

## 📁 Project Structure

```text
Notifier/
├── Backend/
│   ├── src/
│   │   ├── config/             # DB, Redis, and Mail configurations
│   │   │   ├── db.js
│   │   │   ├── mail.js
│   │   │   └── redis.js
│   │   ├── controllers/        # Request handlers (Auth, Dashboard, Notifications)
│   │   │   ├── authController.js
│   │   │   ├── dashboardController.js
│   │   │   └── notificationController.js
│   │   ├── middleware/         # JWT authentication & route guards
│   │   │   └── userMiddleware.js
│   │   ├── models/             # Mongoose schemas (User, Notification)
│   │   │   ├── Notification.js
│   │   │   └── User.js
│   │   ├── providers/          # Notification Strategy / Factory Pattern
│   │   │   ├── ConsoleProvider.js
│   │   │   ├── EmailProvider.js
│   │   │   └── ProviderFactory.js
│   │   ├── queues/             # BullMQ queue instantiation
│   │   │   └── notificationQueue.js
│   │   ├── router/             # Express API routes
│   │   │   ├── dashboardRoute.js
│   │   │   ├── notificationRouter.js
│   │   │   └── userAuth.js
│   │   ├── services/           # Queue distribution services
│   │   │   └── notificationQueueService.js
│   │   ├── utils/              # Validation helpers
│   │   │   └── validate.js
│   │   ├── workers/            # BullMQ background consumer worker
│   │   │   └── notificationWorker.js
│   │   └── app.js              # Express app definition & middleware
│   ├── .env.example            # Environment variables template
│   ├── package.json
│   └── server.js               # API Server entrypoint
│
├── Frontend/
│   ├── src/
│   │   ├── api/                # Axios API service clients
│   │   │   ├── authApi.js
│   │   │   ├── axios.js
│   │   │   ├── dashboardApi.js
│   │   │   └── notificationApi.js
│   │   ├── components/         # Shared UI components
│   │   │   ├── Button.jsx
│   │   │   ├── DashboardLayout.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── NotificationList.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── context/            # Auth context provider
│   │   │   └── AuthContext.jsx
│   │   ├── pages/              # Application views
│   │   │   ├── CreateNotification.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Notifications.jsx
│   │   │   ├── Profile.jsx
│   │   │   └── Register.jsx
│   │   ├── App.jsx             # Router navigation & protected routes
│   │   ├── index.css           # Glassmorphic tokens & 3D keyframe styles
│   │   └── main.jsx            # React root mount & Toast config
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
├── LICENSE
└── README.md
```

---

## ⚡ Quick Start

### 1. Prerequisites
- **Node.js** (v18 or higher)
- **MongoDB** (Local or MongoDB Atlas)
- **Redis** (Local instance, Docker, or Redis Cloud)

### 2. Clone the Repository
```bash
git clone https://github.com/avadhpatel1508/Notifier.git
cd Notifier
```

---

### 3. Backend Setup

1. Navigate to the backend directory and install dependencies:
   ```bash
   cd Backend
   npm install
   ```

2. Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```

3. Configure `Backend/.env` with the backend settings and credentials. Keep the MongoDB, Redis, JWT, and SMTP credentials in this file or in your deployment's environment variables.
   ```env
   PORT=3000
   FRONTEND_ORIGIN=http://localhost:5173
   RUN_NOTIFICATION_WORKER=true
   MONGO_URL=mongodb://localhost:27017/Notifier
   JWT_SECRET=your_jwt_secret_key
   COOKIE_SECURE=false

   # Redis Configuration
   REDIS_URL=
   REDIS_HOST=localhost
   REDIS_PORT=6379
   REDIS_PASS=

   # Email (SMTP) Configuration
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   EMAIL_FROM="Notifier <your_email@gmail.com>"
   ```

4. Start the backend API and notification worker:
   ```bash
   npm run dev
   ```

   Both `npm run dev` and `npm start` start the worker automatically. To run it in a separate process, set `RUN_NOTIFICATION_WORKER=false` for the API and start the worker with `npm run worker` from `Backend`.

   For databases created before display names stopped being unique, run `npm run migrate:user-names` once from `Backend` using the target database environment. This removes the old unique index on display names while retaining the unique email index.

   For hosted Redis, use a TLS-enabled endpoint with a `rediss://` URL and set `REDIS_REQUIRE_TLS=true`. Set `REDIS_CA_CERT` if the provider supplies a custom CA.

---

### 4. Frontend Setup

1. Navigate to the frontend directory and install dependencies:
   ```bash
   cd Frontend
   npm install
   ```

2. Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` to the public API address. The default example is `http://localhost:3000/api`. Set `FRONTEND_ORIGIN` in `Backend/.env` to match the URL where the frontend runs. Vite and Vercel use the API URL as the upstream for same-origin `/api` requests. Set the HTTPS API URL in Vercel’s production environment and `COOKIE_SECURE=true` on the deployed backend. Sign-in uses the backend’s seven-day HttpOnly cookie.

   Git ignores the local env files. Commit the examples using placeholders. Vite includes `VITE_` values in the browser bundle, so keep credentials in the backend environment.

3. Start the Vite development server:
   ```bash
   npm run dev
   ```

4. Open your browser at `http://localhost:5173`.

---

## 📡 API Endpoints

### 🔐 Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user account |
| `POST` | `/api/auth/login` | Public | Authenticate user & return JWT token |
| `GET` | `/api/auth/me` | Protected | Fetch current authenticated user profile |
| `POST` | `/api/auth/logout` | Public | Clear the browser’s login cookie |

### 📨 Notifications (`/api/notification`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/notification/create` | Protected | Queue or schedule one notification |
| `POST` | `/api/notification/bulk` | Protected | Queue or schedule a notification for each recipient |
| `GET` | `/api/notification` | Protected | List up to 25 notifications per page with optional status and search filters |
| `GET` | `/api/notification/:id` | Protected | Retrieve a notification by ID |
| `POST` | `/api/notification/:id/cancel` | Protected | Cancel a scheduled notification before the worker starts dispatch |

The notification archive accepts `page`, `status`, and `search` query parameters. Its response includes `hasMore` for pagination.

In Compose, choose **Schedule for later** and pick a date and time. In the archive, open a record under **Scheduled** to cancel it. API clients can pass a future ISO 8601 string with a timezone in `scheduledFor` (for example, `2030-02-01T09:30:00+05:30`). Omit the field for immediate delivery.

The worker looks for pending notifications in MongoDB and enqueues them when due. It retries explicit temporary SMTP rejections. A delivery whose outcome could not be confirmed appears as **Delivery uncertain** in the archive.

### 📊 Dashboard & Metrics (`/api/dashboard`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard` | Protected | Retrieve queue statistics, volume counts, and recent logs |

---

## 🧩 Adding New Notification Channels

The service implements the **Provider Factory Pattern**. To add a new notification channel (e.g. `SMS` or `Slack`):

1. **Create the Provider Class** under `Backend/src/providers/SMSProvider.js`:
   ```javascript
   class SMSProvider {
     async send({ recipient, message }) {
       // Integration with Twilio / AWS SNS / etc.
       return { success: true };
     }
   }
   module.exports = SMSProvider;
   ```

2. **Register the Provider** in `Backend/src/providers/ProviderFactory.js`:
   ```javascript
   const SMSProvider = require("./SMSProvider");

   class ProviderFactory {
     static getProvider(channel) {
       switch (channel) {
         case "email": return new EmailProvider();
         case "console": return new ConsoleProvider();
         case "sms": return new SMSProvider();
         default: throw new Error(`Unsupported channel: ${channel}`);
       }
     }
   }
   ```

3. The BullMQ worker and queue handle execution without any changes to the core queue engine.

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.
