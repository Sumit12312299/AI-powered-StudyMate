# 🎓 AI-Powered StudyMate (MERN Stack)

AI-Powered StudyMate is a state-of-the-art educational utility designed to supercharge student learning. By extracting content from study documents (PDFs, DOCX files, and TXT notes), StudyMate generates instant summaries, builds customized practice tests, provides contextual document Q&A chats, features voice command integrations, and logs weekly goal timetables.

---

## 🚀 Key Features

*   **User Auth Portal**: Account registration, password hashing (bcrypt), and secure session tokens (JWT) with dark/light mode toggles.
*   **AI Notes Summarizer**: Automatic text parsers (pdf-parse & mammoth) coupled with Gemini 1.5 Flash to draft concise overviews, detailed notes lists, and keyword tags.
*   **AI Quiz Generator**: Generates custom practice sets of MCQs, True/False, and Subjective short answers with score logs and explanation cards.
*   **Chat with PDF**: Scrollable contextual conversation threads allowing students to chat with document text alongside Web Speech API audio readers.
*   **Voice Assistant Console**: A hands-free interactive voice hub supporting speech-to-text input and audio output for English and Hindi text queries.
*   **Study Planner & Tracker**: Target study hours setups, weekly goal trackers, progress bars, and check-in panels for task achievements.
*   **Analytics Dashboard**: Visual representations of logged study periods (Bar charts) and completed milestones ratio (Pie charts).
*   **Admin Control Board**: Access panels to audit user registries, delete accounts, track uploads system-wide, and review general usage counts.

---

## 📁 Directory Structure

```text
AI-powered-StudyMate/
├── backend/
│   ├── config/             # MongoDB database connection configurations
│   ├── controllers/        # Express handlers (auth, notes, summaries, quizzes, plans, analytics, admin)
│   ├── middleware/         # Security guards (protect, admin), error controllers, Multer uploads
│   ├── models/             # Mongoose database collection models
│   ├── routes/             # API Router definitions
│   ├── uploads/            # Temporary disk storage for uploaded PDF/docx files
│   ├── utils/              # Document text parsers and Google Gemini SDK calls
│   ├── .env.example        # Environment variable template
│   ├── package.json        # Node dependency manifest
│   └── server.js           # Server entrance script
└── frontend/
    ├── public/             # Static page assets
    ├── src/
    │   ├── components/     # UI elements (Sidebar, Header, Loader, RouteGuards, CustomToast)
    │   ├── context/        # Global states (AuthContext, ThemeContext)
    │   ├── pages/          # Full-panel page containers (Dashboard, Notes, Quiz, Chat, Voice, Planner, Admin)
    │   ├── services/       # Axios API route configs mapping
    │   ├── App.jsx         # App router layout
    │   ├── index.css       # Tailwind utility classes and scrollbars
    │   └── main.jsx        # App bootstrapper
    ├── package.json        # Frontend dependency manifest
    ├── vite.config.js      # Vite compiler settings
    └── tailwind.config.js  # Tailwind CSS parameters
```

---

## 🛠️ Installation & Setup

### 1. Prerequisites
Ensure you have the following installed on your machine:
*   [Node.js](https://nodejs.org/) (v18 or higher recommended)
*   [MongoDB](https://www.mongodb.com/) (Local server or MongoDB Atlas cluster)

### 2. Backend Configuration
1.  Navigate to the backend folder:
    ```bash
    cd backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Configure your environment parameters:
    *   Duplicate `.env.example` to `.env`.
    *   Open `.env` and fill out your configurations:
        ```env
        PORT=5000
        MONGO_URI=mongodb://localhost:27017/studymate
        JWT_SECRET=supersecretjwtkey123456
        GEMINI_API_KEY=your_gemini_api_key_here
        ```
4.  Start the development server:
    ```bash
    npm run dev
    ```

### 3. Frontend Configuration
1.  Navigate to the frontend folder:
    ```bash
    cd ../frontend
    ```
2.  Install dependencies (supporting React 19):
    ```bash
    npm install --legacy-peer-deps
    ```
3.  Start the Vite development web server:
    ```bash
    npm run dev
    ```
4.  Open your browser and navigate to `http://localhost:5173`.

---

## 🌐 API Endpoints Catalog

### Authentication
*   `POST /api/auth/register` — Registers a new student.
*   `POST /api/auth/login` — Sign in and retrieve JWT token.
*   `GET /api/auth/profile` — Fetch current user context.
*   `PUT /api/auth/settings` — Update preferences (e.g. toggling dark mode).

### Document Upload & Notes
*   `POST /api/notes/upload` — Parse and record note files (PDF, DOCX, TXT).
*   `GET /api/notes` — Retrieve user notes.
*   `GET /api/notes/:id` — Retrieve note details.
*   `DELETE /api/notes/:id` — Remove note files from disk and database.

### AI Processing
*   `POST /api/summaries/generate` — Generate concise and detailed summaries.
*   `GET /api/summaries/note/:noteId` — Retrieve summaries.
*   `POST /api/quizzes/generate` — Create AI quiz question sets.
*   `POST /api/quizzes/submit` — Evaluate responses and log grades.
*   `POST /api/chat/ask` — Start or append to PDF Q&A chat sessions.

### Study Plans & Metrics
*   `POST /api/study-plans` — Setup schedules.
*   `POST /api/study-plans/:planId/tasks` — Append study milestones.
*   `PUT /api/study-plans/:planId/tasks/:taskId/toggle` — Mark task completion.
*   `PUT /api/study-plans/:planId/tasks/:taskId/hours` — Log study hours.
*   `GET /api/analytics` — Compile metrics summaries.

### Admin Controls
*   `GET /api/admin/users` — Fetch user records.
*   `GET /api/admin/stats` — Audit overall system counts.
*   `DELETE /api/admin/users/:id` — Remove user accounts.

---

## 🛡️ Production Deployment Guide

### Database (MongoDB Atlas)
1.  Create a free account on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2.  Build a database cluster and secure database credentials.
3.  Whitelist IP addresses `0.0.0.0/24` (allow connections from anywhere) and copy your connection string. Set this as `MONGO_URI` in the production environment variables.

### Backend Hosting (Render, Heroku, or VPS)
1.  Log in to [Render](https://render.com/).
2.  Click **New +** > **Web Service** and link your GitHub repository.
3.  Specify configurations:
    *   **Environment**: `Node`
    *   **Build Command**: `npm install` (within the `backend` folder)
    *   **Start Command**: `npm start`
4.  Under **Environment Variables**, set:
    *   `PORT=10000`
    *   `MONGO_URI` (MongoDB Atlas link)
    *   `JWT_SECRET` (A strong random string)
    *   `GEMINI_API_KEY` (Your Google Gemini Key)
    *   `NODE_ENV=production`

### Frontend Hosting (Vercel or Netlify)
1.  Log in to [Vercel](https://vercel.com/).
2.  Click **Add New** > **Project** and select your repository.
3.  Set the **Root Directory** option to `frontend`.
4.  Set build parameters:
    *   **Framework Preset**: `Vite`
    *   **Build Command**: `npm run build`
    *   **Output Directory**: `dist`
5.  In `frontend/src/services/api.js`, update the Axios base URL pointer to redirect to your deployed backend domain name.
6.  Click **Deploy**.
