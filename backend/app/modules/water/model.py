from datetime import datetime, timezone

COLLECTION_NAME = "water"

def create_water_document(data, user_id: str):
    return {
        "amount": data.amount,
        "created_at": datetime.now(timezone.utc),
        "user": user_id,
        "selectedDate": data.selectedDate,
    }