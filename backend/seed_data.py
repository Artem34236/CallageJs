import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path
import bcrypt
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

async def seed_database():
    # Clear existing data
    await db.users.delete_many({})
    await db.subjects.delete_many({})
    await db.schedules.delete_many({})
    await db.grades.delete_many({})
    
    print("Создание тестовых данных...")
    
    # Create Teachers
    teachers = [
        {
            "id": str(uuid.uuid4()),
            "email": "ivanov@school.com",
            "password": hash_password("teacher123"),
            "full_name": "Иванов Иван Иванович",
            "role": "teacher",
            "phone": "+7 (999) 123-45-67",
            "department": "Математика",
            "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=Ivan",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "email": "petrova@school.com",
            "password": hash_password("teacher123"),
            "full_name": "Петрова Мария Сергеевна",
            "role": "teacher",
            "phone": "+7 (999) 234-56-78",
            "department": "Физика",
            "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=Maria",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "email": "sidorov@school.com",
            "password": hash_password("teacher123"),
            "full_name": "Сидоров Петр Александрович",
            "role": "teacher",
            "phone": "+7 (999) 345-67-89",
            "department": "Информатика",
            "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=Petr",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    await db.users.insert_many(teachers)
    print(f"Создано {len(teachers)} преподавателей")
    
    # Create Students
    students = [
        {
            "id": str(uuid.uuid4()),
            "email": "student1@school.com",
            "password": hash_password("student123"),
            "full_name": "Смирнов Алексей Дмитриевич",
            "role": "student",
            "phone": "+7 (999) 111-22-33",
            "group": "ИС-21",
            "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=Alexey",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "email": "student2@school.com",
            "password": hash_password("student123"),
            "full_name": "Кузнецова Анна Игоревна",
            "role": "student",
            "phone": "+7 (999) 222-33-44",
            "group": "ИС-21",
            "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=Anna",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "email": "student3@school.com",
            "password": hash_password("student123"),
            "full_name": "Волков Дмитрий Сергеевич",
            "role": "student",
            "phone": "+7 (999) 333-44-55",
            "group": "ИС-21",
            "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=Dmitry",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "email": "student4@school.com",
            "password": hash_password("student123"),
            "full_name": "Морозова Елена Васильевна",
            "role": "student",
            "phone": "+7 (999) 444-55-66",
            "group": "ИС-22",
            "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=Elena",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "email": "student5@school.com",
            "password": hash_password("student123"),
            "full_name": "Новиков Михаил Андреевич",
            "role": "student",
            "phone": "+7 (999) 555-66-77",
            "group": "ИС-22",
            "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=Mikhail",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    await db.users.insert_many(students)
    print(f"Создано {len(students)} студентов")
    
    # Create Subjects
    subjects = [
        {
            "id": str(uuid.uuid4()),
            "name": "Высшая математика",
            "teacher_id": teachers[0]['id'],
            "teacher_name": teachers[0]['full_name']
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Физика",
            "teacher_id": teachers[1]['id'],
            "teacher_name": teachers[1]['full_name']
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Программирование",
            "teacher_id": teachers[2]['id'],
            "teacher_name": teachers[2]['full_name']
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Базы данных",
            "teacher_id": teachers[2]['id'],
            "teacher_name": teachers[2]['full_name']
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Алгебра",
            "teacher_id": teachers[0]['id'],
            "teacher_name": teachers[0]['full_name']
        }
    ]
    
    await db.subjects.insert_many(subjects)
    print(f"Создано {len(subjects)} предметов")
    
    # Create Schedules for Students
    days = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница"]
    times = ["09:00-10:30", "10:45-12:15", "12:30-14:00", "14:15-15:45"]
    rooms = ["101", "205", "308", "412", "516"]
    
    schedules = []
    
    # Расписание для студентов группы ИС-21
    for student in [s for s in students if s['group'] == 'ИС-21']:
        schedules.extend([
            {
                "id": str(uuid.uuid4()),
                "user_id": student['id'],
                "user_role": "student",
                "day": "Понедельник",
                "time": "09:00-10:30",
                "subject": subjects[0]['name'],
                "subject_id": subjects[0]['id'],
                "teacher_id": teachers[0]['id'],
                "teacher_name": teachers[0]['full_name'],
                "room": "205",
                "student_group": "ИС-21"
            },
            {
                "id": str(uuid.uuid4()),
                "user_id": student['id'],
                "user_role": "student",
                "day": "Понедельник",
                "time": "10:45-12:15",
                "subject": subjects[2]['name'],
                "subject_id": subjects[2]['id'],
                "teacher_id": teachers[2]['id'],
                "teacher_name": teachers[2]['full_name'],
                "room": "308",
                "student_group": "ИС-21"
            },
            {
                "id": str(uuid.uuid4()),
                "user_id": student['id'],
                "user_role": "student",
                "day": "Вторник",
                "time": "09:00-10:30",
                "subject": subjects[1]['name'],
                "subject_id": subjects[1]['id'],
                "teacher_id": teachers[1]['id'],
                "teacher_name": teachers[1]['full_name'],
                "room": "101",
                "student_group": "ИС-21"
            },
            {
                "id": str(uuid.uuid4()),
                "user_id": student['id'],
                "user_role": "student",
                "day": "Среда",
                "time": "10:45-12:15",
                "subject": subjects[3]['name'],
                "subject_id": subjects[3]['id'],
                "teacher_id": teachers[2]['id'],
                "teacher_name": teachers[2]['full_name'],
                "room": "412",
                "student_group": "ИС-21"
            },
            {
                "id": str(uuid.uuid4()),
                "user_id": student['id'],
                "user_role": "student",
                "day": "Четверг",
                "time": "09:00-10:30",
                "subject": subjects[4]['name'],
                "subject_id": subjects[4]['id'],
                "teacher_id": teachers[0]['id'],
                "teacher_name": teachers[0]['full_name'],
                "room": "205",
                "student_group": "ИС-21"
            }
        ])
    
    # Расписание для преподавателей
    for teacher in teachers:
        teacher_subjects = [s for s in subjects if s['teacher_id'] == teacher['id']]
        for i, subject in enumerate(teacher_subjects):
            day_index = i % len(days)
            time_index = i % len(times)
            schedules.append({
                "id": str(uuid.uuid4()),
                "user_id": teacher['id'],
                "user_role": "teacher",
                "day": days[day_index],
                "time": times[time_index],
                "subject": subject['name'],
                "subject_id": subject['id'],
                "room": rooms[i % len(rooms)],
                "student_group": "ИС-21"
            })
    
    await db.schedules.insert_many(schedules)
    print(f"Создано {len(schedules)} записей расписания")
    
    # Create Grades
    grades = []
    for student in students[:3]:  # Оценки для первых трех студентов
        for subject in subjects[:3]:
            grades.append({
                "id": str(uuid.uuid4()),
                "student_id": student['id'],
                "student_name": student['full_name'],
                "subject_id": subject['id'],
                "subject_name": subject['name'],
                "teacher_id": subject['teacher_id'],
                "grade": 4 + (len(grades) % 2),  # Чередование оценок 4 и 5
                "date": datetime.now(timezone.utc).isoformat(),
                "comment": "Хорошая работа" if len(grades) % 2 == 0 else "Отлично!"
            })
    
    await db.grades.insert_many(grades)
    print(f"Создано {len(grades)} оценок")
    
    print("\n=== Тестовые данные успешно созданы! ===")
    print("\nПреподаватели:")
    for t in teachers:
        print(f"  Email: {t['email']}, Пароль: teacher123")
    
    print("\nСтуденты:")
    for s in students:
        print(f"  Email: {s['email']}, Пароль: student123, Группа: {s['group']}")

if __name__ == "__main__":
    asyncio.run(seed_database())
    client.close()