# Vaja 2 Express

Express and MongoDB coursework project for a small question-and-answer web app.

The application supports user registration and login, creating questions, adding answers, viewing active questions, and marking an accepted answer. It uses server-rendered Handlebars templates, Mongoose models, and session-based authentication.

## Features

- User registration and login with bcrypt password hashing
- Question list, detail view, and question creation
- Answer creation and accepted-answer flow
- "Hot questions" view based on views and recent answer activity
- MongoDB persistence with Mongoose models
- Handlebars templates and custom date/equality helpers

## Tech Stack

- Node.js
- Express
- MongoDB and Mongoose
- Handlebars (`hbs`)
- Express sessions
- bcrypt

## Project Structure

```text
bin/              HTTP server entry point
controllers/      Request handlers
models/           Mongoose models
public/           Static assets and CSS
routes/           Express route definitions
views/            Handlebars templates
app.js            Express app setup
```

## Getting Started

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env
```

Start MongoDB locally, then run the app:

```bash
npm start
```

The app runs on `http://localhost:3000` by default.

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | HTTP server port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/vaja2_express` | MongoDB connection string |
| `SESSION_SECRET` | `development-secret` | Secret used to sign session cookies |

## Notes

This project was built as a university coursework assignment and cleaned up for portfolio presentation.
