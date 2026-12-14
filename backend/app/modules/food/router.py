
from fastapi import APIRouter, Depends, status, HTTPException
from app.core.database import get_database
from . import model, schema
from bson import ObjectId
import re

router = APIRouter(prefix="/food", tags=["food"])


def _to_response(doc: dict) -> schema.FoodResponse:
    return schema.FoodResponse(
        id=str(doc["_id"]),
        name=doc["name"],
        calories_per_100g=doc["calories_per_100g"],
        protein_per_100g=doc["protein_per_100g"],
        carbs_per_100g=doc["carbs_per_100g"],
        fat_per_100g=doc["fat_per_100g"],
        fiber_per_100g=doc["fiber_per_100g"],
        created_at=doc["created_at"],
    )


# ADD SINGLE FOOD
@router.post(
    "/",
    response_model=schema.FoodResponse,
    status_code=status.HTTP_201_CREATED,
)
async def add_food(
    data: schema.FoodCreate,
    db=Depends(get_database),
):
    document = model.create_food_document(data)

    result = await db[model.COLLECTION_NAME].insert_one(document)

    document["_id"] = result.inserted_id

    return _to_response(document)


# ADD MULTIPLE FOODS
@router.post(
    "/bulk",
    response_model=list[schema.FoodResponse],
    status_code=status.HTTP_201_CREATED,
)
async def add_multiple_foods(
    data: list[schema.FoodCreate],
    db=Depends(get_database),
):
    if not data:
        raise HTTPException(
            status_code=400,
            detail="Food list cannot be empty",
        )

    documents = [
        model.create_food_document(food)
        for food in data
    ]

    result = await db[model.COLLECTION_NAME].insert_many(documents)

    for document, inserted_id in zip(documents, result.inserted_ids):
        document["_id"] = inserted_id

    return [_to_response(doc) for doc in documents]


# GET ALL FOODS
@router.get("/", response_model=list[schema.FoodResponse])
async def get_all_foods(
    db=Depends(get_database),
):
    cursor = (
        db[model.COLLECTION_NAME]
        .find()
        .sort("name", 1)
    )

    return [_to_response(doc) async for doc in cursor]


# SEARCH FOOD BY NAME
@router.get("/search", response_model=list[str])
async def search_food(
    name: str,
    db=Depends(get_database),
):
    if not name.strip():
        raise HTTPException(
            status_code=400,
            detail="Search name cannot be empty",
        )

    cursor = (
        db[model.COLLECTION_NAME]
        .find(
            {
                "name": {
                    "$regex": re.escape(name.strip()),
                    "$options": "i",
                }
            },
            {"_id": 0, "name": 1},
        )
        .sort("name", 1)
        .limit(20)
    )

    return [doc["name"] async for doc in cursor]


# DELETE FOOD BY ID
@router.delete("/{id}")
async def delete_food(
    id: str,
    db=Depends(get_database),
):
    if not ObjectId.is_valid(id):
        raise HTTPException(
            status_code=400,
            detail="Invalid food ID",
        )

    result = await db[model.COLLECTION_NAME].delete_one({
        "_id": ObjectId(id)
    })

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Food not found",
        )

    return {"message": "Food deleted successfully"}
