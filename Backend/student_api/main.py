from contextlib import asynccontextmanager
from typing import List, Optional

from fastapi import FastAPI, HTTPException, Query, status

from student_api import crud
from student_api.database import create_tables
from student_api.schemas import (
    StudentCreate,
    StudentMarksUpdate,
    StudentResponse,
    StudentUpdate,
)
from fastapi.middleware.cors import CORSMiddleware


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_tables()
    yield


app = FastAPI(
    title="Student Management API",
    description="A beginner-friendly, portfolio-ready backend API for managing students.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8080",
        "http://127.0.0.1:8080",
        "https://student-management-system-8lwbcsbfj-jayesh-86c0.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def health_check():
    return {"status": "ok", "message": "Student Management API is running"}


@app.get("/students", response_model=List[StudentResponse])
def list_students(
    search: Optional[str] = Query(default=None, description="Search by student name"),
    course: Optional[str] = Query(default=None, description="Filter by course"),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
):
    return crud.get_students(search=search, course=course, skip=skip, limit=limit)


@app.get("/students/{student_id}", response_model=StudentResponse)
def get_student(student_id: int):
    student = crud.get_student_by_id(student_id)

    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")

    return student


@app.post(
    "/students",
    response_model=StudentResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_student(student: StudentCreate):
    return crud.create_student(student)


@app.put("/students/{student_id}", response_model=StudentResponse)
def replace_student(student_id: int, student: StudentUpdate):
    updated_student = crud.update_student(student_id, student)

    if updated_student is None:
        raise HTTPException(status_code=404, detail="Student not found")

    return updated_student


@app.patch("/students/{student_id}/marks", response_model=StudentResponse)
def change_student_marks(student_id: int, marks_update: StudentMarksUpdate):
    updated_student = crud.update_student_marks(student_id, marks_update.marks)

    if updated_student is None:
        raise HTTPException(status_code=404, detail="Student not found")

    return updated_student


@app.delete("/students/{student_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_student(student_id: int):
    deleted = crud.delete_student(student_id)

    if not deleted:
        raise HTTPException(status_code=404, detail="Student not found")

    return None
