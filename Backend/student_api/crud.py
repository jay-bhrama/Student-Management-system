from student_api.database import get_connection
from student_api.schemas import StudentCreate, StudentUpdate


def row_to_student(row):
    return {
        "id": row["id"],
        "name": row["name"],
        "age": row["age"],
        "course": row["course"],
        "marks": row["marks"],
    }


def get_students(search=None, course=None, skip=0, limit=20):
    conn = get_connection()
    cursor = conn.cursor()

    query = "SELECT * FROM students WHERE 1 = 1"
    params = []

    if search:
        query += " AND name LIKE ?"
        params.append(f"%{search}%")

    if course:
        query += " AND course = ?"
        params.append(course)

    query += " ORDER BY id LIMIT ? OFFSET ?"
    params.extend([limit, skip])

    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()

    return [row_to_student(row) for row in rows]


def get_student_by_id(student_id):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM students WHERE id = ?", (student_id,))
    row = cursor.fetchone()
    conn.close()

    if row is None:
        return None

    return row_to_student(row)


def create_student(student: StudentCreate):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        INSERT INTO students (name, age, course, marks)
        VALUES (?, ?, ?, ?)
        """,
        (student.name, student.age, student.course, student.marks),
    )

    conn.commit()
    student_id = cursor.lastrowid
    conn.close()

    return get_student_by_id(student_id)


def update_student(student_id, student: StudentUpdate):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        UPDATE students
        SET name = ?, age = ?, course = ?, marks = ?
        WHERE id = ?
        """,
        (student.name, student.age, student.course, student.marks, student_id),
    )

    conn.commit()
    updated = cursor.rowcount
    conn.close()

    if updated == 0:
        return None

    return get_student_by_id(student_id)


def update_student_marks(student_id, marks):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        UPDATE students
        SET marks = ?
        WHERE id = ?
        """,
        (marks, student_id),
    )

    conn.commit()
    updated = cursor.rowcount
    conn.close()

    if updated == 0:
        return None

    return get_student_by_id(student_id)


def delete_student(student_id):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("DELETE FROM students WHERE id = ?", (student_id,))

    conn.commit()
    deleted = cursor.rowcount
    conn.close()

    return deleted > 0
