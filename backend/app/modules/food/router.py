
from datetime import date, datetime, time, timedelta, timezone
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from app.core.database import get_database
from . import model, schema
from bson import ObjectId
import re

router = APIRouter(prefix="/food", tags=["food"])


def get_current_user_id() -> str:
    # TODO: replace with real auth (e.g. decode JWT)
    return "user1"


def _to_response(doc: dict) -> schema.FoodResponse:
    return schema.FoodResponse(
        id=str(doc["_id"]),
        name=doc["name"],
        calories=doc["calories_per_100g"],
        protein=doc["protein_per_100g"],
        carbs=doc["carbs_per_100g"],
        fat=doc["fat_per_100g"],
        fiber=doc["fiber_per_100g"],
        created_at=doc["created_at"],
    )


def _to_food_log_response(doc: dict) -> schema.FoodLogResponse:
    return schema.FoodLogResponse(
        id=str(doc["_id"]),
        food_id=doc["food_id"],
        name=doc["name"],
        meal_type=doc["meal_type"],
        selected_date=doc["selectedDate"].date(),
        user=doc["user"],
        quantity_grams=doc["quantity_grams"],
        calories=doc["calories"],
        protein=doc["protein"],
        carbs=doc["carbs"],
        fat=doc["fat"],
        fiber=doc["fiber"],
        time=doc["time"],
        created_at=doc["created_at"],
    )


@router.post(
    "/log",
    response_model=schema.FoodLogResponse,
    status_code=status.HTTP_201_CREATED,
)
async def add_food_log(
    data: schema.FoodLogCreate,
    db=Depends(get_database),
    user_id: str = Depends(get_current_user_id),
):
    name = data.name
    nutrients = {
        "calories": data.calories,
        "protein": data.protein,
        "carbs": data.carbs,
        "fat": data.fat,
        "fiber": data.fiber,
    }

    if data.food_id:
        if not ObjectId.is_valid(data.food_id):
            raise HTTPException(status_code=400, detail="Invalid food ID")

        food = await db[model.COLLECTION_NAME].find_one(
            {"_id": ObjectId(data.food_id)}
        )
        if not food:
            raise HTTPException(status_code=404, detail="Food not found")

        name = food["name"]
        multiplier = data.quantity_grams / Decimal("100")
        nutrients = {
            nutrient: Decimal(str(food[f"{nutrient}_per_100g"])) * multiplier
            for nutrient in nutrients
        }

    document = {
        "food_id": data.food_id,
        "name": name,
        "meal_type": data.meal_type,
        "selectedDate": datetime.combine(
            data.selected_date, time.min, tzinfo=timezone.utc
        ),
        "user": user_id,
        "quantity_grams": float(data.quantity_grams),
        **{key: float(value) for key, value in nutrients.items()},
        "time": data.time,
        "created_at": datetime.now(timezone.utc),
    }
    result = await db["food_logs"].insert_one(document)
    document["_id"] = result.inserted_id

    return _to_food_log_response(document)


@router.get("/log", response_model=list[schema.FoodLogResponse])
async def get_food_logs(
    log_date: date | None = Query(default=None, alias="date"),
    db=Depends(get_database),
    user_id: str = Depends(get_current_user_id),
):
    target_date = log_date or datetime.now(timezone.utc).date()
    start_date = datetime.combine(target_date, time.min, tzinfo=timezone.utc)
    end_date = start_date + timedelta(days=1)
    cursor = (
        db["food_logs"]
        .find({
            "user": user_id,
            "selectedDate": {"$gte": start_date, "$lt": end_date},
        })
        .sort("created_at", -1)
    )
    return [_to_food_log_response(doc) async for doc in cursor]


@router.delete("/log/{log_id}")
async def delete_food_log(
    log_id: str,
    db=Depends(get_database),
    user_id: str = Depends(get_current_user_id),
):
    if not ObjectId.is_valid(log_id):
        raise HTTPException(status_code=400, detail="Invalid food log ID")

    result = await db["food_logs"].delete_one({
        "_id": ObjectId(log_id),
        "user": user_id,
    })
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Food log not found")

    return {"message": "Food log deleted successfully"}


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
@router.get("/search", response_model=list[schema.FoodSearchResponse])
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
            {"_id": 1, "name": 1},
        )
        .sort("name", 1)
        .limit(5)
    )

    return [
        {
            "id": str(doc["_id"]),
            "name": doc["name"]
        }
        async for doc in cursor
    ]


# SEARCH FOOD BY id
@router.get("/{id}", response_model=schema.FoodResponse)
async def search_food_by_id(
    id: str,
    quantity: Decimal | None = Query(default=None, ge=0),
    db=Depends(get_database),
):

    doc  = await (
        db[model.COLLECTION_NAME]
        .find_one(
            {
                "_id": ObjectId(id)
            },
        )
    )

    if not doc:
        raise HTTPException(status_code=404, detail="Food not found")

    if quantity is not None:
        multiplier = quantity / Decimal("100")
        for nutrient in ("calories", "protein", "carbs", "fat", "fiber"):
            key = f"{nutrient}_per_100g"
            doc[key] = Decimal(str(doc[key])) * multiplier

    return _to_response(doc)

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