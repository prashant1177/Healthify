
from pydantic import BaseModel, Field
from datetime import datetime, timezone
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
    calories_per_100g: Decimal
    protein_per_100g: Decimal
    carbs_per_100g: Decimal
    fat_per_100g: Decimal
    fiber_per_100g: Decimal
    created_at: datetime
