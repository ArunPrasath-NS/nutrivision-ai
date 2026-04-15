"""
NutriVision AI – FastAPI Backend
Intelligent Nutrition Analyzer for Fitness Optimization

All routes match the original Express API contracts 1:1 so the
frontend works without any changes (except the API base URL).
"""

import math
import uuid
from datetime import datetime, date, timedelta
from pathlib import Path

from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from sqlalchemy import func

from database import engine, get_db, Base
from models import Food, MealEntry, UserProfile, FitnessTip
from schemas import (
    FoodCreate,
    CSVImportRequest,
    MealAddRequest,
    AnalyzeRequest,
    BMIRequest,
    TDEERequest,
)

# ── Create tables on startup ────────────────────────────────
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="NutriVision AI",
    description="Intelligent Nutrition Analyzer for Fitness Optimization",
    version="2.0.0",
)

# ── CORS ────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Static files (the frontend) ────────────────────────────
PUBLIC_DIR = Path(__file__).resolve().parent.parent / "public"
if PUBLIC_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(PUBLIC_DIR)), name="static")


# ═══════════════════════════════════════════════════════════
# HELPER FUNCTIONS
# ═══════════════════════════════════════════════════════════

def calculate_health_score(food: dict) -> int:
    """Replicate the health-score algorithm from the Express backend."""
    score = 50
    if food["protein"] >= 15:
        score += 15
    elif food["protein"] >= 8:
        score += 8
    if food["fiber"] >= 3:
        score += 15
    elif food["fiber"] >= 1:
        score += 5
    if food["vitaminC"] >= 20:
        score += 5
    if food["vitaminA"] >= 20:
        score += 5
    if food["fat"] <= 5:
        score += 5
    if food["sodium"] <= 100:
        score += 5
    if food["calories"] <= 150:
        score += 5
    return min(score, 100)


def generate_recommendation(food: dict) -> list[str]:
    """Replicate the recommendation engine from the Express backend."""
    recs = []
    if food["protein"] >= 20:
        recs.append("Excellent protein source – ideal post-workout.")
    if food["fiber"] >= 5:
        recs.append("High in fiber – great for digestion and satiety.")
    if food["vitaminC"] >= 30:
        recs.append("Rich in Vitamin C – boosts immunity and recovery.")
    if food["vitaminA"] >= 50:
        recs.append("High in Vitamin A – supports eye health and skin.")
    if food["calcium"] >= 100:
        recs.append("Good calcium source – important for bone strength.")
    if food["fat"] >= 15 and food["category"] == "Nuts":
        recs.append("Healthy fats source – supports hormone production.")
    if food["calories"] < 50:
        recs.append("Very low calorie – perfect for volume eating during a cut.")
    if not recs:
        recs.append("Balanced nutritional profile – fits well in a mixed diet.")
    return recs


def today_str() -> str:
    return date.today().isoformat()


# ═══════════════════════════════════════════════════════════
# API ROUTES
# ═══════════════════════════════════════════════════════════

# ── GET /api/foods – Search / List Foods ────────────────────
@app.get("/api/foods")
def list_foods(
    q: str = Query("", alias="q"),
    category: str = Query(""),
    source: str = Query(""),
    db: Session = Depends(get_db),
):
    query = db.query(Food)

    # Source filter
    if source.lower() == "custom":
        query = query.filter(Food.is_custom == True)
    elif source.lower() == "builtin":
        query = query.filter(Food.is_custom == False)

    # Text search
    if q.strip():
        term = f"%{q.strip().lower()}%"
        query = query.filter(
            (func.lower(Food.name).like(term))
            | (func.lower(Food.category).like(term))
        )

    # Category filter
    if category.strip():
        query = query.filter(func.lower(Food.category) == category.strip().lower())

    foods = query.order_by(Food.id).all()
    return {"success": True, "count": len(foods), "foods": [f.to_dict() for f in foods]}


# ── GET /api/foods/{id} – Get Single Food ───────────────────
@app.get("/api/foods/{food_id}")
def get_food(food_id: int, db: Session = Depends(get_db)):
    food = db.query(Food).filter(Food.id == food_id).first()
    if not food:
        raise HTTPException(status_code=404, detail="Food not found")
    return {"success": True, "food": food.to_dict()}


