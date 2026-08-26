from typing import Optional

from pydantic import BaseModel, Field


class StudentBase(BaseModel):
    name: str = Field(min_length=2, max_length=50)
    age: int = Field(gt=0, lt=120)
    course: str = Field(min_length=2, max_length=100)
    marks: float = Field(ge=0, le=100)


class StudentCreate(StudentBase):
    pass


class StudentUpdate(StudentBase):
    pass


class StudentMarksUpdate(BaseModel):
    marks: float = Field(ge=0, le=100)


class StudentResponse(StudentBase):
    id: int


class StudentFilters(BaseModel):
    search: Optional[str] = None
    course: Optional[str] = None
    skip: int = Field(default=0, ge=0)
    limit: int = Field(default=20, ge=1, le=100)
