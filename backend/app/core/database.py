from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from motor.motor_asyncio import AsyncIOMotorClient
from .config import Settings

# PostgreSQL
settings = Settings()
engine = create_engine(settings.DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# MongoDB
mongo_client: AsyncIOMotorClient = None

async def get_mongo():
    return mongo_client[settings.MONGODB_DB] # type: ignore

async def connect_mongo():
    global mongo_client
    mongo_client = AsyncIOMotorClient(settings.MONGODB_URL)

async def disconnect_mongo():
    global mongo_client
    if mongo_client:
        mongo_client.close()