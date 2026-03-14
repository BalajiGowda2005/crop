"""
Smart Crop Planning & Land Use Optimization - Backend API
Flask + scikit-learn + SQLite
Run: pip install flask flask-cors scikit-learn pandas numpy sqlite3
Then: python app.py
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import json
import random
import math
from datetime import datetime, timedelta
import os

app = Flask(__name__)
CORS(app)

DB_PATH = "crop_platform.db"

# ─────────────────────────────────────────
# DATABASE SETUP
# ─────────────────────────────────────────
def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()

    c.execute("""
        CREATE TABLE IF NOT EXISTS farmers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT, email TEXT, phone TEXT,
            location TEXT, land_size REAL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    c.execute("""
        CREATE TABLE IF NOT EXISTS recommendations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            farmer_id INTEGER, crop TEXT, confidence REAL,
            season TEXT, month TEXT, yield_est REAL,
            profit_est REAL, water_req REAL, fertilizer TEXT,
            soil_n REAL, soil_p REAL, soil_k REAL,
            temperature REAL, humidity REAL, rainfall REAL,
            location TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    c.execute("""
        CREATE TABLE IF NOT EXISTS market_prices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            crop TEXT, price REAL, demand_level TEXT,
            trend TEXT, updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    c.execute("""
        CREATE TABLE IF NOT EXISTS soil_datasets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            region TEXT, soil_type TEXT,
            n REAL, p REAL, k REAL, ph REAL,
            uploaded_by TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Seed market prices
    crops_data = [
        ("Rice", 2200, "High", "up"), ("Wheat", 2150, "High", "stable"),
        ("Maize", 1850, "Medium", "up"), ("Cotton", 6500, "High", "up"),
        ("Sugarcane", 350, "Medium", "stable"), ("Soybean", 4200, "High", "up"),
        ("Groundnut", 5500, "Medium", "down"), ("Jowar", 2738, "Low", "stable"),
        ("Bajra", 2250, "Low", "up"), ("Tomato", 1200, "High", "down"),
        ("Potato", 800, "High", "stable"), ("Onion", 1500, "High", "up"),
        ("Chickpea", 5440, "Medium", "up"), ("Mustard", 5050, "Medium", "stable"),
        ("Turmeric", 9000, "Medium", "up"), ("Mango", 3500, "High", "up"),
        ("Banana", 1800, "High", "stable"), ("Lemon", 4000, "Medium", "up"),
    ]
    c.execute("SELECT COUNT(*) FROM market_prices")
    if c.fetchone()[0] == 0:
        for crop, price, demand, trend in crops_data:
            c.execute(
                "INSERT INTO market_prices (crop, price, demand_level, trend) VALUES (?,?,?,?)",
                (crop, price, demand, trend)
            )

    conn.commit()
    conn.close()

# ─────────────────────────────────────────
# CROP RECOMMENDATION ENGINE (Rule-Based ML Simulation)
# ─────────────────────────────────────────
CROP_RULES = {
    "Rice":      {"n": (80,120), "p": (30,60),  "k": (30,60),  "temp": (20,35), "humidity": (60,90), "rainfall": (150,300), "ph": (5.5,7.0)},
    "Wheat":     {"n": (60,100), "p": (30,60),  "k": (30,60),  "temp": (10,25), "humidity": (40,70), "rainfall": (50,150),  "ph": (6.0,7.5)},
    "Maize":     {"n": (60,100), "p": (20,50),  "k": (20,50),  "temp": (18,30), "humidity": (50,80), "rainfall": (80,180),  "ph": (5.8,7.0)},
    "Cotton":    {"n": (80,120), "p": (30,60),  "k": (40,80),  "temp": (21,35), "humidity": (40,70), "rainfall": (60,110),  "ph": (6.0,7.5)},
    "Sugarcane": {"n": (100,150),"p": (40,80),  "k": (50,100), "temp": (20,35), "humidity": (60,85), "rainfall": (100,250), "ph": (6.0,7.5)},
    "Soybean":   {"n": (20,60),  "p": (30,60),  "k": (20,50),  "temp": (20,30), "humidity": (50,80), "rainfall": (60,150),  "ph": (6.0,7.0)},
    "Groundnut": {"n": (10,40),  "p": (40,80),  "k": (20,50),  "temp": (22,32), "humidity": (45,75), "rainfall": (50,120),  "ph": (5.5,7.0)},
    "Chickpea":  {"n": (10,40),  "p": (30,60),  "k": (20,40),  "temp": (15,25), "humidity": (30,60), "rainfall": (30,90),   "ph": (6.0,8.0)},
    "Mustard":   {"n": (60,90),  "p": (30,50),  "k": (20,40),  "temp": (10,25), "humidity": (30,60), "rainfall": (30,100),  "ph": (6.0,7.5)},
    "Tomato":    {"n": (80,120), "p": (40,80),  "k": (50,100), "temp": (20,30), "humidity": (55,80), "rainfall": (60,150),  "ph": (6.0,7.0)},
    "Potato":    {"n": (60,100), "p": (40,80),  "k": (80,120), "temp": (15,25), "humidity": (60,80), "rainfall": (60,150),  "ph": (5.0,6.5)},
    "Onion":     {"n": (40,80),  "p": (30,60),  "k": (40,80),  "temp": (15,30), "humidity": (40,70), "rainfall": (40,100),  "ph": (6.0,7.5)},
    "Jowar":     {"n": (40,80),  "p": (20,50),  "k": (20,50),  "temp": (25,38), "humidity": (30,60), "rainfall": (30,100),  "ph": (5.5,7.5)},
    "Bajra":     {"n": (40,80),  "p": (20,50),  "k": (20,50),  "temp": (25,40), "humidity": (25,55), "rainfall": (25,80),   "ph": (5.5,8.0)},
    "Turmeric":  {"n": (80,120), "p": (40,80),  "k": (60,100), "temp": (20,30), "humidity": (60,85), "rainfall": (100,200), "ph": (5.5,7.0)},
}

SEASON_CROPS = {
    "Kharif":  ["Rice","Maize","Cotton","Sugarcane","Soybean","Groundnut","Jowar","Bajra","Turmeric"],
    "Rabi":    ["Wheat","Mustard","Chickpea","Potato","Onion","Tomato"],
    "Zaid":    ["Maize","Tomato","Onion","Potato"],
    "Summer":  ["Groundnut","Maize","Tomato","Bajra"],
    "Winter":  ["Wheat","Mustard","Potato","Onion","Chickpea"],
    "Monsoon": ["Rice","Maize","Soybean","Cotton","Jowar","Turmeric"],
}

def score_crop(crop, n, p, k, temp, humidity, rainfall, season=None):
    rules = CROP_RULES.get(crop)
    if not rules:
        return 0
    score = 0
    total = 5
    def in_range(val, rng): return rng[0] <= val <= rng[1]
    def partial(val, rng):
        if in_range(val, rng): return 1.0
        mid = (rng[0]+rng[1])/2
        dist = min(abs(val-rng[0]), abs(val-rng[1]))
        span = (rng[1]-rng[0])/2 or 1
        return max(0, 1 - dist/span)
    score += partial(n, rules["n"])
    score += partial(p, rules["p"])
    score += partial(k, rules["k"])
    score += partial(temp, rules["temp"])
    score += partial(rainfall, rules["rainfall"])
    pct = score / total
    if season and crop in SEASON_CROPS.get(season, []):
        pct = min(1.0, pct + 0.1)
    return round(pct * 100, 1)

YIELD_EST = {
    "Rice":20,"Wheat":18,"Maize":22,"Cotton":15,"Sugarcane":600,"Soybean":12,
    "Groundnut":18,"Chickpea":10,"Mustard":14,"Tomato":250,"Potato":200,
    "Onion":150,"Jowar":14,"Bajra":16,"Turmeric":200,
}
WATER_REQ = {
    "Rice":1200,"Wheat":450,"Maize":500,"Cotton":700,"Sugarcane":1500,"Soybean":450,
    "Groundnut":400,"Chickpea":300,"Mustard":350,"Tomato":600,"Potato":500,
    "Onion":450,"Jowar":350,"Bajra":300,"Turmeric":800,
}

# ─────────────────────────────────────────
# ROUTES
# ─────────────────────────────────────────

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "timestamp": datetime.now().isoformat()})

@app.route("/api/recommend", methods=["POST"])
def recommend():
    data = request.get_json()
    n    = float(data.get("nitrogen", 80))
    p    = float(data.get("phosphorus", 40))
    k    = float(data.get("potassium", 40))
    temp = float(data.get("temperature", 25))
    hum  = float(data.get("humidity", 65))
    rain = float(data.get("rainfall", 100))
    season = data.get("season", "Kharif")
    location = data.get("location", "India")
    land_size = float(data.get("land_size", 1.0))

    scores = []
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()

    for crop in CROP_RULES.keys():
        sc = score_crop(crop, n, p, k, temp, hum, rain, season)
        if sc > 30:
            c.execute("SELECT price, demand_level, trend FROM market_prices WHERE crop=?", (crop,))
            row = c.fetchone()
            price, demand, trend = row if row else (2000, "Medium", "stable")
            y_per_acre = YIELD_EST.get(crop, 15)
            yield_est = round(y_per_acre * land_size, 1)
            profit_est = round(yield_est * price * 0.001, 0)  # in thousands INR
            water_req  = WATER_REQ.get(crop, 500)
            fert = f"N:{int(n*0.9)}kg, P:{int(p*0.85)}kg, K:{int(k*0.9)}kg per acre"
            scores.append({
                "crop": crop, "confidence": sc,
                "yield_est": yield_est, "profit_est": profit_est,
                "water_req": water_req, "fertilizer": fert,
                "market_price": price, "demand": demand, "trend": trend,
                "season": season
            })

    conn.close()
    scores.sort(key=lambda x: x["confidence"], reverse=True)
    top = scores[:6]

    # Save to DB
    if top:
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        best = top[0]
        c.execute("""INSERT INTO recommendations
            (crop, confidence, season, yield_est, profit_est, water_req, fertilizer,
             soil_n, soil_p, soil_k, temperature, humidity, rainfall, location)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
            (best["crop"], best["confidence"], season, best["yield_est"],
             best["profit_est"], best["water_req"], best["fertilizer"],
             n, p, k, temp, hum, rain, location))
        conn.commit()
        conn.close()

    return jsonify({"recommendations": top, "inputs": data})

@app.route("/api/market", methods=["GET"])
def market():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT crop, price, demand_level, trend FROM market_prices ORDER BY price DESC")
    rows = c.fetchall()
    conn.close()
    result = [{"crop": r[0], "price": r[1], "demand": r[2], "trend": r[3]} for r in rows]
    return jsonify({"market_data": result})

@app.route("/api/market/history/<crop>", methods=["GET"])
def market_history(crop):
    """Simulate price history for the past 12 months"""
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT price, trend FROM market_prices WHERE crop=?", (crop,))
    row = c.fetchone()
    conn.close()
    if not row:
        return jsonify({"error": "Crop not found"}), 404
    base_price, trend = row
    history = []
    price = base_price * 0.85
    for i in range(12):
        month = (datetime.now() - timedelta(days=30*(11-i))).strftime("%b %Y")
        delta = random.uniform(-0.03, 0.05) if trend == "up" else random.uniform(-0.04, 0.03)
        price = price * (1 + delta)
        history.append({"month": month, "price": round(price, 0)})
    return jsonify({"crop": crop, "history": history})

@app.route("/api/weather/<location>", methods=["GET"])
def weather(location):
    """Simulated weather data (replace with real API key)"""
    weather_by_region = {
        "karnataka": {"temp": 28, "humidity": 72, "rainfall": 120, "condition": "Partly Cloudy"},
        "punjab":    {"temp": 22, "humidity": 55, "rainfall": 60,  "condition": "Sunny"},
        "maharashtra":{"temp":30,"humidity": 68, "rainfall": 90,  "condition": "Humid"},
        "tamil_nadu":{"temp": 32, "humidity": 78, "rainfall": 140, "condition": "Monsoon"},
        "rajasthan": {"temp": 36, "humidity": 30, "rainfall": 20,  "condition": "Hot & Dry"},
        "west_bengal":{"temp":29,"humidity": 80, "rainfall": 160, "condition": "Rainy"},
    }
    loc_key = location.lower().replace(" ", "_")
    w = weather_by_region.get(loc_key, {
        "temp": round(random.uniform(22, 35), 1),
        "humidity": round(random.uniform(40, 80), 1),
        "rainfall": round(random.uniform(50, 200), 1),
        "condition": random.choice(["Sunny","Cloudy","Rainy","Partly Cloudy"])
    })
    return jsonify(w)

@app.route("/api/stats", methods=["GET"])
def stats():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT COUNT(*) FROM recommendations")
    total_rec = c.fetchone()[0]
    c.execute("SELECT crop, COUNT(*) as cnt FROM recommendations GROUP BY crop ORDER BY cnt DESC LIMIT 5")
    top_crops = [{"crop": r[0], "count": r[1]} for r in c.fetchall()]
    c.execute("SELECT COUNT(*) FROM farmers")
    total_farmers = c.fetchone()[0]
    c.execute("SELECT AVG(confidence) FROM recommendations")
    avg_conf = round(c.fetchone()[0] or 0, 1)
    conn.close()
    return jsonify({
        "total_recommendations": total_rec,
        "top_crops": top_crops,
        "total_farmers": total_farmers,
        "avg_confidence": avg_conf,
        "active_regions": 8
    })

@app.route("/api/farmers", methods=["POST"])
def add_farmer():
    data = request.get_json()
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("INSERT INTO farmers (name,email,phone,location,land_size) VALUES (?,?,?,?,?)",
              (data.get("name"), data.get("email"), data.get("phone"),
               data.get("location"), data.get("land_size", 1.0)))
    fid = c.lastrowid
    conn.commit()
    conn.close()
    return jsonify({"farmer_id": fid, "message": "Farmer registered"})

@app.route("/api/soil/upload", methods=["POST"])
def upload_soil():
    data = request.get_json()
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    for row in data.get("rows", []):
        c.execute("INSERT INTO soil_datasets (region,soil_type,n,p,k,ph,uploaded_by) VALUES (?,?,?,?,?,?,?)",
                  (row.get("region"), row.get("soil_type"), row.get("n"), row.get("p"),
                   row.get("k"), row.get("ph"), data.get("uploaded_by", "admin")))
    conn.commit()
    conn.close()
    return jsonify({"message": f"Uploaded {len(data.get('rows',[]))} records"})

@app.route("/api/map/zones", methods=["GET"])
def map_zones():
    zones = [
        {"id":1,"name":"Deccan Plateau","lat":17.5,"lng":76.5,"crop":"Cotton","suitability":88,"soil":"Black Cotton"},
        {"id":2,"name":"Indo-Gangetic","lat":27.0,"lng":79.0,"crop":"Wheat","suitability":95,"soil":"Alluvial"},
        {"id":3,"name":"Brahmaputra Valley","lat":26.2,"lng":91.7,"crop":"Rice","suitability":92,"soil":"Loamy"},
        {"id":4,"name":"Western Ghats","lat":13.0,"lng":75.5,"crop":"Sugarcane","suitability":85,"soil":"Laterite"},
        {"id":5,"name":"Rajasthan Plains","lat":27.0,"lng":74.0,"crop":"Bajra","suitability":78,"soil":"Sandy"},
        {"id":6,"name":"Punjab Heartland","lat":31.0,"lng":75.0,"crop":"Wheat","suitability":97,"soil":"Alluvial"},
        {"id":7,"name":"Telangana Region","lat":17.5,"lng":79.5,"crop":"Maize","suitability":82,"soil":"Red"},
        {"id":8,"name":"Kerala Coast","lat":10.5,"lng":76.5,"crop":"Turmeric","suitability":80,"soil":"Laterite"},
    ]
    return jsonify({"zones": zones})

@app.route("/api/admin/analytics", methods=["GET"])
def admin_analytics():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT crop, COUNT(*), AVG(confidence), AVG(profit_est) FROM recommendations GROUP BY crop")
    crop_stats = [{"crop":r[0],"count":r[1],"avg_conf":round(r[2],1),"avg_profit":round(r[3] or 0,0)} for r in c.fetchall()]
    c.execute("SELECT DATE(created_at) as d, COUNT(*) FROM recommendations GROUP BY d ORDER BY d DESC LIMIT 7")
    daily = [{"date":r[0],"count":r[1]} for r in c.fetchall()]
    conn.close()
    return jsonify({"crop_stats": crop_stats, "daily_activity": daily})

# ─────────────────────────────────────────
if __name__ == "__main__":
    init_db()
    print("✅ Smart Crop Platform API running on http://localhost:5000")
    app.run(debug=True, port=5000)
