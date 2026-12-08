export interface Student {
    _id: string;
    name: string;
    email: string;
    course: string;
    enrollmentYear: number;
    profileImage?: string;
    profileImagePublicId?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

export interface StudentListResponse {
    success: boolean;
    message: string;
    data: Student[];
    pagination: {
        currentPage: number;
        totalPages: number;
        totalRecords: number;
        pageSize: number;
    };
}

export interface User {
    id: string;
    name: string;
    email: string;
    role: "user" | "admin";
}

export interface LoginResponse {
    success: boolean;
    message: string;
    token: string;
    data: User;
}
