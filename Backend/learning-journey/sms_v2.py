"""
Version 2: JSON File Persistence
==================================
Learning Concepts & Improvements:
- File I/O operations (reading/writing JSON files)
- Data persistence (data survives program restarts)
- Function organization and modularity
- String formatting and user input validation
- List comprehension and data manipulation
- Dictionary and list operations

Key improvements over v1:
- Data is saved to disk in JSON format
- Auto ID generation using helper function
- Better formatted output for users
- Separation of concerns (functions for each operation)
"""

import json
def save_students():
    with open("students.json", "w") as file:
        json.dump(students, file, indent=4)

def generate_id():
    if len(students) == 0:
        return 1

    max_id = 0

    for student in students:
        if student["id"] > max_id:
            max_id = student["id"]

    return max_id + 1

def add_student():
    name = input("Enter student name: ")
    age = int(input("Enter student age: "))
    course = input("Enter student course: ")
    marks = float(input("Enter student marks: "))
    new_student = {
            "id": generate_id(),
            "name": name,
            "age": age,
            "course": course,
            "marks": marks
        }
    students.append(new_student)
    save_students()
    print(f"{name} has been added to the student list.")

def view_students():
    if not students:
        print("No students found.")
    else:
        for student in students:
            print(f"ID: {student['id']}")
            print(f"Name: {student['name']}")
            print(f"Age: {student['age']}")
            print(f"Course: {student['course']}")
            print(f"Marks: {student['marks']}")
            print("-" * 30)

def search_student():
     search_name = input("Enter Student Name: ")

     found = False

     for student in students:

       if student['name'].lower() == search_name.lower():

        print(f"ID: {student['id']}")
        print(f"Name: {student['name']}")
        print(f"Age: {student['age']}")
        print(f"Course: {student['course']}")
        print(f"Marks: {student['marks']}")
        print("-" * 30)

        found = True
        break

     if not found:
        print("Student not found.")

def delete_student():
     delete_name = input("Enter Student Name: ")

     found = False

     
     for student in students:

       if student['name'].lower() == delete_name.lower():
        students.remove(student)
        save_students()
        print(f"{delete_name} has been deleted from the student list.")
        found = True
        break 
       
     if not found:
        print("Student not found.")

def update_student():
    update_name = input("Enter Student Name: ")
    
    found = False
    
    for student in students:
    
         if student['name'].lower() == update_name.lower():
            new_age = int(input("Enter new age: "))
            new_course = input("Enter new course: ")
            new_marks = float(input("Enter new marks: "))
    
            student['age'] = new_age
            student['course'] = new_course
            student['marks'] = new_marks
            save_students()
            print(f"{update_name}'s information has been updated.")
            found = True
            break
    
         if not found:
            print("Student not found.")


try:
    with open("students.json", "r") as file:
        students = json.load(file)

except FileNotFoundError:
    students = []

while True:
    print("\n===== STUDENT MANAGEMENT SYSTEM =====")
    print("1. Add Student")
    print("2. View Students")
    print("3. Search Student")
    print("4. Delete Student")
    print("5. Update Student")
    print("6. Exit")

    choice = input("Enter your choice: ")

    if choice == '1':
        add_student()
    elif choice == '2':
        view_students()

    elif choice == '3':
        search_student()

    elif choice == '4':
        delete_student()

    elif choice == '5':
        update_student()

    elif choice == '6':        
        print("Exiting the program. Goodbye!")
        break

      