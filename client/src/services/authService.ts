import { api } from "./api";
import type { LoginResponse, User, ApiResponse } from "../types/api";

export interface RegisterData {
    name: string;
    email: string;
    password: string;
}

export interface LoginData {
    email: string;
    password: string;
}

export const authService = {
    async register(data: RegisterData) {
        const response = await api.post<ApiResponse<User>>("/auth/register", data);
        return response.data;
    },

    async login(data: LoginData) {
        const response = await api.post<LoginResponse>("/auth/login", data);

        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.data));

        return response.data;
    },

    async getProfile() {
        const response = await api.get<ApiResponse<User>>("/auth/me");
        return response.data.data;
    },

    logout() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
    },
};
