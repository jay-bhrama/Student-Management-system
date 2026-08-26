"""
Version 1: Basic Data Structure
================================
Learning Concepts:
- Data structures (List of dictionaries)
- JSON object representation in Python
- Hardcoded sample data

This is the foundation - understanding how to organize and structure data
before moving to file persistence and databases.
"""

students =[{
    "id": 1,
    "name": "Jayesh",
    "age": 20
}, {
    "id": 2,
    "name": "Rohit",
    "age": 22
}, {
    "id": 3,
    "name": "Suresh",
    "age": 21
}, {
    "id": 4,
    "name": "Amit",
    "age": 23
}, {
    "id": 5,
    "name": "Priya",
    "age": 20
}, {
    "id": 6,
    "name": "Neha",
    "age": 22
}, {
    "id": 7,
    "name": "Rahul",
    "age": 21
}, {
    "id": 8,
    "name": "Anjali",
    "age": 20
}, {
    "id": 9,
    "name": "Vikram",
    "age": 25
}, {
    "id": 10,
    "name": "Sneha",
    "age": 23
}, {
    "id": 11,
    "name": "Karan",
    "age": 24
}, {
    "id": 12,
    "name": "Pooja",
    "age": 22
}, {
    "id": 13,
    "name": "Arjun",
    "age": 26
}, {
    "id": 14,
    "name": "Sonal",
    "age": 20
}, {
    "id": 15,
    "name": "Riya",
    "age": 22
}, {
    "id": 16,
    "name": "Manish",
    "age": 21
}, {
    "id": 17,
    "name": "Divya",
    "age": 23
}, {
    "id": 18,
    "name": "Aakash",
    "age": 24
}, {
    "id": 19,
    "name": "Shivani",
    "age": 20
}, {
    "id": 20,
    "name": "Nikhil",
    "age": 22
}]

while True:
  print("1. Add Student")
  print("2. View Students")
  print("3. Search Student")
  print("4. Delete Student")
  print("5. Exit")

  choice = input("Enter your choice: ")

  if choice == '1':
    name = input("Enter student name: ")
    age = int(input("Enter student age: "))
    new_student = {
        "id": len(students) + 1,
        "name": name,
        "age": age
    }
    students.append(new_student)
    print(f"{name} has been added to the student list.")


  elif choice == '2':
    if len(students) == 0:
        print("No students found.")

    else:
        print("\nStudent List:")

        for student in students:
         print(student)


  elif choice == '3':
    search_name = input("Enter name:")

    if search_name in students:
        print("Student found.")
    
    else:
        print("Student not found.")

  elif choice == '4':

    delete_name = input("Enter Name To delete: ")

    if delete_name in students:
       students.remove(delete_name)
       print("Student Deleted")

    else:
       print("Students Not Found")

  elif choice == '5':
    print("Goodbye!")
    break

  else:
    print("Invalid choice. Please try again.")

    
    
    
