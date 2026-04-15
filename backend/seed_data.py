"""
Seed script: Populates the PostgreSQL database with built-in foods
and fitness tips (migrated from the Express server.js).

Usage:  python seed_data.py
"""

from database import engine, SessionLocal, Base
from models import Food, FitnessTip

# ── Built-in Food Database ──────────────────────────────────
BUILTIN_FOODS = [
    # Proteins
    {"name": "Grilled Chicken Breast", "emoji": "🍗", "category": "Protein", "serving": "100g", "calories": 165, "protein": 31, "carbs": 0, "fat": 3.6, "fiber": 0, "vitamin_a": 2, "vitamin_c": 0, "calcium": 15, "iron": 1, "potassium": 256, "sodium": 74},
    {"name": "Salmon Fillet", "emoji": "🐟", "category": "Protein", "serving": "100g", "calories": 208, "protein": 20, "carbs": 0, "fat": 13, "fiber": 0, "vitamin_a": 1, "vitamin_c": 0, "calcium": 12, "iron": 0.8, "potassium": 363, "sodium": 59},
    {"name": "Boiled Eggs", "emoji": "🥚", "category": "Protein", "serving": "2 eggs (100g)", "calories": 155, "protein": 13, "carbs": 1.1, "fat": 11, "fiber": 0, "vitamin_a": 10, "vitamin_c": 0, "calcium": 50, "iron": 1.2, "potassium": 126, "sodium": 124},
    {"name": "Greek Yogurt", "emoji": "🥛", "category": "Protein", "serving": "170g", "calories": 100, "protein": 17, "carbs": 6, "fat": 0.7, "fiber": 0, "vitamin_a": 0, "vitamin_c": 0, "calcium": 187, "iron": 0.1, "potassium": 240, "sodium": 60},
    {"name": "Tofu (Firm)", "emoji": "🧊", "category": "Protein", "serving": "100g", "calories": 144, "protein": 17, "carbs": 3, "fat": 8, "fiber": 2, "vitamin_a": 0, "vitamin_c": 0, "calcium": 350, "iron": 5.4, "potassium": 237, "sodium": 12},
    {"name": "Turkey Breast", "emoji": "🦃", "category": "Protein", "serving": "100g", "calories": 135, "protein": 30, "carbs": 0, "fat": 1, "fiber": 0, "vitamin_a": 0, "vitamin_c": 0, "calcium": 11, "iron": 1.4, "potassium": 293, "sodium": 65},
    {"name": "Shrimp", "emoji": "🦐", "category": "Protein", "serving": "100g", "calories": 99, "protein": 24, "carbs": 0.2, "fat": 0.3, "fiber": 0, "vitamin_a": 2, "vitamin_c": 0, "calcium": 70, "iron": 2.4, "potassium": 264, "sodium": 111},
    {"name": "Lean Beef Steak", "emoji": "🥩", "category": "Protein", "serving": "100g", "calories": 217, "protein": 26, "carbs": 0, "fat": 12, "fiber": 0, "vitamin_a": 0, "vitamin_c": 0, "calcium": 18, "iron": 2.6, "potassium": 318, "sodium": 59},
    {"name": "Cottage Cheese", "emoji": "🧀", "category": "Protein", "serving": "100g", "calories": 98, "protein": 11, "carbs": 3.4, "fat": 4.3, "fiber": 0, "vitamin_a": 3, "vitamin_c": 0, "calcium": 83, "iron": 0.1, "potassium": 104, "sodium": 364},
    {"name": "Tuna (Canned)", "emoji": "🐠", "category": "Protein", "serving": "100g", "calories": 116, "protein": 26, "carbs": 0, "fat": 0.8, "fiber": 0, "vitamin_a": 2, "vitamin_c": 0, "calcium": 11, "iron": 1.3, "potassium": 237, "sodium": 338},
    # Grains & Carbs
    {"name": "Brown Rice", "emoji": "🍚", "category": "Grains", "serving": "100g cooked", "calories": 123, "protein": 2.7, "carbs": 26, "fat": 1, "fiber": 1.8, "vitamin_a": 0, "vitamin_c": 0, "calcium": 10, "iron": 0.5, "potassium": 86, "sodium": 4},
    {"name": "Quinoa", "emoji": "🌾", "category": "Grains", "serving": "100g cooked", "calories": 120, "protein": 4.4, "carbs": 21, "fat": 1.9, "fiber": 2.8, "vitamin_a": 0, "vitamin_c": 0, "calcium": 17, "iron": 1.5, "potassium": 172, "sodium": 7},
    {"name": "Oatmeal", "emoji": "🥣", "category": "Grains", "serving": "100g cooked", "calories": 71, "protein": 2.5, "carbs": 12, "fat": 1.5, "fiber": 1.7, "vitamin_a": 0, "vitamin_c": 0, "calcium": 9, "iron": 1.4, "potassium": 61, "sodium": 4},
    {"name": "Whole Wheat Bread", "emoji": "🍞", "category": "Grains", "serving": "1 slice (28g)", "calories": 69, "protein": 3.6, "carbs": 12, "fat": 1.1, "fiber": 1.9, "vitamin_a": 0, "vitamin_c": 0, "calcium": 36, "iron": 0.7, "potassium": 81, "sodium": 132},
    {"name": "Sweet Potato", "emoji": "🍠", "category": "Grains", "serving": "100g", "calories": 86, "protein": 1.6, "carbs": 20, "fat": 0.1, "fiber": 3, "vitamin_a": 284, "vitamin_c": 2.4, "calcium": 30, "iron": 0.6, "potassium": 337, "sodium": 55},
    {"name": "Pasta (Whole Wheat)", "emoji": "🍝", "category": "Grains", "serving": "100g cooked", "calories": 124, "protein": 5.3, "carbs": 25, "fat": 0.5, "fiber": 3.9, "vitamin_a": 0, "vitamin_c": 0, "calcium": 15, "iron": 1.4, "potassium": 44, "sodium": 3},
    # Fruits
    {"name": "Banana", "emoji": "🍌", "category": "Fruits", "serving": "1 medium (118g)", "calories": 105, "protein": 1.3, "carbs": 27, "fat": 0.4, "fiber": 3.1, "vitamin_a": 1, "vitamin_c": 10, "calcium": 6, "iron": 0.3, "potassium": 422, "sodium": 1},
    {"name": "Apple", "emoji": "🍎", "category": "Fruits", "serving": "1 medium (182g)", "calories": 95, "protein": 0.5, "carbs": 25, "fat": 0.3, "fiber": 4.4, "vitamin_a": 1, "vitamin_c": 8.4, "calcium": 11, "iron": 0.2, "potassium": 195, "sodium": 2},
    {"name": "Blueberries", "emoji": "🫐", "category": "Fruits", "serving": "100g", "calories": 57, "protein": 0.7, "carbs": 14, "fat": 0.3, "fiber": 2.4, "vitamin_a": 1, "vitamin_c": 9.7, "calcium": 6, "iron": 0.3, "potassium": 77, "sodium": 1},
    {"name": "Orange", "emoji": "🍊", "category": "Fruits", "serving": "1 medium (131g)", "calories": 62, "protein": 1.2, "carbs": 15, "fat": 0.2, "fiber": 3.1, "vitamin_a": 4, "vitamin_c": 70, "calcium": 52, "iron": 0.1, "potassium": 237, "sodium": 0},
    {"name": "Avocado", "emoji": "🥑", "category": "Fruits", "serving": "½ fruit (68g)", "calories": 114, "protein": 1.3, "carbs": 6, "fat": 10.5, "fiber": 4.6, "vitamin_a": 1, "vitamin_c": 7, "calcium": 8, "iron": 0.4, "potassium": 345, "sodium": 5},
    {"name": "Strawberries", "emoji": "🍓", "category": "Fruits", "serving": "100g", "calories": 32, "protein": 0.7, "carbs": 7.7, "fat": 0.3, "fiber": 2, "vitamin_a": 0, "vitamin_c": 59, "calcium": 16, "iron": 0.4, "potassium": 153, "sodium": 1},
    {"name": "Mango", "emoji": "🥭", "category": "Fruits", "serving": "100g", "calories": 60, "protein": 0.8, "carbs": 15, "fat": 0.4, "fiber": 1.6, "vitamin_a": 21, "vitamin_c": 36, "calcium": 11, "iron": 0.2, "potassium": 168, "sodium": 1},
    {"name": "Grapes", "emoji": "🍇", "category": "Fruits", "serving": "100g", "calories": 69, "protein": 0.7, "carbs": 18, "fat": 0.2, "fiber": 0.9, "vitamin_a": 1, "vitamin_c": 3.2, "calcium": 10, "iron": 0.4, "potassium": 191, "sodium": 2},
    # Vegetables
    {"name": "Broccoli", "emoji": "🥦", "category": "Vegetables", "serving": "100g", "calories": 34, "protein": 2.8, "carbs": 7, "fat": 0.4, "fiber": 2.6, "vitamin_a": 12, "vitamin_c": 89, "calcium": 47, "iron": 0.7, "potassium": 316, "sodium": 33},
    {"name": "Spinach", "emoji": "🥬", "category": "Vegetables", "serving": "100g", "calories": 23, "protein": 2.9, "carbs": 3.6, "fat": 0.4, "fiber": 2.2, "vitamin_a": 188, "vitamin_c": 28, "calcium": 99, "iron": 2.7, "potassium": 558, "sodium": 79},
    {"name": "Carrot", "emoji": "🥕", "category": "Vegetables", "serving": "100g", "calories": 41, "protein": 0.9, "carbs": 10, "fat": 0.2, "fiber": 2.8, "vitamin_a": 334, "vitamin_c": 6, "calcium": 33, "iron": 0.3, "potassium": 320, "sodium": 69},
    {"name": "Bell Pepper", "emoji": "🫑", "category": "Vegetables", "serving": "100g", "calories": 31, "protein": 1, "carbs": 6, "fat": 0.3, "fiber": 2.1, "vitamin_a": 6, "vitamin_c": 128, "calcium": 7, "iron": 0.4, "potassium": 211, "sodium": 4},
    {"name": "Tomato", "emoji": "🍅", "category": "Vegetables", "serving": "100g", "calories": 18, "protein": 0.9, "carbs": 3.9, "fat": 0.2, "fiber": 1.2, "vitamin_a": 17, "vitamin_c": 14, "calcium": 10, "iron": 0.3, "potassium": 237, "sodium": 5},
    {"name": "Kale", "emoji": "🥗", "category": "Vegetables", "serving": "100g", "calories": 49, "protein": 4.3, "carbs": 9, "fat": 0.9, "fiber": 3.6, "vitamin_a": 241, "vitamin_c": 120, "calcium": 150, "iron": 1.5, "potassium": 491, "sodium": 38},
    {"name": "Cucumber", "emoji": "🥒", "category": "Vegetables", "serving": "100g", "calories": 15, "protein": 0.7, "carbs": 3.6, "fat": 0.1, "fiber": 0.5, "vitamin_a": 2, "vitamin_c": 2.8, "calcium": 16, "iron": 0.3, "potassium": 147, "sodium": 2},
    {"name": "Mushrooms", "emoji": "🍄", "category": "Vegetables", "serving": "100g", "calories": 22, "protein": 3.1, "carbs": 3.3, "fat": 0.3, "fiber": 1, "vitamin_a": 0, "vitamin_c": 2.1, "calcium": 3, "iron": 0.5, "potassium": 318, "sodium": 5},
    # Nuts & Seeds
    {"name": "Almonds", "emoji": "🌰", "category": "Nuts", "serving": "28g (1 oz)", "calories": 164, "protein": 6, "carbs": 6, "fat": 14, "fiber": 3.5, "vitamin_a": 0, "vitamin_c": 0, "calcium": 76, "iron": 1, "potassium": 208, "sodium": 0},
    {"name": "Walnuts", "emoji": "🥜", "category": "Nuts", "serving": "28g (1 oz)", "calories": 185, "protein": 4.3, "carbs": 3.9, "fat": 18.5, "fiber": 1.9, "vitamin_a": 0, "vitamin_c": 0, "calcium": 28, "iron": 0.8, "potassium": 125, "sodium": 1},
    {"name": "Chia Seeds", "emoji": "🫘", "category": "Nuts", "serving": "28g (1 oz)", "calories": 138, "protein": 4.7, "carbs": 12, "fat": 8.7, "fiber": 9.8, "vitamin_a": 0, "vitamin_c": 0, "calcium": 177, "iron": 2.2, "potassium": 115, "sodium": 5},
    {"name": "Peanut Butter", "emoji": "🥜", "category": "Nuts", "serving": "2 tbsp (32g)", "calories": 191, "protein": 7, "carbs": 7, "fat": 16, "fiber": 1.6, "vitamin_a": 0, "vitamin_c": 0, "calcium": 17, "iron": 0.6, "potassium": 189, "sodium": 136},
    {"name": "Flaxseeds", "emoji": "🫘", "category": "Nuts", "serving": "1 tbsp (10g)", "calories": 55, "protein": 1.9, "carbs": 3, "fat": 4.3, "fiber": 2.8, "vitamin_a": 0, "vitamin_c": 0, "calcium": 26, "iron": 0.6, "potassium": 84, "sodium": 3},
    # Dairy
    {"name": "Whole Milk", "emoji": "🥛", "category": "Dairy", "serving": "240ml (1 cup)", "calories": 149, "protein": 8, "carbs": 12, "fat": 8, "fiber": 0, "vitamin_a": 5, "vitamin_c": 0, "calcium": 276, "iron": 0.1, "potassium": 322, "sodium": 105},
    {"name": "Cheddar Cheese", "emoji": "🧀", "category": "Dairy", "serving": "28g", "calories": 113, "protein": 7, "carbs": 0.4, "fat": 9.3, "fiber": 0, "vitamin_a": 6, "vitamin_c": 0, "calcium": 200, "iron": 0.2, "potassium": 28, "sodium": 174},
    {"name": "Whey Protein", "emoji": "🥤", "category": "Dairy", "serving": "1 scoop (30g)", "calories": 120, "protein": 24, "carbs": 3, "fat": 1.5, "fiber": 0, "vitamin_a": 0, "vitamin_c": 0, "calcium": 100, "iron": 0.5, "potassium": 160, "sodium": 80},
    # Legumes
    {"name": "Lentils", "emoji": "🫘", "category": "Legumes", "serving": "100g cooked", "calories": 116, "protein": 9, "carbs": 20, "fat": 0.4, "fiber": 7.9, "vitamin_a": 0, "vitamin_c": 1.5, "calcium": 19, "iron": 3.3, "potassium": 369, "sodium": 2},
    {"name": "Black Beans", "emoji": "🫘", "category": "Legumes", "serving": "100g cooked", "calories": 132, "protein": 8.9, "carbs": 24, "fat": 0.5, "fiber": 8.7, "vitamin_a": 0, "vitamin_c": 0, "calcium": 27, "iron": 2.1, "potassium": 355, "sodium": 1},
    {"name": "Chickpeas", "emoji": "🫘", "category": "Legumes", "serving": "100g cooked", "calories": 164, "protein": 8.9, "carbs": 27, "fat": 2.6, "fiber": 7.6, "vitamin_a": 1, "vitamin_c": 1.3, "calcium": 49, "iron": 2.9, "potassium": 291, "sodium": 7},
    {"name": "Edamame", "emoji": "🫛", "category": "Legumes", "serving": "100g", "calories": 121, "protein": 11, "carbs": 9, "fat": 5, "fiber": 5, "vitamin_a": 1, "vitamin_c": 6, "calcium": 63, "iron": 2.3, "potassium": 436, "sodium": 6},
    # Other / Common
    {"name": "White Rice", "emoji": "🍚", "category": "Grains", "serving": "100g cooked", "calories": 130, "protein": 2.7, "carbs": 28, "fat": 0.3, "fiber": 0.4, "vitamin_a": 0, "vitamin_c": 0, "calcium": 10, "iron": 0.2, "potassium": 35, "sodium": 1},
    {"name": "Honey", "emoji": "🍯", "category": "Other", "serving": "1 tbsp (21g)", "calories": 64, "protein": 0.1, "carbs": 17, "fat": 0, "fiber": 0, "vitamin_a": 0, "vitamin_c": 0, "calcium": 1, "iron": 0.1, "potassium": 11, "sodium": 1},
    {"name": "Olive Oil", "emoji": "🫒", "category": "Fats", "serving": "1 tbsp (14g)", "calories": 119, "protein": 0, "carbs": 0, "fat": 14, "fiber": 0, "vitamin_a": 0, "vitamin_c": 0, "calcium": 0, "iron": 0.1, "potassium": 0, "sodium": 0},
    {"name": "Dark Chocolate (70%)", "emoji": "🍫", "category": "Other", "serving": "28g", "calories": 170, "protein": 2.2, "carbs": 13, "fat": 12, "fiber": 3.1, "vitamin_a": 0, "vitamin_c": 0, "calcium": 21, "iron": 3.3, "potassium": 203, "sodium": 6},
    {"name": "Mixed Salad", "emoji": "🥗", "category": "Vegetables", "serving": "150g", "calories": 25, "protein": 1.8, "carbs": 4, "fat": 0.3, "fiber": 2.5, "vitamin_a": 85, "vitamin_c": 15, "calcium": 45, "iron": 1.2, "potassium": 280, "sodium": 25},
    {"name": "Protein Bar", "emoji": "🍫", "category": "Other", "serving": "1 bar (60g)", "calories": 220, "protein": 20, "carbs": 25, "fat": 7, "fiber": 3, "vitamin_a": 10, "vitamin_c": 0, "calcium": 200, "iron": 2.7, "potassium": 180, "sodium": 160},
    {"name": "Coconut Water", "emoji": "🥥", "category": "Beverages", "serving": "240ml", "calories": 46, "protein": 1.7, "carbs": 9, "fat": 0.5, "fiber": 2.6, "vitamin_a": 0, "vitamin_c": 2.4, "calcium": 58, "iron": 0.7, "potassium": 600, "sodium": 252},
    {"name": "Green Tea", "emoji": "🍵", "category": "Beverages", "serving": "240ml", "calories": 2, "protein": 0.5, "carbs": 0, "fat": 0, "fiber": 0, "vitamin_a": 0, "vitamin_c": 0, "calcium": 0, "iron": 0, "potassium": 20, "sodium": 0},
    {"name": "Paneer", "emoji": "🧀", "category": "Dairy", "serving": "100g", "calories": 265, "protein": 18, "carbs": 1.2, "fat": 21, "fiber": 0, "vitamin_a": 4, "vitamin_c": 0, "calcium": 480, "iron": 0.2, "potassium": 100, "sodium": 18},
    {"name": "Dal (Cooked Lentil Soup)", "emoji": "🍲", "category": "Legumes", "serving": "100g", "calories": 104, "protein": 7, "carbs": 15, "fat": 1.8, "fiber": 4, "vitamin_a": 2, "vitamin_c": 1, "calcium": 20, "iron": 2.5, "potassium": 260, "sodium": 240},
    {"name": "Chapati / Roti", "emoji": "🫓", "category": "Grains", "serving": "1 piece (40g)", "calories": 104, "protein": 3.5, "carbs": 18, "fat": 2.5, "fiber": 2, "vitamin_a": 0, "vitamin_c": 0, "calcium": 10, "iron": 1, "potassium": 60, "sodium": 120},
]

