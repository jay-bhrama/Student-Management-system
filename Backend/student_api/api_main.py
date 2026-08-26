from fastapi import FastAPI
import sqlite3
from pydantic import BaseModel, Field
from fastapi import FastAPI, HTTPException

class Student(BaseModel):
    name: str = Field(min_length=2, max_length=50)
    age: int = Field(gt=0, lt=120, description="Age must be greater than 0")
    course: str = Field(min_length=2)
    marks: float = Field(..., ge=0, le=100)

class StudentUpdate(BaseModel):
    name: str
    age: int = Field(..., gt=0, lt=120)
    course: str
    marks: float = Field(..., ge=0, le=100)

app = FastAPI()



@app.get("/students")
def get_students():

    conn = sqlite3.connect("../students.db")
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM students")
    rows = cursor.fetchall()

    conn.close()

    students = []

    for row in rows:
        students.append({
            "id": row[0],
            "name": row[1],
            "age": row[2],
            "course": row[3],
            "marks": row[4]
        })

    return students

@app.get("/students/search")
def search_student(name: str):

    conn = sqlite3.connect("../students.db")
    cursor = conn.cursor()

    cursor.execute(
        "SELECT * FROM students WHERE name = ?",
        (name,)
    )

    students = cursor.fetchall()

    conn.close()

    return students

@app.get("/students/filter")
def filter_students(min_marks: float):

    conn = sqlite3.connect("../students.db")
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM students WHERE marks >= ?",
    (min_marks,)
    )

    rows = cursor.fetchall()

    conn.close()


@app.get("/students/{student_id}")
def get_student(student_id: int):

    conn = sqlite3.connect("../students.db")
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM students WHERE id = ?", (student_id,))
    student = cursor.fetchone()

    conn.close()

    if student is None:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    return {
        "id": student[0],
        "name": student[1],
        "age": student[2],
        "course": student[3],
        "marks": student[4]
    }
 



@app.post("/students")
def add_student(student: Student):

    conn = sqlite3.connect("../students.db")
    cursor = conn.cursor()

    cursor.execute("""
    INSERT INTO students (name, age, course, marks)
    VALUES (?, ?, ?, ?)
    """, (student.name, student.age, student.course, student.marks))
