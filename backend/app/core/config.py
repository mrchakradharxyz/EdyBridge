from pydantic_settings import BaseSettings
from typing import Optional
import dotenv
import os

dotenv.load_dotenv()

SECRET_KEY: str | None = os.getenv("SECRET_KEY")
DATABASE_URL: str | None = os.getenv("DATABASE_URL")
MONGODB_URL: str | None = os.getenv("MONGODB_URL")
MONGODB_DB: str | None = os.getenv("MONGODB_DB")
GEMINI_API_KEY: str | None = os.getenv("GEMINI_API_KEY")

required_vars = {
    "SECRET_KEY": SECRET_KEY,
    "DATABASE_URL": DATABASE_URL,
    "MONGODB_URL": MONGODB_URL,
    "MONGODB_DB": MONGODB_DB,
    "GEMINI_API_KEY": GEMINI_API_KEY,
}

missing = [name for name, value in required_vars.items() if value is None]

if missing:
    raise ValueError(
        f"Missing required environment variables: {', '.join(missing)}"
    )

class Settings(BaseSettings):
    APP_NAME: str = "Edu-Bright Path"
    DEBUG: bool = True
    SECRET_KEY: str | None = SECRET_KEY
    
    DATABASE_URL: str | None = DATABASE_URL
    MONGODB_URL: str | None  = MONGODB_URL
    MONGODB_DB: str | None = MONGODB_DB
    
    GEMINI_API_KEY: str | None = GEMINI_API_KEY
    
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    FRONTEND_URL: str = "http://localhost:5173"
    
    class Config:
        env_file = ".env"

settings = Settings()