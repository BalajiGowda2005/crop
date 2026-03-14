# 🌱 Smart Crop Planning & Land Use Optimization Platform

> AI-powered crop planning system for Indian farmers — combining soil data, weather & market intelligence.

---

## 📁 Project Structure

```
smart-crop-platform/
├── backend/            ← Python Flask API
│   ├── app.py          ← Main backend server
│   └── requirements.txt
└── frontend/           ← React.js web app
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── App.js
    │   ├── index.js
    │   ├── index.css
    │   ├── components/
    │   │   └── Navbar.jsx
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── FarmerDashboard.jsx
    │   │   ├── CropRecommend.jsx
    │   │   ├── MarketAnalysis.jsx
    │   │   ├── LandMap.jsx
    │   │   ├── AIAssistant.jsx
    │   │   └── AdminPanel.jsx
    │   └── utils/
    │       └── api.js
    ├── package.json
    └── tailwind.config.js
```

---

## 🚀 Quick Start

### 1. Backend Setup (Python Flask)

```bash
# Navigate to backend folder
cd backend

# Create virtual environment (recommended)
python -m venv venv
source venv/bin/activate        # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the backend server
python app.py
# ✅ API running at: http://localhost:5000
```

### 2. Frontend Setup (React)

Open a NEW terminal:

```bash
# Navigate to frontend folder
cd frontend

# Install Node packages
npm install

# Start the development server
npm start
# ✅ App running at: http://localhost:3000
```

---

## 🌐 Pages & Features

| Route        | Page                    | Features |
|--------------|-------------------------|----------|
| `/`          | Home                    | Hero, stats, feature overview |
| `/dashboard` | Farmer Dashboard        | Weather, quick metrics, season guide |
| `/recommend` | AI Crop Recommendation  | Soil sliders, season/month picker, AI results |
| `/market`    | Market Analysis         | Live prices, price history chart, demand filter |
| `/map`       | Land Suitability Map    | Interactive Leaflet map, zone details |
| `/assistant` | AI Chat Assistant       | Claude-powered Q&A, multilingual |
| `/admin`     | Admin Panel             | Analytics, dataset upload, farmer mgmt |

---

## 🔌 API Endpoints (Backend)

| Method | Endpoint                    | Description |
|--------|-----------------------------|-------------|
| GET    | `/api/health`               | Health check |
| POST   | `/api/recommend`            | Get crop recommendations |
| GET    | `/api/market`               | All market prices |
| GET    | `/api/market/history/:crop` | 12-month price history |
| GET    | `/api/weather/:location`    | Weather data |
| GET    | `/api/stats`                | Platform statistics |
| GET    | `/api/map/zones`            | Agricultural zones |
| GET    | `/api/admin/analytics`      | Admin analytics |
| POST   | `/api/farmers`              | Register farmer |
| POST   | `/api/soil/upload`          | Upload soil dataset |

---

## 🧬 AI Recommendation Request

```json
POST /api/recommend
{
  "nitrogen": 80,
  "phosphorus": 40,
  "potassium": 40,
  "temperature": 28,
  "humidity": 65,
  "rainfall": 100,
  "season": "Kharif",
  "month": "June",
  "soil_type": "Alluvial",
  "location": "Karnataka",
  "land_size": 2.5
}
```

---

## 🛠️ Tech Stack

| Layer     | Technology |
|-----------|-----------|
| Frontend  | React 18, React Router, Chart.js, Leaflet |
| Styling   | Tailwind CSS, Custom CSS Variables |
| Backend   | Python Flask, Flask-CORS |
| ML Engine | Rule-based scoring (extend with sklearn) |
| Database  | SQLite (auto-created on first run) |
| Maps      | React-Leaflet + OpenStreetMap |
| AI Chat   | Anthropic Claude API |

---

## ⚙️ Environment Variables (Optional)

Create `backend/.env`:
```
OPENWEATHER_API_KEY=your_key_here
ANTHROPIC_API_KEY=your_key_here
```

---

## 📦 Install Dependencies

**Backend:**
```bash
pip install flask flask-cors scikit-learn pandas numpy requests python-dotenv
```

**Frontend:**
```bash
npm install react react-dom react-router-dom chart.js react-chartjs-2 axios leaflet react-leaflet lucide-react
```

---

## 🌍 Supported Languages
English | हिन्दी | ಕನ್ನಡ | తెలుగు | தமிழ் | ਪੰਜਾਬੀ

---

## 👨‍🌾 Built For
Indian farmers across all major agricultural zones — with support for all major soil types,
Indian seasons (Kharif/Rabi/Zaid), and crops cultivated across the country.

---

*© 2025 CropSmart Platform — Empowering Indian Farmers with AI 🇮🇳*
