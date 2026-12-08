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

interface ProfileImageResponse {
    url: string;
    publicId: string;
}

export const studentService = {
    async getAll(filters: StudentFilters = {}) {
        const response = await api.get<StudentListResponse>(
            "/students",
            { params: filters }
        );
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

    async uploadProfileImage(
        id: string,
        file: File,
        onProgress?: (percentage: number) => void
    ) {
        const formData = new FormData();
        formData.append("image", file);

        const response = await api.post<{
            success: boolean;
            message: string;
            image: ProfileImageResponse;
        }>(
            `/upload/students/${id}/image`,
            formData,
            {
                headers: {
                    "Content-Type": "multipart/form-data"
                },
                onUploadProgress: (event) => {
                    if (event.total) {
                        const percentage = Math.round(
                            (event.loaded * 100) / event.total
                        );
                        onProgress?.(percentage);
                    }
                }
            }
        );

        return response.data.image;
    },

    async deleteProfileImage(id: string) {
        const response = await api.delete<ApiResponse<null>>(
            `/upload/students/${id}/image`
        );
        return response.data;
    }
};
