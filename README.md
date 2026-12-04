# Eventora

Eventora is a campus community platform for discovering student clubs, sharing community posts, publishing events and announcements, managing event RSVPs, and participating in community discussions.

## Repository structure

The project is split into two independently installable applications:

```text
Eventora/
├── backend/                 # Express REST API + Socket.IO
│   ├── server.js
│   ├── src/
│   │   ├── config/          # MongoDB and Socket.IO configuration
│   │   ├── controllers/     # Request handlers
│   │   ├── middleware/     # Authentication, validation, logging, errors
│   │   ├── models/          # Mongoose models
│   │   ├── routes/          # API routes
│   │   └── utils/           # Responses, constants, validators
│   ├── scripts/             # Utility scripts
│   └── package.json
└── frontend/                # React single-page application
    ├── public/
    ├── src/
    │   ├── components/
    │   ├── context/
    │   ├── hooks/
    │   ├── screens/
    │   ├── services/
    │   └── utils/
    └── package.json
```

## Technology

- **Frontend:** React 18, Create React App (`react-scripts`), Tailwind CSS, Axios, React Router, Lucide React.
- **Backend:** Node.js, Express 4, Mongoose 7, Socket.IO 4.
- **Database:** MongoDB Atlas (MongoDB connection string supplied through an environment variable).
- **Uploads:** Cloudinary using Multer and `multer-storage-cloudinary`.
- **Authentication:** JWT-based API authentication and Google OAuth integration.

## Current application capabilities

- Student, club-admin, and organizer account flows with role-based API authorization.
- Club discovery, joining/leaving communities, club profiles, and club administration.
- Community posts, image uploads, likes, comments, and post moderation/deletion.
- Club events, calendar views, event announcements, and RSVP management.
- Global event clash checks across clubs: events on the same date whose start times are within five hours are returned as conflicts. Event creation requires an explicit confirmation flag when conflicts exist.
- Home-screen Recent Announcements show up to three non-academic events dated today or later, ordered by nearest date and time. Past-dated events are retained in the database and omitted from this home feed.
- Community announcement lists are ordered newest date/time first.
- Community discussion threads and replies, with Socket.IO updates for thread presence and interactions.
- Socket.IO broadcasts for RSVP changes and deletion of posts, events, and clubs so connected clients can refresh derived notification data.

## Local development

Use a supported Node.js LTS release. Install frontend and backend dependencies separately.

### 1. Backend

```bash
cd backend
npm install
npm run dev
```

The API listens on `http://localhost:5000` by default. `GET /api/health` is the health-check endpoint.

Create `backend/.env` (do not commit it):

```dotenv
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/<database>?retryWrites=true&w=majority
JWT_SECRET=<long-random-secret>
FRONTEND_URL=http://localhost:3000
CLOUDINARY_CLOUD_NAME=<cloud-name>
CLOUDINARY_API_KEY=<api-key>
CLOUDINARY_API_SECRET=<api-secret>
GOOGLE_CLIENT_ID=<google-oauth-client-id>
GOOGLE_CLIENT_SECRET=<google-oauth-client-secret>
```

`MONGODB_URI` must be the exact current connection string copied from MongoDB Atlas. URL-encode reserved characters in the database password. Add the backend host's outbound access as required by the Atlas Network Access configuration.

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm start
```

Create `frontend/.env` (do not commit it):

```dotenv
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_GOOGLE_CLIENT_ID=<google-oauth-client-id>
REACT_APP_SERVER_URL=http://localhost:5000
```

For a deployed frontend, set `REACT_APP_API_URL` to the deployed backend API base URL ending in `/api`, and set the Google client ID to the configured OAuth client. Create React App embeds `REACT_APP_*` values at build time, so rebuild/redeploy the frontend after changing them.

## Main API route groups

All API routes are mounted under `/api`.

| Route | Purpose |
|---|---|
| `/auth` | Registration, login, current user, profile, Google authentication |
| `/clubs` | Club listing, creation, editing, deletion, join/leave |
| `/posts` | Community posts, likes, comments, deletion |
| `/events` | Event listing, creation, editing, deletion, RSVP, clash lookup |
| `/clubs/:clubId/members` | Club member management |
| `/clubs/:clubId/media` | Club media management |
| `/clubs/:clubId/threads` | Community threads and replies |
| `/threads` | Thread actions such as likes, reports, and deletion |

## Real-time events

The backend Socket.IO server is attached to the same HTTP server as Express. The frontend uses the backend origin derived from `REACT_APP_API_URL` (or `http://localhost:5000` locally).

Relevant server-to-client events include:

- `rsvp-updated`
- `post-deleted`
- `event-deleted`
- `club-deleted`
- Community thread/presence events defined in `backend/src/config/socket.js`

Deletion broadcasts are used by connected clients to refetch the source collections from which notification entries are derived. Notifications in this version are derived in frontend state from posts/events in joined clubs; there is no separate persisted Notification collection.

## Deployment notes

- Deploy the backend and frontend as separate services/builds.
- Set backend environment variables in the hosting provider; never upload `.env` files.
- Set `FRONTEND_URL` to the deployed frontend origin and configure the frontend API URL to the deployed backend `/api` endpoint.
- Ensure MongoDB Atlas Network Access allows the backend hosting provider to connect.
- Ensure Cloudinary credentials are configured on the backend service.
- The backend health endpoint is `/api/health`.
- Do not commit local DNS overrides or machine-specific networking workarounds. The application should use the hosting environment's normal DNS resolver.

## Important maintenance and safety notes

- `backend/src/utils/seedData.js` contains destructive seed logic that deletes existing clubs, users, posts, events, members, and media before inserting demo data. **Do not run it against production or any database containing real data.**
- Keep `.env`, API secrets, JWT secrets, OAuth secrets, logs, uploaded test files, and build artifacts out of source control unless intentionally required.
- `backend/src/config/redis.js` is present as a Redis client module, but it is not imported by the current server startup path and `redis` is not declared as a backend dependency in the supplied `package.json`. Redis should therefore be treated as unused/legacy configuration until deliberately wired in and tested.
- The frontend production build could not be executed during this audit because the environment had no cached npm package for an offline install. Run `npm ci` and `npm run build` locally or in CI before deployment.

## Useful commands

```bash
# Backend
cd backend
npm install
npm run dev
npm start

# Frontend (separate terminal)
cd frontend
npm install
npm start
npm run build
```
