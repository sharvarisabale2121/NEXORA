# NEXORA – Full-stack website
# NEXORA – Beyond Human Limits

🚀 **Live Website:** https://nexora-yze1.onrender.com

NEXORA is a futuristic technology website exploring Artificial Intelligence, Advanced Robotics and Future Computing.

## Features
- Futuristic responsive landing page
- Contact form
- Node.js and Express.js backend
- MongoDB database integration
- Secure production admin routes

## Technologies Used
- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- MongoDB
- 
## Project structure

- `public/` – frontend HTML, CSS and JavaScript
- `server.js` – Express API and MongoDB connection
- `.env` – private configuration (create this from `.env.example`)
- `package.json` – backend dependencies and commands

## Requirements

- Node.js 18 or newer
- VS Code
- MongoDB Atlas account (or another MongoDB connection string)
- Live Server VS Code extension

## Setup

1. Open this project folder in VS Code.
2. Open a terminal in the project folder.
3. Run `npm install`.
4. Copy `.env.example` and rename the copy to `.env`.
5. Replace the sample `MONGODB_URI` with your real MongoDB connection string. Do not share or upload `.env`.
6. Start the backend with `npm run dev`.
7. In VS Code, right-click `public/index.html` and choose **Open with Live Server**.
8. Open `http://localhost:5000/api/health` in a browser. It should return a JSON message saying the backend is running.
9. Submit the contact form on the website. A successful message means the API accepted and saved it.

## Important

- Keep `.env` private. Never commit it to GitHub.
- The form stores messages in MongoDB; it does not send email notifications.
- For deployment, update `API_BASE_URL` in `public/script.js` to your deployed backend URL and update `CLIENT_ORIGINS` in the backend environment variables to your deployed frontend URL.
