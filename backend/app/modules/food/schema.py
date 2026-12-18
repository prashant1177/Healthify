from pydantic import BaseModel, Field
from datetime import date, datetime, timezone
from decimal import Decimal

class FoodCreate(BaseModel):
    name: str
    calories_per_100g: Decimal = Field(ge=0)
    protein_per_100g: Decimal = Field(ge=0)
    carbs_per_100g: Decimal = Field(ge=0)
    fat_per_100g: Decimal = Field(ge=0)
    fiber_per_100g: Decimal = Field(ge=0)
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

class FoodResponse(BaseModel):
    id: str
    name: str
    calories: Decimal
    protein: Decimal
    carbs: Decimal
    fat: Decimal
    fiber: Decimal
    created_at: datetime

class FoodSearchResponse(BaseModel):
    id: str
    name: str

class FoodLogCreate(BaseModel):
    food_id: str | None = None
    name: str
    meal_type: str
    selected_date: date = Field(
        default_factory=lambda: datetime.now(timezone.utc).date()
    )
    quantity_grams: Decimal = Field(ge=0)
    calories: Decimal = Field(ge=0)
    protein: Decimal = Field(ge=0)
    carbs: Decimal = Field(ge=0)
    fat: Decimal = Field(ge=0)
    fiber: Decimal = Field(ge=0)
    time: str

class FoodLogResponse(BaseModel):
    id: str
    food_id: str | None = None
    name: str
    meal_type: str
    selected_date: date
    user: str
    quantity_grams: Decimal
    calories: Decimal
    protein: Decimal
    carbs: Decimal
    fat: Decimal
    fiber: Decimal
    time: str
    created_at: datetime