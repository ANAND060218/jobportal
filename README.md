# Job Portal

A full-stack job aggregator platform with AI-powered ATS checking and resume enhancement features.

## Features

- 🔍 Job aggregation from multiple sources
- 🤖 AI-powered ATS (Applicant Tracking System) analysis
- 📄 Resume enhancement recommendations
- 👤 User authentication and profile management
- 💼 Job bookmarking and tracking
- 📊 Match score filtering

## Tech Stack

### Frontend
- React.js
- Tailwind CSS
- Vite

### Backend
- Node.js
- Express.js
- MongoDB
- Google Gemini AI API

## Project Structure

```
job-aggregator/
├── frontend/          # React frontend application
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── utils/
│   │   └── api.js
│   └── package.json
├── backend/           # Node.js backend server
│   ├── config/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
└── README.md
```

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB
- Google Gemini API Key

### Installation

1. Clone the repository:
```bash
git clone https://github.com/ANAND060218/jobportal.git
cd jobportal
```

2. Install backend dependencies:
```bash
cd backend
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
```

4. Install frontend dependencies:
```bash
cd ../frontend
npm install
```

5. Start the backend server:
```bash
cd backend
npm start
```

6. Start the frontend development server:
```bash
cd frontend
npm run dev
```

## Deployment

### Backend Deployment (Render/Railway/Heroku)
- Deploy the backend directory to your preferred cloud platform
- Set environment variables for MongoDB and Gemini API

### Frontend Deployment (Vercel/Netlify)
- Deploy the frontend directory
- Update API base URL to point to deployed backend

## License

MIT
