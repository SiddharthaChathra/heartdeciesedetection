# Heart Disease Detection Project

This project consists of three main components:
1.  **Backend** (Node.js/Express)
2.  **Frontend** (React/Vite)
3.  **ML Services** (Python/Flask)

## Prerequisites

Ensure you have the following installed:
*   [Node.js](https://nodejs.org/) (v14+)
*   [Python](https://www.python.org/) (v3.8+)
*   [MongoDB](https://www.mongodb.com/) (Running locally on default port 27017)

## Step-by-Step Setup

### 1. Database Setup

**MongoDB:**
Ensure your local MongoDB instance is running. The backend connects to `mongodb://localhost:27017/heart_db`.

### 2. ML Services (Python)


Navigate to the `ml-services` directory and install dependencies.

```bash
cd ml-services
pip install flask pandas joblib scikit-learn numpy
```

Run the Flask app:

```bash
python app.py
```
*   Runs on: `http://localhost:5001`

### 3. Backend (Node.js)

Navigate to the `backend` directory.

```bash
cd backend
npm install
node server.js
```
*   Runs on: `http://localhost:5000`

### 4. Frontend (React)

Navigate to the `frontend` directory.

```bash
cd frontend
npm install
npm run dev
```
*   Accessible at the URL provided by Vite (usually `http://localhost:5173`)

## Project Structure

*   `backend/`: Express server handling API requests, auth, and DB connections.
*   `frontend/`: React application for the user interface.
*   `ml-services/`: Flask API serving the Machine Learning model.
