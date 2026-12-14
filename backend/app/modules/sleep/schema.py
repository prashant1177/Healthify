from pydantic import BaseModel, Field, model_validator
from datetime import datetime

class SleepCreate(BaseModel):
    sleep_start: datetime
    sleep_end: datetime
    sleep_quality: int = Field(ge=1, le=5)

    @model_validator(mode="after")
    def sleep_end_after_start(self):
        if self.sleep_end <= self.sleep_start:
            raise ValueError("sleep_end must be after sleep_start")
        return self

class SleepResponse(BaseModel):
    id: str
    sleep_start: datetime
    sleep_end: datetime
    sleep_quality: int 
    created_at: datetime
    user: str
