"""
Pydantic request/response schemas for the FastAPI endpoints.
These validate incoming data and document the API contracts.
"""

from typing import Optional
from pydantic import BaseModel


# ── Foods ────────────────────────────────────────────────────

class FoodCreate(BaseModel):
    name: str
    emoji: Optional[str] = "🍽️"
    category: Optional[str] = "Custom"
    serving: Optional[str] = "100g"
    calories: float
    protein: float
    carbs: float
    fat: float
    fiber: Optional[float] = 0
    vitaminA: Optional[float] = 0
    vitaminC: Optional[float] = 0
    calcium: Optional[float] = 0
    iron: Optional[float] = 0
    potassium: Optional[float] = 0
    sodium: Optional[float] = 0


class CSVImportRequest(BaseModel):
    csvData: str


# ── Meals ────────────────────────────────────────────────────

class MealAddRequest(BaseModel):
    slot: str
    foodId: int


# ── Analyzer ─────────────────────────────────────────────────

class AnalyzeRequest(BaseModel):
    foodId: Optional[int] = None
    foodName: Optional[str] = None


# ── Calculator ───────────────────────────────────────────────

class BMIRequest(BaseModel):
    weight: float
    height: float


class TDEERequest(BaseModel):
    weight: float
    height: float
    age: int
    gender: str
    activityLevel: str
    goal: Optional[str] = "maintain"