# ── POST /api/foods – Add Custom Food ──────────────────────
@app.post("/api/foods")
def create_food(body: FoodCreate, db: Session = Depends(get_db)):
    food = Food(
        name=body.name.strip(),
        emoji=body.emoji or "🍽️",
        category=body.category or "Custom",
        serving=body.serving or "100g",
        calories=body.calories,
        protein=body.protein,
        carbs=body.carbs,
        fat=body.fat,
        fiber=body.fiber or 0,
        vitamin_a=body.vitaminA or 0,
        vitamin_c=body.vitaminC or 0,
        calcium=body.calcium or 0,
        iron=body.iron or 0,
        potassium=body.potassium or 0,
        sodium=body.sodium or 0,
        is_custom=True,
        created_at=datetime.utcnow(),
    )
    db.add(food)
    db.commit()
    db.refresh(food)
    return {"success": True, "food": food.to_dict()}


# ── DELETE /api/foods/{id} – Delete Custom Food ────────────
@app.delete("/api/foods/{food_id}")
def delete_food(food_id: int, db: Session = Depends(get_db)):
    food = db.query(Food).filter(Food.id == food_id).first()
    if not food:
        raise HTTPException(status_code=404, detail="Custom food not found")
    if not food.is_custom:
        raise HTTPException(status_code=400, detail="Cannot delete built-in foods")
    db.delete(food)
    db.commit()
    return {"success": True, "message": "Food deleted"}


# ── POST /api/foods/import – Bulk Import (CSV) ─────────────
@app.post("/api/foods/import")
def import_csv(body: CSVImportRequest, db: Session = Depends(get_db)):
    csv_data = body.csvData
    if not csv_data or not isinstance(csv_data, str):
        raise HTTPException(
            status_code=400,
            detail="csvData string is required. Format: name,calories,protein,carbs,fat (one food per line, first line = header)",
        )

    lines = csv_data.strip().split("\n")
    if len(lines) < 2:
        raise HTTPException(
            status_code=400,
            detail="CSV must have a header row and at least one data row",
        )

    headers = [h.strip().lower() for h in lines[0].split(",")]
    name_idx = headers.index("name") if "name" in headers else -1
    cal_idx = next((i for i, h in enumerate(headers) if "calor" in h), -1)
    pro_idx = next((i for i, h in enumerate(headers) if "protein" in h), -1)
    carb_idx = next((i for i, h in enumerate(headers) if "carb" in h), -1)
    fat_idx = next((i for i, h in enumerate(headers) if "fat" in h), -1)

    if name_idx == -1 or cal_idx == -1:
        raise HTTPException(
            status_code=400,
            detail='CSV must have at least "name" and "calories" columns',
        )

    imported = []
    errors = []

    for i, line in enumerate(lines[1:], start=2):
        cols = [c.strip() for c in line.split(",")]
        name = cols[name_idx] if name_idx < len(cols) else ""
        if not name:
            errors.append(f"Row {i}: missing name")
            continue

        cat_val = "Custom"
        if "category" in headers:
            ci = headers.index("category")
            cat_val = cols[ci] if ci < len(cols) and cols[ci] else "Custom"

        srv_val = "100g"
        if "serving" in headers:
            si = headers.index("serving")
            srv_val = cols[si] if si < len(cols) and cols[si] else "100g"

        food = Food(
            name=name,
            emoji="🍽️",
            category=cat_val,
            serving=srv_val,
            calories=_safe_float(cols, cal_idx),
            protein=_safe_float(cols, pro_idx),
            carbs=_safe_float(cols, carb_idx),
            fat=_safe_float(cols, fat_idx),
            fiber=_safe_float(cols, headers.index("fiber")) if "fiber" in headers else 0,
            vitamin_a=0,
            vitamin_c=0,
            calcium=0,
            iron=0,
            potassium=0,
            sodium=0,
            is_custom=True,
            created_at=datetime.utcnow(),
        )
        db.add(food)
        db.flush()  # get the id
        imported.append(food.to_dict())

    db.commit()
    return {
        "success": True,
        "imported": len(imported),
        "errors": errors,
        "foods": imported,
    }


def _safe_float(cols: list, idx: int) -> float:
    if idx == -1 or idx >= len(cols):
        return 0
    try:
        return float(cols[idx])
    except (ValueError, TypeError):
        return 0


# ── POST /api/analyze – Analyze a Food ─────────────────────
@app.post("/api/analyze")
def analyze_food(body: AnalyzeRequest, db: Session = Depends(get_db)):
    food = None
    if body.foodId:
        food = db.query(Food).filter(Food.id == body.foodId).first()
    elif body.foodName:
        food = (
            db.query(Food)
            .filter(func.lower(Food.name).contains(body.foodName.lower()))
            .first()
        )

    if not food:
        raise HTTPException(
            status_code=404,
            detail="Food not recognized. Try selecting from our database.",
        )

    fd = food.to_dict()
    cal = fd["calories"] if fd["calories"] > 0 else 1  # avoid div-by-zero

    analysis = {
        "food": fd,
        "healthScore": calculate_health_score(fd),
        "macroBreakdown": {
            "proteinPercent": round((fd["protein"] * 4 / cal) * 100),
            "carbPercent": round((fd["carbs"] * 4 / cal) * 100),
            "fatPercent": round((fd["fat"] * 9 / cal) * 100),
        },
        "recommendation": generate_recommendation(fd),
        "analysisTimestamp": datetime.utcnow().isoformat(),
    }
    return {"success": True, "analysis": analysis}


