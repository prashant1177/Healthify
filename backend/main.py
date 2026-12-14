from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from app.modules.water.router import router as water_router
from app.modules.food.router import router as food_router
from app.modules.sleep.router import router as sleep_router

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(water_router, prefix="/api")
app.include_router(sleep_router, prefix="/api")
app.include_router(food_router, prefix="/api")

@app.get("/")
def root():
    return {"message": "API is running"}