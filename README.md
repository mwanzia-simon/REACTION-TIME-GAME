<<<<<<< HEAD
# Reaction Time Game

A full-stack web game that measures how quickly a player reacts to a visual prompt. It combines a React frontend with a backend service and a persistent leaderboard.

## Features

- Randomized wait time before the start prompt appears
- Millisecond reaction-time measurement
- Early-click detection
- Personal and global leaderboard scores
- Responsive interface for desktop and mobile devices

## Tech Stack

- Frontend: React
- Backend: Node.js and Express
- Database: MongoDB, PostgreSQL, or another configured database
- Styling: CSS or a frontend UI framework

## Getting Started

### Prerequisites

- Node.js 18 or later
- npm or yarn
- A running database instance

### Installation

```bash
npm install
```

Create a `.env` file in the project root and add the required environment variables:

```env
PORT=3001
DATABASE_URL=your_database_connection_string
```

### Running the Game

Start the backend:

```bash
npm run server
```

Start the frontend:

```bash
npm run client
```

Open the URL shown by the frontend development server, usually `http://localhost:3000`.

## How to Play

1. Start a new round.
2. Wait until the game screen changes to the reaction prompt.
3. Click or tap as quickly as possible.
4. Review your reaction time and submit your score if prompted.

Do not click before the prompt appears. An early click ends the round and requires starting again.

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/scores` | Retrieve leaderboard scores |
| `POST` | `/api/scores` | Submit a new score |

Example request:

```bash
curl -X POST http://localhost:3001/api/scores \
  -H "Content-Type: application/json" \
  -d '{"playerName":"Player","reactionTime":245}'
```

The exact routes and environment variables may vary depending on the implementation.

## Project Structure

```text
client/     React frontend
server/     Express backend and API
README.md   Project documentation
```

## Scripts

```bash
npm run client   # Start the frontend
npm run server   # Start the backend
npm run dev      # Start development services
npm run build    # Create a production build
```

## Environment Variables

| Variable | Description |
| --- | --- |
| `PORT` | Port used by the backend server |
| `DATABASE_URL` | Database connection string |
| `CLIENT_URL` | Allowed frontend origin for CORS |

## Production Deployment

1. Build the frontend.
2. Configure production environment variables.
3. Connect the backend to a hosted database.
4. Deploy the frontend and backend using the same origin or configure CORS.
5. Use HTTPS to secure API requests.

## Contributing

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Run tests and verify the game locally.
5. Submit a pull request.

## License

Add the license details here.
=======
# Reaction time game
A full stack reaction time game
[Click here for live demo](https://reaction-time-game-j0c4.onrender.com/)
>>>>>>> e0d98a223766577038b4722d5f9230b5c9f98f2c
