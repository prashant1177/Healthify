from fastapi import APIRouter, Depends, status
from app.core.database import get_database
from . import model, schema
from datetime import datetime, timezone, time, timedelta
from bson import ObjectId

router = APIRouter(prefix="/sleep", tags=["sleep"])


def get_current_user_id() -> str:
    # TODO: replace with real auth (e.g. decode JWT)
    return "user1"


def _to_response(doc: dict) -> schema.SleepResponse:
    return schema.SleepResponse(
        id=str(doc["_id"]),
        sleep_start=doc["sleep_start"],
        sleep_end=doc["sleep_end"],
        sleep_quality=doc["sleep_quality"],
        created_at=doc["created_at"],
        user=doc["user"],
    )

@router.post(
    "/",
    response_model=schema.SleepResponse,
    status_code=status.HTTP_201_CREATED,
)
async def add_sleep(
    data: schema.SleepCreate,
    db=Depends(get_database),
    user_id: str = Depends(get_current_user_id),
):
    document = model.create_sleep_document(data, user_id)
    await db[model.COLLECTION_NAME].insert_one(document)
    return _to_response(document)


@router.get("/", response_model=list[schema.SleepResponse])
async def get_all_sleep(
    db=Depends(get_database),
    user_id: str = Depends(get_current_user_id),
):
    cursor = (
        db[model.COLLECTION_NAME]
        .find({"user": user_id})
        .sort("created_at", -1)
    )
    
    return [_to_response(doc) async for doc in cursor]

@router.get("/today", response_model=list[schema.SleepResponse])
async def get_today_sleep(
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
            "sleep_start": {
                "$gte": start_date,
                "$lt": end_date
            }
        })
        .sort("created_at", -1)
    )

    return  [_to_response(doc) async for doc in cursor]

@router.delete(
    "/{id}",
    status_code=status.HTTP_200_OK,
)
async def delete_sleep(
    id: str,
    db=Depends(get_database),
    user_id: str = Depends(get_current_user_id),
):
    await db[model.COLLECTION_NAME].delete_one({
        "_id": ObjectId(id),
    })
    
    return  {"message": "Sleep record deleted successfully"}