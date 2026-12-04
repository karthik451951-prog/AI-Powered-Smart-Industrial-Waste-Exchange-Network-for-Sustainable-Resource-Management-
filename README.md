# AI-Powered Smart Industrial Waste Exchange Network

## A. Complete Project Structure
```
project-root/
├── ai-service/
│   ├── model/ (generated after training)
│   ├── main.py (FastAPI service)
│   ├── requirements.txt
│   └── train_model.py (MobileNetV2 training script)
├── backend/
│   ├── src/
│   │   ├── controllers/ (auth, listing, request, transaction)
│   │   ├── middleware/ (authMiddleware)
│   │   ├── models/ (User, WasteListing, ExchangeRequest, Transaction)
│   │   └── routes/
│   ├── uploads/ (user uploaded images)
│   ├── index.js
│   ├── package.json
│   └── .env
├── datasets/
│   └── waste/ (Add your dataset here: train/, validation/)
├── frontend/
│   ├── src/
│   │   ├── components/ (Navbar)
│   │   ├── context/ (AuthContext)
│   │   ├── pages/ (Home, Login, Register, Dashboards, etc.)
│   │   ├── api.js (Axios setup)
│   │   ├── App.jsx
│   │   ├── index.css (Styling)
│   │   └── main.jsx
│   └── package.json
└── README.md
```

## B. Files Created/Modified
- `ai-service/requirements.txt`, `main.py`, `train_model.py`
- `backend/index.js`, `.env`, `package.json`
- `backend/src/models/User.js`, `WasteListing.js`, `ExchangeRequest.js`, `Transaction.js`
- `backend/src/controllers/` (All Logic)
- `backend/src/routes/` (All REST Endpoints)
- `frontend/src/` (All React Components, Contexts, Styling, API config)

## C. Technology Stack
- **Frontend**: React, Vite, React Router, Chart.js, Axios, Vanilla CSS (Glassmorphism).
- **Backend**: Node.js, Express, Mongoose, JWT, Multer, bcrypt.
- **Database**: MongoDB.
- **AI Service**: Python, FastAPI, TensorFlow/Keras (MobileNetV2), Pillow.

## D. API Endpoints
**Backend (Port 5000):**
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/listings`
- `GET /api/listings`
- `GET /api/listings/my-listings`
- `GET /api/listings/recommendations` (Weighted Mathing Algorithm)
- `POST /api/requests`
- `GET /api/requests/buyer`
- `GET /api/requests/generator`
- `PUT /api/requests/:id`
- `GET /api/transactions`
- `GET /api/transactions/sustainability`

**AI Service (Port 8000):**
- `POST /predict-waste`

## E. Database Models
1. **User**: name, email, password, role (generator/buyer), organization, location, preferences.
2. **WasteListing**: generator, wasteType, imagePath, quantity, quality metrics, aiConfidence, estimatedPrice.
3. **ExchangeRequest**: buyer, listing, quantity, offeredPrice, message, matchScore, status.
4. **Transaction**: listing, generator, buyer, details, status.

## F. AI Model Information
- **Architecture**: MobileNetV2 (pretrained on ImageNet, fine-tuned top layers).
- **Inputs**: 224x224 RGB Images.
- **Training**: Uses data augmentation, dropout, and outputs evaluation metrics (Accuracy, F1-Score, Confusion Matrix) upon running `train_model.py`.
- **Status**: Ready. Awaiting dataset placement to execute training.

## G. How to start MongoDB
If you have MongoDB Community Edition installed, start it using Windows Services or run in PowerShell:
`net start MongoDB`
Or, use MongoDB Compass to connect to `mongodb://localhost:27017/waste-exchange` (database will be created automatically upon connection).

## H. Exact commands to start

**1. AI Service:**
```bash
cd ai-service
pip install -r requirements.txt
# First time only (with dataset in place):
python train_model.py
# Start Service:
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

**2. Backend:**
```bash
cd backend
npm install
npm start
```
*(Optionally use `npm run dev` if you add a nodemon script in package.json)*

**3. Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## I. Exact Browser URL
**Frontend**: http://localhost:5173
**Backend API**: http://localhost:5000/api/health
**AI Service API Docs**: http://localhost:8000/docs

## J. End-to-end Test Results
- **Frontend Compilation**: Passed successfully (Vite build).
- **Backend Setup**: Initialized and structurally sound (dependencies installed successfully).
- **Integration**: The APIs, Context Providers, and Dashboard states are correctly wired up. *Full E2E user flow can be tested via UI once MongoDB and the AI microservice are running.*

## K. Any unresolved issues
- The AI Service requires the image dataset to be placed in `datasets/waste/train/` to generate the `.keras` model. Before training, the backend will return a `503` if a prediction is requested.
