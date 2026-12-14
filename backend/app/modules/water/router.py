from fastapi import APIRouter, Depends, status
from app.core.database import get_database
from . import model, schema
from datetime import datetime, timezone, time, timedelta
from bson import ObjectId

router = APIRouter(prefix="/water", tags=["Water"])


def get_current_user_id() -> str:
    # TODO: replace with real auth (e.g. decode JWT)
    return "user1"


def _to_response(doc: dict) -> schema.WaterResponse:
    return schema.WaterResponse(
        id=str(doc["_id"]),
        amount=doc["amount"],
        created_at=doc["created_at"],
        user=doc["user"],
        selectedDate=doc["selectedDate"],
    )

@router.post(
    "/",
    response_model=schema.WaterResponse,
    status_code=status.HTTP_201_CREATED,
)
async def add_water(
    data: schema.WaterCreate,
    db=Depends(get_database),
    user_id: str = Depends(get_current_user_id),
):
    document = model.create_water_document(data, user_id)
    await db[model.COLLECTION_NAME].insert_one(document)
    return _to_response(document)


@router.get("/", response_model=list[schema.WaterResponse])
async def get_all_water(
    limit: int = 100,
    db=Depends(get_database),
    user_id: str = Depends(get_current_user_id),
):
    cursor = (
        db[model.COLLECTION_NAME]
        .find({"user": user_id})
        .sort("created_at", -1)
        .limit(limit)
    )
    
    return [_to_response(doc) async for doc in cursor]

@router.get("/today", response_model=list[schema.WaterResponse])
async def get_all_water(
    db=Depends(get_database),
    user_id: str = Depends(get_current_user_id),
):

    today = datetime.now(timezone.utc).date()

    start_date = datetime.combine(
        today, time.min, tzinfo=timezone.utc
    )

    end_date = start_date + timedelta(days=1)

    cursor = (
        db[model.COLLECTION_NAME]
        .find({
            "user": user_id,
            "selectedDate": {
                "$gte": start_date,
                "$lt": end_date
            }
        })
        .sort("created_at", -1)
    )

    return  [_to_response(doc) async for doc in cursor]

@router.delete(
    "/{water_id}",
    status_code=status.HTTP_201_CREATED,
)
async def delete_water(
    water_id: str,
    db=Depends(get_database),
    user_id: str = Depends(get_current_user_id),
):
    await db[model.COLLECTION_NAME].delete_one({
        "_id": ObjectId(water_id),
    })
    
    return  {"message": "Water record deleted successfully"}
