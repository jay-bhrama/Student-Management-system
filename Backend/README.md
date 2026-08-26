# Student Management Backend

This folder contains the working FastAPI service used by the Student Management
System, plus small console and storage exercises in `learning-journey/`.

## Production API

The maintained application is `student_api.main:app`. It uses FastAPI and
SQLite, and creates the database table automatically when the application
starts.

### Setup

Run these commands from this `Backend` directory:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn student_api.main:app --reload
```

The service is available at `http://127.0.0.1:8000`. Interactive API
documentation is available at:

- Swagger UI: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`

### Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/` | Health check |
| `GET` | `/students` | List students, optionally filtered and paginated |
| `GET` | `/students/{student_id}` | Get one student |
| `POST` | `/students` | Create a student; returns `201` |
| `PUT` | `/students/{student_id}` | Replace all details for a student |
| `PATCH` | `/students/{student_id}/marks` | Update only marks |
| `DELETE` | `/students/{student_id}` | Delete a student; returns `204` |

`GET /students` accepts these query parameters:

- `search`: substring match against the student name
- `course`: exact course match
- `skip`: number of records to skip; default `0`
- `limit`: number of records to return; default `20`, maximum `100`

Example:

```text
GET /students?search=rahul&course=Computer%20Science&skip=0&limit=20
```

### Request body

`POST` and `PUT` use the following JSON shape:

```json
{
  "name": "John Doe",
  "age": 20,
  "course": "Computer Science",
  "marks": 85.5
}
```

`PATCH /students/{student_id}/marks` accepts:

```json
{
  "marks": 90
}
```

Validation rules are enforced by Pydantic:

- `name`: 2 to 50 characters
- `age`: greater than 0 and less than 120
- `course`: 2 to 100 characters
- `marks`: between 0 and 100, inclusive

Invalid requests return FastAPI's standard `422` response. Requests for a
missing student return `404` with `Student not found`.

## Database

The API stores data in `Backend/students.db`, regardless of the directory from
which Uvicorn is started. The `students` table contains:

```sql
id INTEGER PRIMARY KEY AUTOINCREMENT
name TEXT NOT NULL
age INTEGER NOT NULL
course TEXT NOT NULL
marks REAL NOT NULL
```

The repository includes a SQLite database file. The API creates the table when
needed, but it does not provide migrations, seed data, or a reset command.

## CORS

The API allows browser requests from:

- `http://localhost:8080`
- `http://127.0.0.1:8080`

When running the frontend locally, use port `8080` or update the origins in
`student_api/main.py`.

## Project Structure

```text
Backend/
  requirements.txt       # Python dependencies
  students.db            # SQLite database used by the API
  student_api/
    main.py              # Maintained FastAPI application and routes
    crud.py              # SQLite CRUD operations
    database.py           # Connection and table creation
    schemas.py            # Pydantic request and response models
    api_main.py           # Older API example; not the current entry point
  learning-journey/
    main.py               # In-memory console version
    sms_v2.py             # JSON-backed console version
    sms_v3.py             # Follow-up JSON practice version
    sms_sqlite.py         # SQLite practice script
    students.json         # Sample JSON data
```

## Learning Journey

The scripts in `learning-journey/` are independent practice implementations,
not dependencies of the FastAPI service. They progress from in-memory data to
JSON persistence and SQLite operations. Run them from that directory when
following the exercises, for example:

```powershell
python .\learning-journey\sms_v2.py
```

The learning scripts use their own relative paths and behavior. In particular,
their database file handling is separate from the API's `Backend/students.db`.

## Technologies

- Python
- FastAPI
- Pydantic
- SQLite
- Uvicorn
