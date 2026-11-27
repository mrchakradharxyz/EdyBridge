from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.core.database import connect_mongo, disconnect_mongo
from app.core.config import Settings
from app.api.routes import auth, resume, career, ai_features, student, admin

settings = Settings()

@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_mongo()
    yield
    await disconnect_mongo()

app = FastAPI(
    title=settings.APP_NAME,
    description="AI-Powered Career Guidance Platform API",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/v1")
app.include_router(student.router, prefix="/api/v1")
app.include_router(resume.router, prefix="/api/v1")
app.include_router(career.router, prefix="/api/v1")
app.include_router(ai_features.router, prefix="/api/v1")
app.include_router(admin.router, prefix="/api/v1")

@app.get("/")
def root():
    return {"message": "Edu-Bright Path API", "docs": "/docs", "version": "1.0.0"}

@app.get("/health")
def health():
    return {"status": "healthy"}