# ── GET /api/meals – Get User's Meal Plan ───────────────────
@app.get("/api/meals")
def get_meals(db: Session = Depends(get_db)):
    today = date.today()
    entries = (
        db.query(MealEntry).filter(MealEntry.date == today).all()
    )
    meals = {"breakfast": [], "lunch": [], "dinner": [], "snacks": []}
    for e in entries:
        if e.slot in meals:
            meals[e.slot].append(e.to_dict())
    return {"success": True, "date": today_str(), "meals": meals}


# ── POST /api/meals – Add Food to Meal Slot ─────────────────
@app.post("/api/meals")
def add_meal(body: MealAddRequest, db: Session = Depends(get_db)):
    valid_slots = ["breakfast", "lunch", "dinner", "snacks"]
    if body.slot not in valid_slots:
        raise HTTPException(
            status_code=400,
            detail="Invalid meal slot. Use: breakfast, lunch, dinner, snacks",
        )

    food = db.query(Food).filter(Food.id == body.foodId).first()
    if not food:
        raise HTTPException(status_code=404, detail="Food not found")

    entry = MealEntry(
        id=uuid.uuid4(),
        food_id=food.id,
        slot=body.slot,
        date=date.today(),
        food_name=food.name,
        emoji=food.emoji,
        calories=food.calories,
        protein=food.protein,
        carbs=food.carbs,
        fat=food.fat,
        added_at=datetime.utcnow(),
    )
    db.add(entry)
    db.commit()

    # Return updated meals for today
    all_entries = db.query(MealEntry).filter(MealEntry.date == date.today()).all()
    meals = {"breakfast": [], "lunch": [], "dinner": [], "snacks": []}
    for e in all_entries:
        if e.slot in meals:
            meals[e.slot].append(e.to_dict())

    return {"success": True, "entry": entry.to_dict(), "meals": meals}


