from pymongo import AsyncMongoClient

client = AsyncMongoClient("mongodb://localhost:27017")

db = client["healtify"]

def get_database():
    return db