# ── Fitness Tips ────────────────────────────────────────────
BUILTIN_TIPS = [
    {"icon": "💧", "title": "Stay Hydrated", "description": "Drink at least 3-4 liters of water daily. Dehydration can reduce performance by up to 25%. Add electrolytes during intense workouts.", "color": "#00b4d8"},
    {"icon": "⏰", "title": "Meal Timing Matters", "description": "Eat a protein-rich meal within 30-60 minutes post-workout to maximize muscle protein synthesis. Aim for 20-40g of protein.", "color": "#00d4aa"},
    {"icon": "🏋️", "title": "Pre-Workout Fuel", "description": "Consume complex carbs 2-3 hours before training. Quick options: banana with peanut butter or oatmeal with berries for sustained energy.", "color": "#ff8c42"},
    {"icon": "🥗", "title": "Eat the Rainbow", "description": "Include 5+ colors of fruits and vegetables daily. Each color provides unique phytonutrients and antioxidants essential for recovery.", "color": "#a855f7"},
    {"icon": "😴", "title": "Sleep & Recovery", "description": "Aim for 7-9 hours of sleep. Growth hormone peaks during deep sleep, which is critical for muscle repair and fat metabolism.", "color": "#ff6b9d"},
    {"icon": "🔄", "title": "Progressive Overload", "description": "Increase protein intake proportionally as training intensity rises. Aim for 1.6-2.2g/kg bodyweight for muscle-building phases.", "color": "#fbbf24"},
    {"icon": "🧠", "title": "Mindful Eating", "description": "Eat slowly and without distractions. It takes ~20 minutes for your brain to register fullness. This prevents overeating by up to 30%.", "color": "#06d6a0"},
    {"icon": "🫙", "title": "Meal Prep Weekly", "description": "Prepare meals in advance to stay consistent with nutrition goals. Batch-cook proteins, grains, and pre-cut vegetables every Sunday.", "color": "#4cc9f0"},
]


