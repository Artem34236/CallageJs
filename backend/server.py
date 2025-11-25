# server.py
from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from enum import Enum
from datetime import datetime, timedelta
import uuid, bcrypt, jwt, os
from dotenv import load_dotenv
from pathlib import Path
from jwt import PyJWTError

# Load env
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

MONGO_URL = os.environ["MONGO_URL"]
DB_NAME = os.environ["DB_NAME"]
SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "secret-key")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

security = HTTPBearer()
app = FastAPI()
api_router = APIRouter(prefix="/api")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Enums
class UserRole(str, Enum):
    student = "student"
    teacher = "teacher"

# Models
class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: UserRole

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str
    role: UserRole

class User(UserBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    phone: Optional[str] = None
    avatar: Optional[str] = None
    group: Optional[str] = None
    department: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

# Schedule model
class ScheduleItem(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    day: str
    time: str
    subject: str
    subject_id: Optional[str] = None
    teacher_id: Optional[str] = None
    teacher_name: Optional[str] = None
    student_group: Optional[str] = None
    room: Optional[str] = None
    user_id: Optional[str] = None
    user_role: Optional[UserRole] = None

# Helper functions
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode(), hashed.encode())

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        role = payload.get("role")
        if not user_id or not role:
            raise HTTPException(status_code=401, detail="Invalid token")
        return {"user_id": user_id, "role": role}
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Auth endpoints
@api_router.post("/auth/register", response_model=User)
async def register(user: UserCreate):
    existing = await db.users.find_one({"email": user.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email exists")
    
    hashed = hash_password(user.password)
    user_obj = User(**user.model_dump(exclude={"password"}))
    doc = user_obj.model_dump()
    doc["password"] = hashed
    doc["created_at"] = doc["created_at"].isoformat()
    await db.users.insert_one(doc)
    return user_obj

@api_router.post("/auth/login", response_model=Token)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email, "role": credentials.role.value})
    if not user or not verify_password(credentials.password, user.get("password", "")):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token({"sub": user["id"], "role": user["role"]})
    user_obj = User(**{k:v for k,v in user.items() if k not in ["_id","password"]})
    if isinstance(user_obj.created_at, str):
        user_obj.created_at = datetime.fromisoformat(user_obj.created_at)
    
    return Token(access_token=access_token, token_type="bearer", user=user_obj)

# Profile endpoint
@api_router.get("/profile", response_model=User)
async def profile(current_user: dict = Depends(get_current_user)):
    user = await db.users.find_one({"id": current_user["user_id"]}, {"_id":0,"password":0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if isinstance(user.get("created_at"), str):
        user["created_at"] = datetime.fromisoformat(user["created_at"])
    return User(**user)

# New: GET /api/schedule
@api_router.get("/schedule", response_model=List[ScheduleItem])
async def get_schedule(current_user: dict = Depends(get_current_user)):
    # load current user's data (to get group if student)
    user = await db.users.find_one({"id": current_user["user_id"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if current_user["role"] == "student":
        group = user.get("group")
        # return schedules assigned directly to user OR to user's group
        cursor = db.schedules.find({"$or":[{"user_id": current_user["user_id"]}, {"student_group": group}]}, {"_id": 0})
    else:  # teacher
        cursor = db.schedules.find({"$or":[{"user_id": current_user["user_id"]}, {"teacher_id": current_user["user_id"]}]}, {"_id": 0})
    
    schedules = await cursor.to_list(1000)
    return schedules

# Include router
app.include_router(api_router)

# Shutdown
@app.on_event("shutdown")
async def shutdown():
    client.close()
