from datetime import datetime, timezone

COLLECTION_NAME = "sleep"

def create_sleep_document(data, user_id: str):
    return {
        "created_at": datetime.now(timezone.utc),
        "user": user_id,
        "sleep_start": data.sleep_start,
        "sleep_end": data.sleep_end,
        "sleep_quality": data.sleep_quality,
    }