def seed():
    """Create tables and insert seed data if the database is empty."""
    print("🔧 Creating database tables...")
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        # Seed foods only if the table is empty
        existing_foods = db.query(Food).count()
        if existing_foods == 0:
            print(f"🌱 Seeding {len(BUILTIN_FOODS)} built-in foods...")
            for fd in BUILTIN_FOODS:
                food = Food(
                    name=fd["name"],
                    emoji=fd["emoji"],
                    category=fd["category"],
                    serving=fd["serving"],
                    calories=fd["calories"],
                    protein=fd["protein"],
                    carbs=fd["carbs"],
                    fat=fd["fat"],
                    fiber=fd["fiber"],
                    vitamin_a=fd["vitamin_a"],
                    vitamin_c=fd["vitamin_c"],
                    calcium=fd["calcium"],
                    iron=fd["iron"],
                    potassium=fd["potassium"],
                    sodium=fd["sodium"],
                    is_custom=False,
                )
                db.add(food)
            db.commit()
            print("✅ Foods seeded successfully!")
        else:
            print(f"ℹ️  Foods table already has {existing_foods} entries – skipping.")

        # Seed fitness tips only if empty
        existing_tips = db.query(FitnessTip).count()
        if existing_tips == 0:
            print(f"🌱 Seeding {len(BUILTIN_TIPS)} fitness tips...")
            for tip in BUILTIN_TIPS:
                db.add(FitnessTip(**tip))
            db.commit()
            print("✅ Tips seeded successfully!")
        else:
            print(f"ℹ️  Tips table already has {existing_tips} entries – skipping.")

        print("\n🎉 Database seeding complete!")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
