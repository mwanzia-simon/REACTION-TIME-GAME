# Reaction Time Game

A browser-based reflex game. Wait for the play area to change color, then click
as quickly as possible. Each game has four trials; the site calculates your
average reaction time and includes account and leaderboard pages.

## Features

- Four-trial reaction-time test with a randomized wait before each signal
- Sign-up and sign-in pages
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
  assets/     Game sound effects
  js/         Frontend game, auth, profile, and leaderboard scripts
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

2. Create `Backend/.env` with your MongoDB connection string:

   ```dotenv
   MONGODB_URI=mongodb://127.0.0.1:27017/reaction-time-game
   PORT=3000
   JWT_SECRET=replace-with-a-long-random-secret
   ```

3. Start the development server:

   ```sh
   npm run dev
   ```

   `npm start` starts the server without the file watcher.

### Frontend

Serve the `Frontend` directory with a local static web server (for example,
the VS Code Live Server extension), then open `pages/index.html`. The frontend
does not currently define its own development-server script.

The API base URLs are currently hard-coded in `Frontend/js/main.js` and
`Frontend/js/leaderboard.js`. Configure them to point to your backend when
running locally or deploying. The Express app uses standard HTTP unless it is
put behind an HTTPS server or proxy.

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
