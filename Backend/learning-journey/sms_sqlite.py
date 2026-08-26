"""
SQLite Database Implementation
================================
Learning Concepts & Improvements:
- Relational database fundamentals
- SQL queries (CREATE TABLE, INSERT, SELECT, UPDATE, DELETE)
- Database connection management
- Parameterized queries (SQL injection prevention)
- Table schemas and data types
- Cursor operations for database interaction

Key improvements over JSON versions:
- Scalability: SQLite handles larger datasets efficiently
- ACID properties: Data integrity and reliability
- Query flexibility: Complex filtering and searching
- Professional database practices
- Better performance for data-heavy operations
- Transaction management with commit()

Concepts learned:
- Why databases > file storage for real applications
- Connection pooling basics
- Parameter binding for security (?  placeholders)
- Structured data with schemas
"""

import sqlite3

conn = sqlite3.connect('students.db')
cursor = conn.cursor()

cursor.execute("""
CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY,
    name TEXT,
    age INTEGER,
    course TEXT,
    marks REAL
)
""")
def add_student():
    name = input("Enter student name: ")
    age = int(input("Enter student age: "))
    course = input("Enter student course: ")
    marks = float(input("Enter student marks: "))

    cursor.execute("""
    INSERT INTO students (name, age, course, marks)
    VALUES (?, ?, ?, ?)
    """, (name, age, course, marks))

    conn.commit()

    print(f"{name} has been added to the student list.")

def view_students():
    cursor.execute("SELECT * FROM students")
    print(cursor.fetchall())

def search_student():
     search_name = input("Enter student name: ")

     cursor.execute(
        "SELECT * FROM students WHERE name = ?",
        (search_name,)
    )

     student = cursor.fetchone()
     if student:
      print(f"ID: {student[0]}")
      print(f"Name: {student[1]}")
      print(f"Age: {student[2]}")
      print(f"Course: {student[3]}")
      print(f"Marks: {student[4]}")
     else:
      print("Student not found.")

def update_marks():
    try:
        # Get student ID from user
        student_id = int(input("Enter student ID: "))
        
        # Check if student exists
        cursor.execute("SELECT * FROM students WHERE id = ?", (student_id,))
        student = cursor.fetchone()
        
        if not student:
            print(f"Student with ID {student_id} not found.")
            return
        
        # Display current student information
        print(f"\nCurrent Student Information:")
        print(f"Name: {student[1]}")
        print(f"Course: {student[3]}")
        print(f"Current Marks: {student[4]}\n")
        
        # Get new marks from user
        new_marks = float(input("Enter new marks (0-100): "))
        
        # Validate marks range
        if new_marks < 0 or new_marks > 100:
            print("Invalid marks! Marks must be between 0 and 100.")
            return
        
        # Update marks in database
        cursor.execute(
            """
            UPDATE students
            SET marks = ?
            WHERE id = ?
            """,
            (new_marks, student_id)
        )
        conn.commit()
        print(f"\nMarks for {student[1]} have been updated to {new_marks}.")
        
    except ValueError:
        print("Invalid input! Please enter valid numbers.")
    except sqlite3.Error as e:
        print(f"Database error: {e}")
        conn.rollback()
 
def delete_student():
    student_id = int(input("Enter student ID to delete: "))

    cursor.execute(
        """
        DELETE FROM students
        WHERE id = ?
        """,
        (student_id,)
    )
conn.commit()

update_marks()
# view_students()
# search_student()
# delete_student()
view_students()