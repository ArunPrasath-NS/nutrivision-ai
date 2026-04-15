/*  =========================================================
    NutriVision AI – Express Server
    Intelligent Nutrition Analyzer for Fitness Optimization
    ========================================================= */

const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ──────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── Data Persistence ───────────────────────────────────────
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'user-data.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ meals: {}, profile: null, customFoods: [] }, null, 2));
  }
}

// ── Helper: Get All Foods (built-in + custom) ─────────────
function getAllFoods() {
  const data = readData();
  const customFoods = data.customFoods || [];
  return [...FOOD_DATABASE, ...customFoods];
}

function readData() {
  ensureDataDir();
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeData(data) {
  ensureDataDir();
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// ── Food Database ──────────────────────────────────────────
const FOOD_DATABASE = [
  // ── Proteins ──
  { id: 1,  name: "Grilled Chicken Breast",  emoji: "🍗", category: "Protein", serving: "100g", calories: 165, protein: 31, carbs: 0,   fat: 3.6,  fiber: 0,   vitaminA: 2,  vitaminC: 0,  calcium: 15,  iron: 1,   potassium: 256, sodium: 74   },
  { id: 2,  name: "Salmon Fillet",           emoji: "🐟", category: "Protein", serving: "100g", calories: 208, protein: 20, carbs: 0,   fat: 13,   fiber: 0,   vitaminA: 1,  vitaminC: 0,  calcium: 12,  iron: 0.8, potassium: 363, sodium: 59   },
  { id: 3,  name: "Boiled Eggs",             emoji: "🥚", category: "Protein", serving: "2 eggs (100g)", calories: 155, protein: 13, carbs: 1.1, fat: 11,   fiber: 0,   vitaminA: 10, vitaminC: 0,  calcium: 50,  iron: 1.2, potassium: 126, sodium: 124  },
  { id: 4,  name: "Greek Yogurt",            emoji: "🥛", category: "Protein", serving: "170g", calories: 100, protein: 17, carbs: 6,   fat: 0.7,  fiber: 0,   vitaminA: 0,  vitaminC: 0,  calcium: 187, iron: 0.1, potassium: 240, sodium: 60   },
  { id: 5,  name: "Tofu (Firm)",             emoji: "🧊", category: "Protein", serving: "100g", calories: 144, protein: 17, carbs: 3,   fat: 8,    fiber: 2,   vitaminA: 0,  vitaminC: 0,  calcium: 350, iron: 5.4, potassium: 237, sodium: 12   },
  { id: 6,  name: "Turkey Breast",           emoji: "🦃", category: "Protein", serving: "100g", calories: 135, protein: 30, carbs: 0,   fat: 1,    fiber: 0,   vitaminA: 0,  vitaminC: 0,  calcium: 11,  iron: 1.4, potassium: 293, sodium: 65   },
  { id: 7,  name: "Shrimp",                  emoji: "🦐", category: "Protein", serving: "100g", calories: 99,  protein: 24, carbs: 0.2, fat: 0.3,  fiber: 0,   vitaminA: 2,  vitaminC: 0,  calcium: 70,  iron: 2.4, potassium: 264, sodium: 111  },
  { id: 8,  name: "Lean Beef Steak",         emoji: "🥩", category: "Protein", serving: "100g", calories: 217, protein: 26, carbs: 0,   fat: 12,   fiber: 0,   vitaminA: 0,  vitaminC: 0,  calcium: 18,  iron: 2.6, potassium: 318, sodium: 59   },
  { id: 9,  name: "Cottage Cheese",          emoji: "🧀", category: "Protein", serving: "100g", calories: 98,  protein: 11, carbs: 3.4, fat: 4.3,  fiber: 0,   vitaminA: 3,  vitaminC: 0,  calcium: 83,  iron: 0.1, potassium: 104, sodium: 364  },
  { id: 10, name: "Tuna (Canned)",           emoji: "🐠", category: "Protein", serving: "100g", calories: 116, protein: 26, carbs: 0,   fat: 0.8,  fiber: 0,   vitaminA: 2,  vitaminC: 0,  calcium: 11,  iron: 1.3, potassium: 237, sodium: 338  },

  // ── Grains & Carbs ──
  { id: 11, name: "Brown Rice",              emoji: "🍚", category: "Grains",  serving: "100g cooked", calories: 123, protein: 2.7, carbs: 26,  fat: 1,    fiber: 1.8, vitaminA: 0,  vitaminC: 0,  calcium: 10,  iron: 0.5, potassium: 86,  sodium: 4    },
  { id: 12, name: "Quinoa",                  emoji: "🌾", category: "Grains",  serving: "100g cooked", calories: 120, protein: 4.4, carbs: 21,  fat: 1.9,  fiber: 2.8, vitaminA: 0,  vitaminC: 0,  calcium: 17,  iron: 1.5, potassium: 172, sodium: 7    },
  { id: 13, name: "Oatmeal",                 emoji: "🥣", category: "Grains",  serving: "100g cooked", calories: 71,  protein: 2.5, carbs: 12,  fat: 1.5,  fiber: 1.7, vitaminA: 0,  vitaminC: 0,  calcium: 9,   iron: 1.4, potassium: 61,  sodium: 4    },
  { id: 14, name: "Whole Wheat Bread",       emoji: "🍞", category: "Grains",  serving: "1 slice (28g)", calories: 69, protein: 3.6, carbs: 12,  fat: 1.1,  fiber: 1.9, vitaminA: 0,  vitaminC: 0,  calcium: 36,  iron: 0.7, potassium: 81,  sodium: 132  },
  { id: 15, name: "Sweet Potato",            emoji: "🍠", category: "Grains",  serving: "100g",        calories: 86,  protein: 1.6, carbs: 20,  fat: 0.1,  fiber: 3,   vitaminA: 284,vitaminC: 2.4,calcium: 30,  iron: 0.6, potassium: 337, sodium: 55   },
  { id: 16, name: "Pasta (Whole Wheat)",     emoji: "🍝", category: "Grains",  serving: "100g cooked", calories: 124, protein: 5.3, carbs: 25,  fat: 0.5,  fiber: 3.9, vitaminA: 0,  vitaminC: 0,  calcium: 15,  iron: 1.4, potassium: 44,  sodium: 3    },

  // ── Fruits ──
  { id: 17, name: "Banana",                  emoji: "🍌", category: "Fruits",  serving: "1 medium (118g)", calories: 105, protein: 1.3, carbs: 27,  fat: 0.4,  fiber: 3.1, vitaminA: 1,  vitaminC: 10, calcium: 6,   iron: 0.3, potassium: 422, sodium: 1    },
  { id: 18, name: "Apple",                   emoji: "🍎", category: "Fruits",  serving: "1 medium (182g)", calories: 95,  protein: 0.5, carbs: 25,  fat: 0.3,  fiber: 4.4, vitaminA: 1,  vitaminC: 8.4,calcium: 11,  iron: 0.2, potassium: 195, sodium: 2    },
  { id: 19, name: "Blueberries",             emoji: "🫐", category: "Fruits",  serving: "100g",        calories: 57,  protein: 0.7, carbs: 14,  fat: 0.3,  fiber: 2.4, vitaminA: 1,  vitaminC: 9.7,calcium: 6,   iron: 0.3, potassium: 77,  sodium: 1    },
  { id: 20, name: "Orange",                  emoji: "🍊", category: "Fruits",  serving: "1 medium (131g)", calories: 62,  protein: 1.2, carbs: 15,  fat: 0.2,  fiber: 3.1, vitaminA: 4,  vitaminC: 70, calcium: 52,  iron: 0.1, potassium: 237, sodium: 0    },
  { id: 21, name: "Avocado",                 emoji: "🥑", category: "Fruits",  serving: "½ fruit (68g)",  calories: 114, protein: 1.3, carbs: 6,   fat: 10.5, fiber: 4.6, vitaminA: 1,  vitaminC: 7,  calcium: 8,   iron: 0.4, potassium: 345, sodium: 5    },
  { id: 22, name: "Strawberries",            emoji: "🍓", category: "Fruits",  serving: "100g",        calories: 32,  protein: 0.7, carbs: 7.7, fat: 0.3,  fiber: 2,   vitaminA: 0,  vitaminC: 59, calcium: 16,  iron: 0.4, potassium: 153, sodium: 1    },
  { id: 23, name: "Mango",                   emoji: "🥭", category: "Fruits",  serving: "100g",        calories: 60,  protein: 0.8, carbs: 15,  fat: 0.4,  fiber: 1.6, vitaminA: 21, vitaminC: 36, calcium: 11,  iron: 0.2, potassium: 168, sodium: 1    },
  { id: 24, name: "Grapes",                  emoji: "🍇", category: "Fruits",  serving: "100g",        calories: 69,  protein: 0.7, carbs: 18,  fat: 0.2,  fiber: 0.9, vitaminA: 1,  vitaminC: 3.2,calcium: 10,  iron: 0.4, potassium: 191, sodium: 2    },

  // ── Vegetables ──
  { id: 25, name: "Broccoli",                emoji: "🥦", category: "Vegetables", serving: "100g", calories: 34,  protein: 2.8, carbs: 7,   fat: 0.4,  fiber: 2.6, vitaminA: 12, vitaminC: 89, calcium: 47,  iron: 0.7, potassium: 316, sodium: 33   },
  { id: 26, name: "Spinach",                 emoji: "🥬", category: "Vegetables", serving: "100g", calories: 23,  protein: 2.9, carbs: 3.6, fat: 0.4,  fiber: 2.2, vitaminA: 188,vitaminC: 28, calcium: 99,  iron: 2.7, potassium: 558, sodium: 79   },
  { id: 27, name: "Carrot",                  emoji: "🥕", category: "Vegetables", serving: "100g", calories: 41,  protein: 0.9, carbs: 10,  fat: 0.2,  fiber: 2.8, vitaminA: 334,vitaminC: 6,  calcium: 33,  iron: 0.3, potassium: 320, sodium: 69   },
  { id: 28, name: "Bell Pepper",             emoji: "🫑", category: "Vegetables", serving: "100g", calories: 31,  protein: 1,   carbs: 6,   fat: 0.3,  fiber: 2.1, vitaminA: 6,  vitaminC: 128,calcium: 7,   iron: 0.4, potassium: 211, sodium: 4    },
  { id: 29, name: "Tomato",                  emoji: "🍅", category: "Vegetables", serving: "100g", calories: 18,  protein: 0.9, carbs: 3.9, fat: 0.2,  fiber: 1.2, vitaminA: 17, vitaminC: 14, calcium: 10,  iron: 0.3, potassium: 237, sodium: 5    },
  { id: 30, name: "Kale",                    emoji: "🥗", category: "Vegetables", serving: "100g", calories: 49,  protein: 4.3, carbs: 9,   fat: 0.9,  fiber: 3.6, vitaminA: 241,vitaminC: 120,calcium: 150, iron: 1.5, potassium: 491, sodium: 38   },
  { id: 31, name: "Cucumber",                emoji: "🥒", category: "Vegetables", serving: "100g", calories: 15,  protein: 0.7, carbs: 3.6, fat: 0.1,  fiber: 0.5, vitaminA: 2,  vitaminC: 2.8,calcium: 16,  iron: 0.3, potassium: 147, sodium: 2    },
  { id: 32, name: "Mushrooms",               emoji: "🍄", category: "Vegetables", serving: "100g", calories: 22,  protein: 3.1, carbs: 3.3, fat: 0.3,  fiber: 1,   vitaminA: 0,  vitaminC: 2.1,calcium: 3,   iron: 0.5, potassium: 318, sodium: 5    },

  // ── Nuts & Seeds ──
  { id: 33, name: "Almonds",                 emoji: "🌰", category: "Nuts",    serving: "28g (1 oz)",  calories: 164, protein: 6,   carbs: 6,   fat: 14,   fiber: 3.5, vitaminA: 0,  vitaminC: 0,  calcium: 76,  iron: 1,   potassium: 208, sodium: 0    },
  { id: 34, name: "Walnuts",                 emoji: "🥜", category: "Nuts",    serving: "28g (1 oz)",  calories: 185, protein: 4.3, carbs: 3.9, fat: 18.5, fiber: 1.9, vitaminA: 0,  vitaminC: 0,  calcium: 28,  iron: 0.8, potassium: 125, sodium: 1    },
  { id: 35, name: "Chia Seeds",              emoji: "🫘", category: "Nuts",    serving: "28g (1 oz)",  calories: 138, protein: 4.7, carbs: 12,  fat: 8.7,  fiber: 9.8, vitaminA: 0,  vitaminC: 0,  calcium: 177, iron: 2.2, potassium: 115, sodium: 5    },
  { id: 36, name: "Peanut Butter",           emoji: "🥜", category: "Nuts",    serving: "2 tbsp (32g)",calories: 191, protein: 7,   carbs: 7,   fat: 16,   fiber: 1.6, vitaminA: 0,  vitaminC: 0,  calcium: 17,  iron: 0.6, potassium: 189, sodium: 136  },
  { id: 37, name: "Flaxseeds",               emoji: "🫘", category: "Nuts",    serving: "1 tbsp (10g)",calories: 55,  protein: 1.9, carbs: 3,   fat: 4.3,  fiber: 2.8, vitaminA: 0,  vitaminC: 0,  calcium: 26,  iron: 0.6, potassium: 84,  sodium: 3    },

  // ── Dairy ──
  { id: 38, name: "Whole Milk",              emoji: "🥛", category: "Dairy",   serving: "240ml (1 cup)",calories: 149, protein: 8,   carbs: 12,  fat: 8,    fiber: 0,   vitaminA: 5,  vitaminC: 0,  calcium: 276, iron: 0.1, potassium: 322, sodium: 105  },
  { id: 39, name: "Cheddar Cheese",          emoji: "🧀", category: "Dairy",   serving: "28g",         calories: 113, protein: 7,   carbs: 0.4, fat: 9.3,  fiber: 0,   vitaminA: 6,  vitaminC: 0,  calcium: 200, iron: 0.2, potassium: 28,  sodium: 174  },
  { id: 40, name: "Whey Protein",            emoji: "🥤", category: "Dairy",   serving: "1 scoop (30g)",calories: 120, protein: 24,  carbs: 3,   fat: 1.5,  fiber: 0,   vitaminA: 0,  vitaminC: 0,  calcium: 100, iron: 0.5, potassium: 160, sodium: 80   },

  // ── Legumes ──
  { id: 41, name: "Lentils",                 emoji: "🫘", category: "Legumes", serving: "100g cooked", calories: 116, protein: 9,   carbs: 20,  fat: 0.4,  fiber: 7.9, vitaminA: 0,  vitaminC: 1.5,calcium: 19,  iron: 3.3, potassium: 369, sodium: 2    },
  { id: 42, name: "Black Beans",             emoji: "🫘", category: "Legumes", serving: "100g cooked", calories: 132, protein: 8.9, carbs: 24,  fat: 0.5,  fiber: 8.7, vitaminA: 0,  vitaminC: 0,  calcium: 27,  iron: 2.1, potassium: 355, sodium: 1    },
  { id: 43, name: "Chickpeas",               emoji: "🫘", category: "Legumes", serving: "100g cooked", calories: 164, protein: 8.9, carbs: 27,  fat: 2.6,  fiber: 7.6, vitaminA: 1,  vitaminC: 1.3,calcium: 49,  iron: 2.9, potassium: 291, sodium: 7    },
  { id: 44, name: "Edamame",                 emoji: "🫛", category: "Legumes", serving: "100g",        calories: 121, protein: 11,  carbs: 9,   fat: 5,    fiber: 5,   vitaminA: 1,  vitaminC: 6,  calcium: 63,  iron: 2.3, potassium: 436, sodium: 6    },

  // ── Ready Meals / Common ──
  { id: 45, name: "White Rice",              emoji: "🍚", category: "Grains",  serving: "100g cooked", calories: 130, protein: 2.7, carbs: 28,  fat: 0.3,  fiber: 0.4, vitaminA: 0,  vitaminC: 0,  calcium: 10,  iron: 0.2, potassium: 35,  sodium: 1    },
  { id: 46, name: "Honey",                   emoji: "🍯", category: "Other",   serving: "1 tbsp (21g)",calories: 64,  protein: 0.1, carbs: 17,  fat: 0,    fiber: 0,   vitaminA: 0,  vitaminC: 0,  calcium: 1,   iron: 0.1, potassium: 11,  sodium: 1    },
  { id: 47, name: "Olive Oil",               emoji: "🫒", category: "Fats",    serving: "1 tbsp (14g)",calories: 119, protein: 0,   carbs: 0,   fat: 14,   fiber: 0,   vitaminA: 0,  vitaminC: 0,  calcium: 0,   iron: 0.1, potassium: 0,   sodium: 0    },
  { id: 48, name: "Dark Chocolate (70%)",    emoji: "🍫", category: "Other",   serving: "28g",         calories: 170, protein: 2.2, carbs: 13,  fat: 12,   fiber: 3.1, vitaminA: 0,  vitaminC: 0,  calcium: 21,  iron: 3.3, potassium: 203, sodium: 6    },
  { id: 49, name: "Mixed Salad",             emoji: "🥗", category: "Vegetables", serving: "150g",     calories: 25,  protein: 1.8, carbs: 4,   fat: 0.3,  fiber: 2.5, vitaminA: 85, vitaminC: 15, calcium: 45,  iron: 1.2, potassium: 280, sodium: 25   },
  { id: 50, name: "Protein Bar",             emoji: "🍫", category: "Other",   serving: "1 bar (60g)", calories: 220, protein: 20,  carbs: 25,  fat: 7,    fiber: 3,   vitaminA: 10, vitaminC: 0,  calcium: 200, iron: 2.7, potassium: 180, sodium: 160  },
  { id: 51, name: "Coconut Water",           emoji: "🥥", category: "Beverages", serving: "240ml",     calories: 46,  protein: 1.7, carbs: 9,   fat: 0.5,  fiber: 2.6, vitaminA: 0,  vitaminC: 2.4,calcium: 58,  iron: 0.7, potassium: 600, sodium: 252  },
  { id: 52, name: "Green Tea",               emoji: "🍵", category: "Beverages", serving: "240ml",     calories: 2,   protein: 0.5, carbs: 0,   fat: 0,    fiber: 0,   vitaminA: 0,  vitaminC: 0,  calcium: 0,   iron: 0,   potassium: 20,  sodium: 0    },
  { id: 53, name: "Paneer",                  emoji: "🧀", category: "Dairy",   serving: "100g",        calories: 265, protein: 18,  carbs: 1.2, fat: 21,   fiber: 0,   vitaminA: 4,  vitaminC: 0,  calcium: 480, iron: 0.2, potassium: 100, sodium: 18   },
  { id: 54, name: "Dal (Cooked Lentil Soup)",emoji: "🍲", category: "Legumes", serving: "100g",        calories: 104, protein: 7,   carbs: 15,  fat: 1.8,  fiber: 4,   vitaminA: 2,  vitaminC: 1,  calcium: 20,  iron: 2.5, potassium: 260, sodium: 240  },
  { id: 55, name: "Chapati / Roti",          emoji: "🫓", category: "Grains",  serving: "1 piece (40g)",calories: 104, protein: 3.5, carbs: 18,  fat: 2.5,  fiber: 2,   vitaminA: 0,  vitaminC: 0,  calcium: 10,  iron: 1,   potassium: 60,  sodium: 120  },
];

// ── Fitness Tips ───────────────────────────────────────────
const FITNESS_TIPS = [
  {
    id: 1,
    icon: "💧",
    title: "Stay Hydrated",
    description: "Drink at least 3-4 liters of water daily. Dehydration can reduce performance by up to 25%. Add electrolytes during intense workouts.",
    color: "#00b4d8"
  },
  {
    id: 2,
    icon: "⏰",
    title: "Meal Timing Matters",
    description: "Eat a protein-rich meal within 30-60 minutes post-workout to maximize muscle protein synthesis. Aim for 20-40g of protein.",
    color: "#00d4aa"
  },
  {
    id: 3,
    icon: "🏋️",
    title: "Pre-Workout Fuel",
    description: "Consume complex carbs 2-3 hours before training. Quick options: banana with peanut butter or oatmeal with berries for sustained energy.",
    color: "#ff8c42"
  },
  {
    id: 4,
    icon: "🥗",
    title: "Eat the Rainbow",
    description: "Include 5+ colors of fruits and vegetables daily. Each color provides unique phytonutrients and antioxidants essential for recovery.",
    color: "#a855f7"
  },
  {
    id: 5,
    icon: "😴",
    title: "Sleep & Recovery",
    description: "Aim for 7-9 hours of sleep. Growth hormone peaks during deep sleep, which is critical for muscle repair and fat metabolism.",
    color: "#ff6b9d"
  },
  {
    id: 6,
    icon: "🔄",
    title: "Progressive Overload",
    description: "Increase protein intake proportionally as training intensity rises. Aim for 1.6-2.2g/kg bodyweight for muscle-building phases.",
    color: "#fbbf24"
  },
  {
    id: 7,
    icon: "🧠",
    title: "Mindful Eating",
    description: "Eat slowly and without distractions. It takes ~20 minutes for your brain to register fullness. This prevents overeating by up to 30%.",
    color: "#06d6a0"
  },
  {
    id: 8,
    icon: "🫙",
    title: "Meal Prep Weekly",
    description: "Prepare meals in advance to stay consistent with nutrition goals. Batch-cook proteins, grains, and pre-cut vegetables every Sunday.",
    color: "#4cc9f0"
  }
];

// ═══════════════════════════════════════════════════════════
// API ROUTES
// ═══════════════════════════════════════════════════════════

// ── GET /api/foods  – Search / List Foods ──────────────────
app.get('/api/foods', (req, res) => {
  const query = (req.query.q || '').toLowerCase().trim();
  const category = (req.query.category || '').toLowerCase().trim();
  const source = (req.query.source || '').toLowerCase().trim(); // 'custom' or 'builtin'
  let results = getAllFoods();

  if (source === 'custom') {
    const data = readData();
    results = data.customFoods || [];
  } else if (source === 'builtin') {
    results = FOOD_DATABASE;
  }

  if (query) {
    results = results.filter(f =>
      f.name.toLowerCase().includes(query) ||
      f.category.toLowerCase().includes(query)
    );
  }
  if (category) {
    results = results.filter(f => f.category.toLowerCase() === category);
  }

  res.json({ success: true, count: results.length, foods: results });
});

// ── GET /api/foods/:id  – Get Single Food ──────────────────
app.get('/api/foods/:id', (req, res) => {
  const allFoods = getAllFoods();
  const food = allFoods.find(f => f.id === parseInt(req.params.id));
  if (!food) return res.status(404).json({ success: false, error: 'Food not found' });
  res.json({ success: true, food });
});

// ── POST /api/foods  – Add Custom Food ─────────────────────
app.post('/api/foods', (req, res) => {
  const { name, emoji, category, serving, calories, protein, carbs, fat, fiber, vitaminA, vitaminC, calcium, iron, potassium, sodium } = req.body;

  if (!name || calories === undefined || protein === undefined || carbs === undefined || fat === undefined) {
    return res.status(400).json({ success: false, error: 'Required fields: name, calories, protein, carbs, fat' });
  }

  const data = readData();
  if (!data.customFoods) data.customFoods = [];

  const allFoods = getAllFoods();
  const maxId = allFoods.reduce((max, f) => Math.max(max, f.id), 0);

  const newFood = {
    id: maxId + 1,
    name: name.trim(),
    emoji: emoji || '🍽️',
    category: category || 'Custom',
    serving: serving || '100g',
    calories: parseFloat(calories) || 0,
    protein: parseFloat(protein) || 0,
    carbs: parseFloat(carbs) || 0,
    fat: parseFloat(fat) || 0,
    fiber: parseFloat(fiber) || 0,
    vitaminA: parseFloat(vitaminA) || 0,
    vitaminC: parseFloat(vitaminC) || 0,
    calcium: parseFloat(calcium) || 0,
    iron: parseFloat(iron) || 0,
    potassium: parseFloat(potassium) || 0,
    sodium: parseFloat(sodium) || 0,
    isCustom: true,
    createdAt: new Date().toISOString()
  };

  data.customFoods.push(newFood);
  writeData(data);

  res.json({ success: true, food: newFood });
});

// ── DELETE /api/foods/:id  – Delete Custom Food ────────────
app.delete('/api/foods/:id', (req, res) => {
  const foodId = parseInt(req.params.id);
  const builtIn = FOOD_DATABASE.find(f => f.id === foodId);
  if (builtIn) return res.status(400).json({ success: false, error: 'Cannot delete built-in foods' });

  const data = readData();
  if (!data.customFoods) data.customFoods = [];
  const idx = data.customFoods.findIndex(f => f.id === foodId);
  if (idx === -1) return res.status(404).json({ success: false, error: 'Custom food not found' });

  data.customFoods.splice(idx, 1);
  writeData(data);
  res.json({ success: true, message: 'Food deleted' });
});

// ── POST /api/foods/import  – Bulk Import (CSV) ───────────
app.post('/api/foods/import', (req, res) => {
  const { csvData } = req.body;
  if (!csvData || typeof csvData !== 'string') {
    return res.status(400).json({ success: false, error: 'csvData string is required. Format: name,calories,protein,carbs,fat (one food per line, first line = header)' });
  }

  const lines = csvData.trim().split('\n');
  if (lines.length < 2) {
    return res.status(400).json({ success: false, error: 'CSV must have a header row and at least one data row' });
  }

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const nameIdx = headers.indexOf('name');
  const calIdx = headers.findIndex(h => h.includes('calor'));
  const proIdx = headers.findIndex(h => h.includes('protein'));
  const carbIdx = headers.findIndex(h => h.includes('carb'));
  const fatIdx = headers.findIndex(h => h.includes('fat'));

  if (nameIdx === -1 || calIdx === -1) {
    return res.status(400).json({ success: false, error: 'CSV must have at least "name" and "calories" columns' });
  }

  const data = readData();
  if (!data.customFoods) data.customFoods = [];
  let maxId = getAllFoods().reduce((max, f) => Math.max(max, f.id), 0);

  const imported = [];
  const errors = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map(c => c.trim());
    const name = cols[nameIdx];
    if (!name) { errors.push(`Row ${i + 1}: missing name`); continue; }

    maxId++;
    const food = {
      id: maxId,
      name,
      emoji: '🍽️',
      category: headers.includes('category') ? (cols[headers.indexOf('category')] || 'Custom') : 'Custom',
      serving: headers.includes('serving') ? (cols[headers.indexOf('serving')] || '100g') : '100g',
      calories: parseFloat(cols[calIdx]) || 0,
      protein: proIdx !== -1 ? (parseFloat(cols[proIdx]) || 0) : 0,
      carbs: carbIdx !== -1 ? (parseFloat(cols[carbIdx]) || 0) : 0,
      fat: fatIdx !== -1 ? (parseFloat(cols[fatIdx]) || 0) : 0,
      fiber: headers.includes('fiber') ? (parseFloat(cols[headers.indexOf('fiber')]) || 0) : 0,
      vitaminA: 0, vitaminC: 0, calcium: 0, iron: 0, potassium: 0, sodium: 0,
      isCustom: true,
      createdAt: new Date().toISOString()
    };
    data.customFoods.push(food);
    imported.push(food);
  }

  writeData(data);
  res.json({ success: true, imported: imported.length, errors, foods: imported });
});

// ── POST /api/analyze  – Analyze a Food (Simulated AI) ────
app.post('/api/analyze', (req, res) => {
  const { foodId, foodName } = req.body;
  const allFoods = getAllFoods();

  let food;
  if (foodId) {
    food = allFoods.find(f => f.id === parseInt(foodId));
  } else if (foodName) {
    food = allFoods.find(f =>
      f.name.toLowerCase().includes(foodName.toLowerCase())
    );
  }

  if (!food) {
    return res.status(404).json({ success: false, error: 'Food not recognized. Try selecting from our database.' });
  }

  // Simulated AI analysis response
  const analysis = {
    food: food,
    healthScore: calculateHealthScore(food),
    macroBreakdown: {
      proteinPercent: Math.round((food.protein * 4 / food.calories) * 100),
      carbPercent: Math.round((food.carbs * 4 / food.calories) * 100),
      fatPercent: Math.round((food.fat * 9 / food.calories) * 100),
    },
    recommendation: generateRecommendation(food),
    analysisTimestamp: new Date().toISOString()
  };

  res.json({ success: true, analysis });
});

// ── GET /api/meals  – Get User's Meal Plan ─────────────────
app.get('/api/meals', (req, res) => {
  const data = readData();
  const today = new Date().toISOString().split('T')[0];
  const meals = data.meals[today] || { breakfast: [], lunch: [], dinner: [], snacks: [] };
  res.json({ success: true, date: today, meals });
});

// ── POST /api/meals  – Add Food to Meal Slot ──────────────
app.post('/api/meals', (req, res) => {
  const { slot, foodId } = req.body;
  const validSlots = ['breakfast', 'lunch', 'dinner', 'snacks'];

  if (!validSlots.includes(slot)) {
    return res.status(400).json({ success: false, error: 'Invalid meal slot. Use: breakfast, lunch, dinner, snacks' });
  }

  const allFoods = getAllFoods();
  const food = allFoods.find(f => f.id === parseInt(foodId));
  if (!food) return res.status(404).json({ success: false, error: 'Food not found' });

  const data = readData();
  const today = new Date().toISOString().split('T')[0];

  if (!data.meals[today]) {
    data.meals[today] = { breakfast: [], lunch: [], dinner: [], snacks: [] };
  }

  const entry = { entryId: uuidv4(), foodId: food.id, name: food.name, emoji: food.emoji, calories: food.calories, protein: food.protein, carbs: food.carbs, fat: food.fat, addedAt: new Date().toISOString() };
  data.meals[today][slot].push(entry);
  writeData(data);

  res.json({ success: true, entry, meals: data.meals[today] });
});

// ── DELETE /api/meals/:entryId  – Remove Food from Plan ───
app.delete('/api/meals/:entryId', (req, res) => {
  const data = readData();
  const today = new Date().toISOString().split('T')[0];
  const meals = data.meals[today];

  if (!meals) return res.status(404).json({ success: false, error: 'No meals for today' });

  let found = false;
  for (const slot of ['breakfast', 'lunch', 'dinner', 'snacks']) {
    const idx = meals[slot].findIndex(e => e.entryId === req.params.entryId);
    if (idx !== -1) {
      meals[slot].splice(idx, 1);
      found = true;
      break;
    }
  }

  if (!found) return res.status(404).json({ success: false, error: 'Entry not found' });

  writeData(data);
  res.json({ success: true, meals: data.meals[today] });
});

// ── POST /api/calculator/bmi  – Calculate BMI ──────────────
app.post('/api/calculator/bmi', (req, res) => {
  const { weight, height } = req.body; // weight in kg, height in cm

  if (!weight || !height) {
    return res.status(400).json({ success: false, error: 'Weight (kg) and height (cm) are required' });
  }

  const heightM = height / 100;
  const bmi = weight / (heightM * heightM);
  let category, color;

  if (bmi < 18.5) { category = 'Underweight'; color = '#00b4d8'; }
  else if (bmi < 25) { category = 'Normal'; color = '#00d4aa'; }
  else if (bmi < 30) { category = 'Overweight'; color = '#ff8c42'; }
  else { category = 'Obese'; color = '#ff6b9d'; }

  res.json({
    success: true,
    bmi: Math.round(bmi * 10) / 10,
    category,
    color,
    idealWeightRange: {
      min: Math.round(18.5 * heightM * heightM * 10) / 10,
      max: Math.round(24.9 * heightM * heightM * 10) / 10
    }
  });
});

// ── POST /api/calculator/tdee  – Calculate TDEE + Macros ───
app.post('/api/calculator/tdee', (req, res) => {
  const { weight, height, age, gender, activityLevel, goal } = req.body;

  if (!weight || !height || !age || !gender || !activityLevel) {
    return res.status(400).json({ success: false, error: 'All fields are required: weight, height, age, gender, activityLevel' });
  }

  // Mifflin-St Jeor BMR
  let bmr;
  if (gender === 'male') {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  }

  const activityMultipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    veryActive: 1.9
  };

  const multiplier = activityMultipliers[activityLevel] || 1.55;
  const tdee = Math.round(bmr * multiplier);

  // Goal adjustments
  let targetCalories = tdee;
  let goalLabel = 'Maintain Weight';
  if (goal === 'lose') { targetCalories = tdee - 500; goalLabel = 'Lose Weight (-500 kcal)'; }
  else if (goal === 'gain') { targetCalories = tdee + 400; goalLabel = 'Gain Muscle (+400 kcal)'; }

  // Macro recommendations (g)
  const proteinG = Math.round(weight * 1.8);
  const fatG = Math.round((targetCalories * 0.25) / 9);
  const carbG = Math.round((targetCalories - proteinG * 4 - fatG * 9) / 4);

  res.json({
    success: true,
    bmr: Math.round(bmr),
    tdee,
    targetCalories,
    goalLabel,
    macros: {
      protein: { grams: proteinG, calories: proteinG * 4, percent: Math.round((proteinG * 4 / targetCalories) * 100) },
      carbs: { grams: carbG, calories: carbG * 4, percent: Math.round((carbG * 4 / targetCalories) * 100) },
      fat: { grams: fatG, calories: fatG * 9, percent: Math.round((fatG * 9 / targetCalories) * 100) }
    }
  });
});

