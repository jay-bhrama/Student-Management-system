import { api } from "./api";

/** Exactly the fields the FastAPI backend exposes. */
export interface Student {
  id: number;
  name: string;
  age: number;
  course: string;
  marks: number;
}

export type StudentPayload = Omit<Student, "id">;

export interface StudentQuery {
  search?: string;
  course?: string;
  skip?: number;
  limit?: number;
}

export const studentsService = {
  /** GET /students?search=&course=&skip=&limit= */
  async list(params: StudentQuery = {}): Promise<Student[]> {
    const { data } = await api.get<Student[]>("/students", {
      params: {
        search: params.search?.trim() || undefined,
        course: params.course || undefined,
        skip: params.skip ?? 0,
        limit: params.limit ?? 20,
      },
    });
    return data;
  },

  /** GET /students/{student_id} */
  async get(id: number): Promise<Student> {
    const { data } = await api.get<Student>(`/students/${id}`);
    return data;
  },

  /** POST /students */
  async create(payload: StudentPayload): Promise<Student> {
    const { data } = await api.post<Student>("/students", payload);
    return data;
  },

  /** PUT /students/{student_id} */
  async update(id: number, payload: StudentPayload): Promise<Student> {
    const { data } = await api.put<Student>(`/students/${id}`, payload);
    return data;
  },

  /** PATCH /students/{student_id}/marks — marks must be 0-100 */
  async updateMarks(id: number, marks: number): Promise<Student> {
    const { data } = await api.patch<Student>(`/students/${id}/marks`, { marks });
    return data;
  },

  /** DELETE /students/{student_id} — backend answers 204 No Content */
  async remove(id: number): Promise<void> {
    await api.delete(`/students/${id}`);
  },

  /** GET / — backend health/root check */
  async health(): Promise<unknown> {
    const { data } = await api.get("/");
    return data;
  },
};
