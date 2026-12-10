# Reaction Time Game

A browser-based reflex game. Wait for the play area to change color, then click
as quickly as possible. Each game has four trials; the site calculates your
average reaction time and includes account and leaderboard pages.

**Live app:** [reaction-arcade-game.onrender.com](https://reaction-arcade-game.onrender.com)

## Gameplay screenshot

![Reaction Time Arcade gameplay](Frontend/assets/reaction-arcade-gameplay.png)

## Features

- Four-trial reaction-time test with a randomized wait before each signal
- Sign-up and sign-in pages
- Case-insensitive unique usernames and unique email addresses
- Player profile with avatar, account details, personal best, and logout
- Save a score and view the leaderboard
- Responsive arcade-inspired interface

## Tech stack

- Frontend: HTML, CSS, and vanilla JavaScript
- Backend: Node.js, Express, and MongoDB via Mongoose

## Project structure

```text
Backend/
  src/
    app.js
    config/db.js
    controllers/
    models/
    routes/
Frontend/
  auth/       Sign-in and sign-up pages
  assets/     Game sounds and gameplay screenshot
  js/         Frontend scripts, including the shared API configuration
  pages/      Home, game, leaderboard, and profile pages
  favicon.svg
  style.css
```

## Run locally

### Backend

You need Node.js, npm, and a MongoDB instance.

1. In a terminal, go to the backend and install dependencies:

   ```sh
   cd Backend
   npm install
   ```

2. Copy `Backend/.env.example` to `Backend/.env` and replace the placeholder
   `JWT_SECRET` with a long, unique secret.

3. Start the development server:

   ```sh
   npm run dev
   ```

   `npm start` starts the server without the file watcher. The backend serves
   the frontend; open `http://localhost:3000` to play.

### Frontend

For split local development, serve `Frontend` with VS Code Live Server at
`http://127.0.0.1:5504` while the backend runs on port `3000`. The frontend
automatically uses that local API address only on this Live Server origin.

## Deploy on one domain

Deploy from the repository root so the `Frontend` directory is available next
to `Backend`. For a Node hosting service, use:

- Build command: `npm --prefix Backend install`
- Start command: `npm --prefix Backend start`

Set `MONGODB_URI` and a strong `JWT_SECRET` in the hosting service's environment.
Set `NODE_ENV=production` so authentication cookies are marked secure, and let
the hosting service provide `PORT`. Serve the app over HTTPS in production.
The backend serves the static frontend and redirects `/` to
`/pages/index.html`; frontend API calls use `/api` on the same origin.
The username index is case-insensitive; remove any existing duplicate usernames
that differ only by letter case before deploying this schema change.

## API endpoints

The backend currently defines these routes:

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/signup` | Create an account with `username`, `email`, and `password` |
| `POST` | `/api/auth/login` | Sign in with `email` and `password` |
| `POST` | `/api/auth/logout` | Clear the authentication cookie |
| `GET` | `/api/auth/me` | Get the signed-in user's profile |
| `GET` | `/api/user/get-scores` | Retrieve leaderboard scores |
| `PATCH` | `/api/user/update-score` | Save a reaction time as the user's personal best |

Profile and score endpoints require the authentication cookie.
