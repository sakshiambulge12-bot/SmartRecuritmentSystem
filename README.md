# Smart Recruitment System

A web-based recruitment platform that helps recruiters manage the hiring process in one place: posting jobs, tracking candidates and resumes, shortlisting, scheduling interviews, and sending automated shortlist or rejection emails.

## Features

- User registration and login
- Dashboard with a recruitment overview
- Job management
- Candidate and resume management
- Shortlisted candidates view
- Interview tracking
- Automated emails to candidates: a shortlisted candidate receives an assessment link, and a rejected candidate receives a status update

## Tech Stack

- **Frontend:** React, Vite, CSS, Lucide React icons
- **Backend:** Node.js, Express.js
- **Email:** Nodemailer (Gmail SMTP)
- **Other:** dotenv, CORS

## Project Structure

```
SmartRecruitmentSystem/
├── backend/     # Express server and email API
└── frontend/    # React + Vite application
```

## How to Run Locally

### 1. Clone the repository
```
git clone https://github.com/sakshiambulge12-bot/SmartRecruitmentSystem.git
cd SmartRecruitmentSystem
```

### 2. Start the backend
```
cd backend
npm install
```
Create a `.env` file inside `backend/` with:
```
EMAIL_USER=your-email@gmail.com
EMAIL_APP_PASSWORD=your-gmail-app-password
ASSESSMENT_LINK=your-assessment-link
FRONTEND_URL=http://localhost:5173
```
Then run:
```
node server.js
```
The backend runs at `http://localhost:5000`.

### 3. Start the frontend
Open a new terminal:
```
cd frontend
npm install
npm run dev
```
The app runs at `http://localhost:5173`.

## API

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/email/status` | Check whether email is configured |
| POST | `/api/candidates/:id/decision` | Send a shortlist or reject email |

## Author

**Sakshi Ambulge**
B.E. Information Technology, JSPM Hadapsar, Pune
