"""
SQLAlchemy ORM models for NutriVision AI.
Maps to PostgreSQL tables: foods, meal_entries, user_profiles, fitness_tips.
"""

import uuid
from datetime import datetime, date

from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    Boolean,
    DateTime,
    Date,
    Text,
    JSON,
)
from sqlalchemy.dialects.postgresql import UUID

from database import Base


class Food(Base):
    """Stores both built-in and custom food items."""

    __tablename__ = "foods"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(255), nullable=False)
    emoji = Column(String(10), default="🍽️")
    category = Column(String(100), default="Custom")
    serving = Column(String(100), default="100g")
    calories = Column(Float, nullable=False, default=0)
    protein = Column(Float, default=0)
    carbs = Column(Float, default=0)
    fat = Column(Float, default=0)
    fiber = Column(Float, default=0)
    vitamin_a = Column(Float, default=0)
    vitamin_c = Column(Float, default=0)
    calcium = Column(Float, default=0)
    iron = Column(Float, default=0)
    potassium = Column(Float, default=0)
    sodium = Column(Float, default=0)
    is_custom = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    def to_dict(self):
        """Serialize to dict matching the Express API response format."""
        return {
            "id": self.id,
            "name": self.name,
            "emoji": self.emoji,
            "category": self.category,
            "serving": self.serving,
            "calories": self.calories,
            "protein": self.protein,
            "carbs": self.carbs,
            "fat": self.fat,
            "fiber": self.fiber,
            "vitaminA": self.vitamin_a,
            "vitaminC": self.vitamin_c,
            "calcium": self.calcium,
            "iron": self.iron,
            "potassium": self.potassium,
            "sodium": self.sodium,
            "isCustom": self.is_custom,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
        }


class MealEntry(Base):
    """A single food item added to a meal slot on a specific date."""

    __tablename__ = "meal_entries"

    id = Column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    food_id = Column(Integer, nullable=False)
    slot = Column(String(20), nullable=False)  # breakfast/lunch/dinner/snacks
    date = Column(Date, nullable=False, default=date.today)
    food_name = Column(String(255), nullable=False)
    emoji = Column(String(10), default="🍽️")
    calories = Column(Float, default=0)
    protein = Column(Float, default=0)
    carbs = Column(Float, default=0)
    fat = Column(Float, default=0)
    added_at = Column(DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "entryId": str(self.id),
            "foodId": self.food_id,
            "name": self.food_name,
            "emoji": self.emoji,
            "calories": self.calories,
            "protein": self.protein,
            "carbs": self.carbs,
            "fat": self.fat,
            "addedAt": self.added_at.isoformat() if self.added_at else None,
        }


class UserProfile(Base):
    """Stores user profile as a JSON blob."""

    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True, autoincrement=True)
    data = Column(JSON, nullable=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class FitnessTip(Base):
    """Fitness & nutrition tips displayed in the UI."""

    __tablename__ = "fitness_tips"

    id = Column(Integer, primary_key=True, autoincrement=True)
    icon = Column(String(10), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    color = Column(String(20), nullable=False)