// ── GET /api/tips  – Get Fitness Tips ──────────────────────
app.get('/api/tips', (req, res) => {
  res.json({ success: true, tips: FITNESS_TIPS });
});

// ── POST /api/user/profile  – Save User Profile ───────────
app.post('/api/user/profile', (req, res) => {
  const data = readData();
  data.profile = { ...req.body, updatedAt: new Date().toISOString() };
  writeData(data);
  res.json({ success: true, profile: data.profile });
});

// ── GET /api/user/profile  – Get User Profile ──────────────
app.get('/api/user/profile', (req, res) => {
  const data = readData();
  res.json({ success: true, profile: data.profile });
});

// ── GET /api/dashboard/summary  – Dashboard Data ───────────
app.get('/api/dashboard/summary', (req, res) => {
  const data = readData();
  const today = new Date().toISOString().split('T')[0];
  const todayMeals = data.meals[today] || { breakfast: [], lunch: [], dinner: [], snacks: [] };

  let totalCal = 0, totalProtein = 0, totalCarbs = 0, totalFat = 0;
  for (const slot of Object.values(todayMeals)) {
    for (const entry of slot) {
      totalCal += entry.calories || 0;
      totalProtein += entry.protein || 0;
      totalCarbs += entry.carbs || 0;
      totalFat += entry.fat || 0;
    }
  }

  // Weekly data (last 7 days)
  const weeklyData = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    const dayMeals = data.meals[key] || { breakfast: [], lunch: [], dinner: [], snacks: [] };
    let dayCal = 0;
    for (const slot of Object.values(dayMeals)) {
      for (const entry of slot) dayCal += entry.calories || 0;
    }
    weeklyData.push({
      date: key,
      dayName: d.toLocaleDateString('en', { weekday: 'short' }),
      calories: dayCal
    });
  }

  res.json({
    success: true,
    today: { calories: totalCal, protein: totalProtein, carbs: totalCarbs, fat: totalFat },
    weekly: weeklyData
  });
});

