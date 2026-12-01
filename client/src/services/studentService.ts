import { api } from "./api";
import type { Student, StudentListResponse, ApiResponse } from "../types/api";

export interface StudentData {
    name: string;
    email: string;
    course: string;
    enrollmentYear: number;
}

export interface StudentFilters {
    search?: string;
    course?: string;
    enrollmentYear?: number;
    sortBy?: "name" | "email" | "course" | "enrollmentYear";
    order?: "asc" | "desc";
    page?: number;
    limit?: number;
}

export const studentService = {
    async getAll(filters: StudentFilters = {}) {
        const response = await api.get<StudentListResponse>("/students", { params: filters });
        return response.data;
    },
    async create(data: StudentData) {
        const response = await api.post<ApiResponse<Student>>("/students", data);
        return response.data.data;
    },
    async update(id: string, data: StudentData) {
        const response = await api.put<ApiResponse<Student>>(`/students/${id}`, data);
        return response.data.data;
    },
    async remove(id: string) {
        const response = await api.delete<ApiResponse<Student>>(`/students/${id}`);
        return response.data;
    },
};
