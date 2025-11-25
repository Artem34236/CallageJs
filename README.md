для бекенда
pip install virtualenv
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install uvicorn
pip install -r requirements.txt
python seed.py
uvicorn server:app --reload

для фронта 
npm i
npm start

баз данные : student1@example.com 123456 ученик, teacher1@example.com 123456 учитель