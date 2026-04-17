# NexusAI — Full-Stack AI Chat Application

A ChatGPT-style AI chat application with authentication, session management, and real AI responses via OpenRouter's free models.

---

## Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS, React Router |
| Backend    | Node.js, Express                        |
| Database   | SQLite (via sql.js — pure JavaScript, no native build needed) |
| Auth       | JWT + bcrypt                            |
| AI         | OpenRouter API (Mistral 7B free tier)   |

---

## Features

- **Auth** — Signup / Login with hashed passwords + JWT
- **Chat sessions** — Create, rename, delete chat threads (stored in SQLite)
- **AI responses** — Powered by Mistral 7B via OpenRouter (free tier)
- **Auto-rename** — Session title auto-set from first message
- **Profile management** — View and edit display name
- **Responsive** — Collapsible sidebar, mobile-friendly layout
- **Copy messages** — One-click copy for any message
- **Full message history** — Conversation context sent to AI on each turn

---

## Folder Structure

```
chatapp/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── sessionController.js
│   │   └── messageController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   └── database.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── sessions.js
│   │   └── messages.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── ChatWindow.jsx
│   │   │   ├── MessageInput.jsx
│   │   │   ├── ProfileModal.jsx
│   │   │   └── DeleteConfirmModal.jsx
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── SignupPage.jsx
│   │   │   └── ChatPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
└── README.md
```

---

## Quick Start

### Step 1 — Get a free OpenRouter API key

1. Go to [https://openrouter.ai](https://openrouter.ai) and create a free account
2. Navigate to **Keys** → **Create key**
3. Copy your API key (starts with `sk-or-...`)
4. The free model used is `mistralai/mistral-7b-instruct:free` — no credits needed

### Step 2 — Set up the backend

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
JWT_SECRET=replace_this_with_a_long_random_string
OPENROUTER_API_KEY=sk-or-your-key-here
FRONTEND_URL=http://localhost:5173
```

Install and start:
```bash
npm install
npm run dev        # development (nodemon)
# OR
npm start          # production
```

Backend will start at **http://localhost:5000**

### Step 3 — Set up the frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend will start at **http://localhost:5173**

---

## Environment Variables

### Backend `.env`

| Variable             | Required | Description                             |
|----------------------|----------|-----------------------------------------|
| `PORT`               | No       | Server port (default: 5000)             |
| `JWT_SECRET`         | Yes      | Secret key for signing JWT tokens       |
| `OPENROUTER_API_KEY` | Yes      | Your OpenRouter API key                 |
| `FRONTEND_URL`       | No       | CORS origin (default: localhost:5173)   |

---

## API Reference

### Auth

| Method | Endpoint            | Body                        | Auth |
|--------|---------------------|-----------------------------|------|
| POST   | `/api/auth/signup`  | `{name, email, password}`   | No   |
| POST   | `/api/auth/login`   | `{email, password}`         | No   |
| GET    | `/api/auth/profile` | —                           | Yes  |
| PATCH  | `/api/auth/profile` | `{name}`                    | Yes  |

### Sessions

| Method | Endpoint             | Body       | Auth |
|--------|----------------------|------------|------|
| GET    | `/api/sessions`      | —          | Yes  |
| POST   | `/api/sessions`      | `{title?}` | Yes  |
| DELETE | `/api/sessions/:id`  | —          | Yes  |
| PATCH  | `/api/sessions/:id`  | `{title}`  | Yes  |

### Messages

| Method | Endpoint                    | Body                   | Auth |
|--------|-----------------------------|------------------------|------|
| GET    | `/api/messages/:sessionId`  | —                      | Yes  |
| POST   | `/api/messages`             | `{sessionId, content}` | Yes  |

---

## Database Schema

```sql
-- Users
CREATE TABLE users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT NOT NULL,
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at    DATETIME DEFAULT (datetime('now'))
);

-- Chat sessions
CREATE TABLE sessions (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title      TEXT DEFAULT 'New Chat',
  created_at DATETIME DEFAULT (datetime('now'))
);

-- Messages
CREATE TABLE messages (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  role       TEXT NOT NULL,   -- 'user' or 'assistant'
  content    TEXT NOT NULL,
  timestamp  DATETIME DEFAULT (datetime('now'))
);
```

---

## Changing the AI Model

In `backend/controllers/messageController.js`, change:
```js
const AI_MODEL = 'mistralai/mistral-7b-instruct:free';
```

Other free models available on OpenRouter:
- `meta-llama/llama-3.2-3b-instruct:free`
- `google/gemma-2-9b-it:free`
- `microsoft/phi-3-mini-128k-instruct:free`
- `qwen/qwen-2-7b-instruct:free`

Full list at: [https://openrouter.ai/models?q=free](https://openrouter.ai/models?q=free)

---

## Production Deployment Notes

1. Set a strong `JWT_SECRET` (32+ random characters)
2. Set `FRONTEND_URL` to your deployed frontend domain
3. The SQLite file `chatapp.db` is created automatically in the backend directory
4. For production, consider adding rate limiting (`express-rate-limit`)
5. Build the frontend: `npm run build` → serve the `dist/` folder via Nginx or a static host