# ── DELETE /api/meals/{entry_id} – Remove Food from Plan ───
@app.delete("/api/meals/{entry_id}")
def remove_meal(entry_id: str, db: Session = Depends(get_db)):
    entry = db.query(MealEntry).filter(MealEntry.id == entry_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")

    db.delete(entry)
    db.commit()

    today = date.today()
    all_entries = db.query(MealEntry).filter(MealEntry.date == today).all()
    meals = {"breakfast": [], "lunch": [], "dinner": [], "snacks": []}
    for e in all_entries:
        if e.slot in meals:
            meals[e.slot].append(e.to_dict())

    return {"success": True, "meals": meals}


# ── POST /api/calculator/bmi ────────────────────────────────
@app.post("/api/calculator/bmi")
def calculate_bmi(body: BMIRequest):
    if not body.weight or not body.height:
        raise HTTPException(
            status_code=400,
            detail="Weight (kg) and height (cm) are required",
        )

    height_m = body.height / 100
    bmi = body.weight / (height_m * height_m)

    if bmi < 18.5:
        category, color = "Underweight", "#00b4d8"
    elif bmi < 25:
        category, color = "Normal", "#00d4aa"
    elif bmi < 30:
        category, color = "Overweight", "#ff8c42"
    else:
        category, color = "Obese", "#ff6b9d"

    return {
        "success": True,
        "bmi": round(bmi * 10) / 10,
        "category": category,
        "color": color,
        "idealWeightRange": {
            "min": round(18.5 * height_m * height_m * 10) / 10,
            "max": round(24.9 * height_m * height_m * 10) / 10,
        },
    }


# ── POST /api/calculator/tdee ───────────────────────────────
@app.post("/api/calculator/tdee")
def calculate_tdee(body: TDEERequest):
    if not all([body.weight, body.height, body.age, body.gender, body.activityLevel]):
        raise HTTPException(
            status_code=400,
            detail="All fields are required: weight, height, age, gender, activityLevel",
        )

    # Mifflin-St Jeor BMR
    if body.gender == "male":
        bmr = 10 * body.weight + 6.25 * body.height - 5 * body.age + 5
    else:
        bmr = 10 * body.weight + 6.25 * body.height - 5 * body.age - 161

    multipliers = {
        "sedentary": 1.2,
        "light": 1.375,
        "moderate": 1.55,
        "active": 1.725,
        "veryActive": 1.9,
    }
    multiplier = multipliers.get(body.activityLevel, 1.55)
    tdee = round(bmr * multiplier)

    target_calories = tdee
    goal_label = "Maintain Weight"
    if body.goal == "lose":
        target_calories = tdee - 500
        goal_label = "Lose Weight (-500 kcal)"
    elif body.goal == "gain":
        target_calories = tdee + 400
        goal_label = "Gain Muscle (+400 kcal)"

    protein_g = round(body.weight * 1.8)
    fat_g = round((target_calories * 0.25) / 9)
    carb_g = round((target_calories - protein_g * 4 - fat_g * 9) / 4)

    return {
        "success": True,
        "bmr": round(bmr),
        "tdee": tdee,
        "targetCalories": target_calories,
        "goalLabel": goal_label,
        "macros": {
            "protein": {
                "grams": protein_g,
                "calories": protein_g * 4,
                "percent": round((protein_g * 4 / target_calories) * 100),
            },
            "carbs": {
                "grams": carb_g,
                "calories": carb_g * 4,
                "percent": round((carb_g * 4 / target_calories) * 100),
            },
            "fat": {
                "grams": fat_g,
                "calories": fat_g * 9,
                "percent": round((fat_g * 9 / target_calories) * 100),
            },
        },
    }


# ── GET /api/tips – Get Fitness Tips ────────────────────────
@app.get("/api/tips")
def get_tips(db: Session = Depends(get_db)):
    tips = db.query(FitnessTip).order_by(FitnessTip.id).all()
    return {
        "success": True,
        "tips": [
            {
                "id": t.id,
                "icon": t.icon,
                "title": t.title,
                "description": t.description,
                "color": t.color,
            }
            for t in tips
        ],
    }


# ── POST /api/user/profile – Save Profile ──────────────────
@app.post("/api/user/profile")
def save_profile(body: dict, db: Session = Depends(get_db)):
    profile = db.query(UserProfile).first()
    if profile:
        profile.data = {**body, "updatedAt": datetime.utcnow().isoformat()}
        profile.updated_at = datetime.utcnow()
    else:
        profile = UserProfile(
            data={**body, "updatedAt": datetime.utcnow().isoformat()}
        )
        db.add(profile)
    db.commit()
    db.refresh(profile)
    return {"success": True, "profile": profile.data}


# ── GET /api/user/profile – Get Profile ─────────────────────
@app.get("/api/user/profile")
def get_profile(db: Session = Depends(get_db)):
    profile = db.query(UserProfile).first()
    return {"success": True, "profile": profile.data if profile else None}


# ── GET /api/dashboard/summary – Dashboard Data ─────────────
@app.get("/api/dashboard/summary")
def dashboard_summary(db: Session = Depends(get_db)):
    today = date.today()

    # Today's totals
    today_entries = db.query(MealEntry).filter(MealEntry.date == today).all()
    total_cal = sum(e.calories or 0 for e in today_entries)
    total_protein = sum(e.protein or 0 for e in today_entries)
    total_carbs = sum(e.carbs or 0 for e in today_entries)
    total_fat = sum(e.fat or 0 for e in today_entries)

    # Weekly data (last 7 days)
    weekly_data = []
    for i in range(6, -1, -1):
        d = today - timedelta(days=i)
        day_entries = db.query(MealEntry).filter(MealEntry.date == d).all()
        day_cal = sum(e.calories or 0 for e in day_entries)
        weekly_data.append(
            {
                "date": d.isoformat(),
                "dayName": d.strftime("%a"),
                "calories": day_cal,
            }
        )

    return {
        "success": True,
        "today": {
            "calories": total_cal,
            "protein": total_protein,
            "carbs": total_carbs,
            "fat": total_fat,
        },
        "weekly": weekly_data,
    }


# ── Serve the frontend (SPA fallback) ──────────────────────
@app.get("/")
async def serve_index():
    index_path = PUBLIC_DIR / "index.html"
    if index_path.exists():
        return FileResponse(str(index_path))
    return {"message": "NutriVision AI API is running. Frontend not found at /public."}


# Catch-all for frontend routes — serve static files first,
# then fall back to index.html for SPA routing.
@app.get("/{path:path}")
async def catch_all(path: str):
    # Try serving from public directory
    file_path = PUBLIC_DIR / path
    if file_path.exists() and file_path.is_file():
        return FileResponse(str(file_path))
    # Fall back to index.html
    index_path = PUBLIC_DIR / "index.html"
    if index_path.exists():
        return FileResponse(str(index_path))
    raise HTTPException(status_code=404, detail="Not found")
