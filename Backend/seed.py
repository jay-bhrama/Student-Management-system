import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DATABASE_PATH = BASE_DIR / "students.db"

students = [
    ("Aarav Sharma", 20, "BCA", 85),
    ("Ananya Singh", 21, "BCA", 91),
    ("Rohan Verma", 20, "BCA", 78),
    ("Priya Gupta", 19, "BCA", 88),
    ("Arjun Mehta", 21, "BCA", 82),
    ("Sneha Kapoor", 20, "BCA", 95),
    ("Karan Malhotra", 22, "BCA", 74),
    ("Ishita Jain", 19, "BCA", 89),
    ("Aditya Kumar", 20, "BCA", 81),
    ("Neha Agarwal", 21, "BCA", 93),
    ("Yash Sharma", 20, "BCA", 76),
    ("Kavya Verma", 19, "BCA", 87),
    ("Dev Patel", 21, "BCA", 90),
    ("Meera Singh", 20, "BCA", 84),
    ("Vivek Joshi", 22, "BCA", 72),
]

conn = sqlite3.connect(DATABASE_PATH)
cursor = conn.cursor()

# Make sure the table exists
cursor.execute("""
    CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        age INTEGER NOT NULL,
        course TEXT NOT NULL,
        marks REAL NOT NULL
    )
""")

# Only insert if the database is empty
cursor.execute("SELECT COUNT(*) FROM students")
count = cursor.fetchone()[0]

if count == 0:
    cursor.executemany(
        """
        INSERT INTO students (name, age, course, marks)
        VALUES (?, ?, ?, ?)
        """,
        students
    )

    conn.commit()
    print(f"Successfully added {len(students)} demo students.")

else:
    print(f"Database already contains {count} students. No students added.")

conn.close()