// ── Fallback: Serve frontend ──────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Helper Functions ──────────────────────────────────────
function calculateHealthScore(food) {
  let score = 50;
  if (food.protein >= 15) score += 15;
  else if (food.protein >= 8) score += 8;
  if (food.fiber >= 3) score += 15;
  else if (food.fiber >= 1) score += 5;
  if (food.vitaminC >= 20) score += 5;
  if (food.vitaminA >= 20) score += 5;
  if (food.fat <= 5) score += 5;
  if (food.sodium <= 100) score += 5;
  if (food.calories <= 150) score += 5;
  return Math.min(score, 100);
}

function generateRecommendation(food) {
  const recs = [];
  if (food.protein >= 20) recs.push('Excellent protein source – ideal post-workout.');
  if (food.fiber >= 5) recs.push('High in fiber – great for digestion and satiety.');
  if (food.vitaminC >= 30) recs.push('Rich in Vitamin C – boosts immunity and recovery.');
  if (food.vitaminA >= 50) recs.push('High in Vitamin A – supports eye health and skin.');
  if (food.calcium >= 100) recs.push('Good calcium source – important for bone strength.');
  if (food.fat >= 15 && food.category === 'Nuts') recs.push('Healthy fats source – supports hormone production.');
  if (food.calories < 50) recs.push('Very low calorie – perfect for volume eating during a cut.');
  if (recs.length === 0) recs.push('Balanced nutritional profile – fits well in a mixed diet.');
  return recs;
}

// ── Start Server ──────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n  🥗  NutriVision AI Server`);
  console.log(`  ────────────────────────`);
  console.log(`  🌐  http://localhost:${PORT}`);
  console.log(`  📡  API: http://localhost:${PORT}/api/foods`);
  console.log(`  🚀  Ready for connections\n`);
});
