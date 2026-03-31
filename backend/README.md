# ResumeMatch AI - Premium AI Job Hunting Machine

An advanced AI-powered platform designed specifically for the Indian job market. It combines real-time multi-source scraping (LinkedIn, Naukri, etc.) with GPT-4o powered matching logic.

## 🚀 Key Features

- **Deep AI Analysis**: Extracts B.Tech/MBA degrees, IIT/NIT colleges, LPA CTC, and complex technical skill matrices.
- **Real-time Scraper**: Parallel Playwright workers fetch jobs directly from India's top portals.
- **Match Engine**: 0-100% Fit Scoring using GPT-4o semantic comparison.
- **Gap Analysis**: Automatically identifies missing skills and provides application advice.
- **Stealth Mode**: Uses Chromium stealth plugins to minimize anti-bot detection on portal sites.

## 🛠️ Prerequisites

- Node.js version 18+
- MongoDB instance (Local or Atlas)
- OpenAI API Key

## 📦 Installation

1.  **Clone and Install Dependencies**:
    npm run install-all

2.  **Environment Setup**:
    Create a `.env` file in the root directory:
    PORT=5000
    MONGODB_URI=mongodb://localhost:27017/resumematch
    JWT_SECRET=any_strong_secret_key
    OPENAI_API_KEY=sk-xxxx...

3.  **Playwright Setup**:
    npx playwright install chromium

## 🏃 Execution

1.  **Start Backend**:
    npm run dev

2.  **Start Frontend**:
    cd client && npm run dev

3.  **Access the App**:
    Open `http://localhost:5173` in your browser.

## 🔍 How to Use

1.  **Register**: Create a new account.
2.  **Upload**: Upload your PDF or DOCX resume in the Dashboard.
3.  **Analyze**: Wait for GPT-4o to finish its 360° deep dive analysis.
4.  **Match**: Go to "Job Machine", type a role (e.g., "Full Stack Developer"), and hit Search.
5.  **Apply**: Review match scores and click apply links.

## ⚠️ Troubleshooting

- **Scraper Errors**: Major portals like LinkedIn/Naukri frequently update their UI. If a scraper fails, the system uses a 'fallback' intelligent simulator to ensure the matching engine still functions for demo purposes.
- **Timeout**: The first "Initial Scrape" might take 5-10 seconds as it initializes real-time browser instances.
