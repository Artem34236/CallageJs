# seed.py
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, timezone
import uuid
import bcrypt
import os
from pathlib import Path
from dotenv import load_dotenv

# Загрузка .env
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
db_name = os.environ['DB_NAME']

client = AsyncIOMotorClient(mongo_url)
db = client[db_name]

# Хэширование пароля
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

async def seed():
    # --- USERS ---
    await db.users.delete_many({})  # Очистка коллекции перед заполнением
    
    users = [
        {
            "id": str(uuid.uuid4()),
            "email": "student1@example.com",
            "full_name": "Иван Иванов",
            "role": "student",
            "password": hash_password("123456"),
            "group": "A1",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "email": "student2@example.com",
            "full_name": "Мария Петрова",
            "role": "student",
            "password": hash_password("123456"),
            "group": "A1",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "email": "teacher1@example.com",
            "full_name": "Алексей Смирнов",
            "role": "teacher",
            "password": hash_password("123456"),
            "department": "Математика",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "email": "teacher2@example.com",
            "full_name": "Елена Кузнецова",
            "role": "teacher",
            "password": hash_password("123456"),
            "department": "Физика",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    await db.users.insert_many(users)
    print("Users seeded")

    # --- SUBJECTS ---
    await db.subjects.delete_many({})
    subjects = [
        {
            "id": str(uuid.uuid4()),
            "name": "Математика",
            "teacher_id": users[2]["id"],
            "teacher_name": users[2]["full_name"]
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Физика",
            "teacher_id": users[3]["id"],
            "teacher_name": users[3]["full_name"]
        }
    ]
    await db.subjects.insert_many(subjects)
    print("Subjects seeded")

    # --- SCHEDULE ---
    await db.schedules.delete_many({})

    # пары по умолчанию для группы A1 (Понедельник - Пятница)
    days = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница"]
    times = ["09:00", "10:30", "12:00", "13:30"]
    rooms = ["101", "102", "103", "104"]

    default_schedule = []
    # заполним расписание циклом: чередуем предметы
    for d_idx, day in enumerate(days):
        for t_idx, time in enumerate(times):
            subj = subjects[(d_idx + t_idx) % len(subjects)]
            item = {
                "id": str(uuid.uuid4()),
                "day": day,
                "time": time,
                "subject": subj["name"],
                "subject_id": subj["id"],
                "teacher_id": subj["teacher_id"],
                "teacher_name": subj["teacher_name"],
                "student_group": "A1",
                "room": rooms[(d_idx + t_idx) % len(rooms)],
                # user_id ставим пустым или первым студентом (чтобы записи были связаны с конкретным студентом)
                "user_id": users[0]["id"],
                "user_role": "student"
            }
            default_schedule.append(item)

    # добавим пару индивидуальных записей (как раньше)
    default_schedule.extend([
        {
            "id": str(uuid.uuid4()),
            "day": "Понедельник",
            "time": "09:00",
            "subject": "Математика",
            "subject_id": subjects[0]["id"],
            "teacher_id": users[2]["id"],
            "teacher_name": users[2]["full_name"],
            "student_group": "A1",
            "room": "101",
            "user_id": users[0]["id"],
            "user_role": "student"
        },
        {
            "id": str(uuid.uuid4()),
            "day": "Вторник",
            "time": "10:00",
            "subject": "Физика",
            "subject_id": subjects[1]["id"],
            "teacher_id": users[3]["id"],
            "teacher_name": users[3]["full_name"],
            "student_group": "A1",
            "room": "102",
            "user_id": users[0]["id"],
            "user_role": "student"
        }
    ])

    await db.schedules.insert_many(default_schedule)
    print("Schedule seeded (default A1 schedule)")

    # --- GRADES ---
    await db.grades.delete_many({})
    grades = [
        {
            "id": str(uuid.uuid4()),
            "student_id": users[0]["id"],
            "student_name": users[0]["full_name"],
            "subject_id": subjects[0]["id"],
            "subject_name": subjects[0]["name"],
            "teacher_id": users[2]["id"],
            "grade": 5,
            "date": datetime.now(timezone.utc).isoformat(),
            "comment": "Отлично"
        },
        {
            "id": str(uuid.uuid4()),
            "student_id": users[1]["id"],
            "student_name": users[1]["full_name"],
            "subject_id": subjects[1]["id"],
            "subject_name": subjects[1]["name"],
            "teacher_id": users[3]["id"],
            "grade": 4,
            "date": datetime.now(timezone.utc).isoformat(),
            "comment": "Хорошо"
        }
    ]
    await db.grades.insert_many(grades)
    print("Grades seeded")

    client.close()

if __name__ == "__main__":
    asyncio.run(seed())
