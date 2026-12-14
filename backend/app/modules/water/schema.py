from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime

class WaterCreate(BaseModel):
    amount: int = Field(gt=0)
    selectedDate: datetime

class WaterResponse(BaseModel):
    id: str
    amount: int
    created_at: datetime
    user: str
    selectedDate: datetime 