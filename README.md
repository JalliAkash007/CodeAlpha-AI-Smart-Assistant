# AI Smart Assistant Chatbot

A modern, full-stack, responsive AI-powered assistant designed for multi-turn chat interactions, historical logging, and analytics visualizations. The project is constructed using a robust Node.js backend (Express.js, Mongoose), a fast React client (Vite, Tailwind CSS v4, Lucide icons), and integrates the official Google Gemini 2.5 API.

This project is structured for easy setup, secure operation, and simple deployment, making it perfect for internships and developer portfolios.

---

## Features

### 1. Secure Authentication
* **Registration & Login**: Hashed passwords using `bcrypt` pre-save hooks on Mongoose schemas.
* **JWT Access**: Secured REST API routing via token authorization headers (`Bearer <token>`).
* **Profile Management**: Inline profile updates (username, email changes) and secure password rotations.
* **Danger Zone Operations**: Flush database histories securely.

### 2. Multi-turn AI Conversations
* **Context Preservation**: Converts DB schemas into correct Gemini thread patterns to maintain active discussions.
* **Markdown & Tables rendering**: Seamless formatting of lists, blockquotes, and HTML-style tables using GFM.
* **Code Highlight & Copying**: Embedded Prism code card syntax coloring with selective clipboard copy buttons.
* **Typing Indicator**: Sleek shimmer-skeleton pulses indicating real-time response generation.
* **Regeneration Triggers**: Resubmits the previous user prompt to retrieve alternative AI responses.

### 3. Dynamic Sidebar & Searching
* **Context Switcher**: Create, select, rename, or delete conversation logs.
* **Instant Title Search**: Filter historical conversations in real-time.
* **Responsive Layouts**: Desktop sidebar collapses on mobile view into an overlay slide-out drawer.
* **Light/Dark Mode**: Context-controlled CSS selectors persisted in browser storage.

### 4. Interactive Dashboard
* **Usage Stats**: Total chats created, messages submitted, and AI replies received.
* **Weekly Activity Tracker**: Custom-drawn, animated, lightweight SVG trend chart illustrating usage logs.
* **Click-to-Resume Logs**: Shortcuts highlighting recent threads.

---

## Tech Stack

* **Frontend**: React.js (Vite compiler), Tailwind CSS v4, Lucide Icons, React Markdown.
* **Backend**: Node.js, Express.js.
* **AI Engine**: Google Gemini API (`@google/generative-ai`).
* **Database**: MongoDB (Atlas cloud or local Docker instance) via Mongoose ODM.
* **Security Middleware**: Helmet, CORS, and Express Rate Limit.

---

## Project Structure

```
AI-Smart-Assistant/
├── client/                 # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/     # Reusable UI widgets (Sidebar, ChatArea, StatsCard, Toast)
│   │   ├── hooks/          # Context hooks (AuthContext, ThemeContext)
│   │   ├── pages/          # Pages (Dashboard, Settings, Login, Register)
│   │   ├── services/       # Network layers (api.js fetch client)
│   │   ├── App.jsx         # App routes & Layout binders
│   │   └── main.jsx        # DOM rendering entry point
│   ├── package.json
│   └── vite.config.js      # Vite and Tailwind v4 compilation configuration
│
├── server/                 # Node.js + Express Backend
│   ├── config/             # DB configurations (db.js connection)
│   ├── controllers/        # Route logic (authController, chatController)
│   ├── middleware/         # Security & verify layers (authMiddleware, rateLimiter)
│   ├── models/             # Mongoose Schemas (User, Chat, Message)
│   ├── routes/             # REST endpoints (authRoutes, chatRoutes)
│   ├── utils/              # Third-party utilities (gemini API integration)
│   ├── server.js           # Server runner configuration
│   └── package.json
│
├── .env.example            # Environment variables template
└── README.md               # Documentation guide
```

---

## Quick Start Guide

### Prerequisite Environment
Make sure you have [Node.js (v18+)](https://nodejs.org/) installed.

### 1. Database Setup
Ensure MongoDB is running locally (default: `mongodb://localhost:27017`) or prepare a connection URI for MongoDB Atlas.

### 2. Configure Environment Variables
Copy `.env.example` in the root and name it `.env`:
```bash
cp .env.example .env
```
Fill in the variables inside `.env`:
* Add your **Google Gemini API Key** (`GEMINI_API_KEY`) from [Google AI Studio](https://aistudio.google.com/).
* Set a unique string for your **JWT Secret** (`JWT_SECRET`).

### 3. Install & Start Backend
Open a terminal in the root of the project:
```bash
cd server
npm install
npm run dev
```
The server will boot on `http://localhost:5000`.

### 4. Install & Start Frontend Client
Open a second terminal window:
```bash
cd client
npm install
npm run dev
```
The Vite development server will boot on `http://localhost:5173`. Open your browser and navigate to this URL to access the application.

---

## API Documentation

All API queries route via the prefix `/api`. Headers must include `Authorization: Bearer <JWT_TOKEN>` for protected routes.

### Authentication Endpoints
| Endpoint | Method | Access | Description |
| :--- | :--- | :--- | :--- |
| `/auth/register` | `POST` | Public | Register a new user account. Hashes passwords. |
| `/auth/login` | `POST` | Public | Authenticates credentials and returns user metadata + JWT token. |
| `/auth/profile` | `GET` | Private | Retrieve logged-in user profile details. |
| `/auth/profile` | `PUT` | Private | Update username or email address records. |
| `/auth/change-password` | `PUT` | Private | Change the user password. Validates current password. |

### Chat Endpoints
| Endpoint | Method | Access | Description |
| :--- | :--- | :--- | :--- |
| `/chat` | `POST` | Private | Send user prompt and get AI reply. Creates chat if `chatId` is null. |
| `/chat/history` | `GET` | Private | Fetch metadata of all conversations (titles and dates). |
| `/chat/history` | `DELETE` | Private | Purge all conversation records for the authenticated user. |
| `/chat/dashboard` | `GET` | Private | Retrieve stats (counts, trends array, recent chat logs). |
| `/chat/:id` | `GET` | Private | Fetch full list of message logs inside a specific conversation. |
| `/chat/:id` | `PUT` | Private | Rename a conversation's title. |
| `/chat/:id` | `DELETE` | Private | Delete a conversation and its messages. |

---

## Security Implementations
1. **HTTP Headers (Helmet)**: Restricts MIME-sniffing, sets referrers, and configures security headers.
2. **CORS policies**: Configured strictly to bind access to allowed domains (configured in `CLIENT_URL`).
3. **Password Salting**: `bcryptjs` hashes passwords during User document pre-save operations.
4. **JWT Verification**: Token expirations set to 30 days. Handles auto-logout on token expiration (401 response).
5. **Rate Limiter (Express Rate Limit)**:
   * Max 30 auth requests per 15 minutes.
   * Max 30 chat messages per minute.
   * General API limit of 100 requests per 15 minutes.

---

## Deployment Guide

### Backend on Render.com
1. Create a Web Service linked to your Repository.
2. Set Environment variables (`MONGODB_URI`, `GEMINI_API_KEY`, `JWT_SECRET`, `NODE_ENV=production`).
3. Set Build Command: `cd server && npm install`
4. Set Start Command: `cd server && npm start`

### Frontend on Vercel or Netlify
1. Select the `client` folder.
2. For Netlify, create a `_redirects` file in `public/` directory containing `/* /index.html 200` to support React Router path redirects.
3. Configure the backend proxy in production by supplying environment URL dynamically to `api.js` client if required.
