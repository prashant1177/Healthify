
from datetime import datetime, timezone

COLLECTION_NAME = "foods"


def create_food_document(data):
    return {
        "name": data.name,
        "calories_per_100g": float(data.calories_per_100g),
        "protein_per_100g": float(data.protein_per_100g),
        "carbs_per_100g": float(data.carbs_per_100g),
        "fat_per_100g": float(data.fat_per_100g),
        "fiber_per_100g": float(data.fiber_per_100g),
        "created_at": data.created_at,
    }
