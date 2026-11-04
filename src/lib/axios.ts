import axios, { type AxiosError } from "axios";
import { useAuthStore } from "@/store/auth";
import { ApiError, type ApiErrorBody } from "./apiError";

// Successful responses of the API: { message, data }
export type ApiResponse<T> = {
	message: string;
	data: T;
};

const apiClient = axios.create({
	baseURL: import.meta.env.VITE_API_BASE_URL,
	headers: {
		"Content-Type": "application/json",
	},
});

// Request interceptor: the token from the login page (Zustand) wins over the one from .env
apiClient.interceptors.request.use((config) => {
	const envToken = import.meta.env.VITE_API_AUTH_TOKEN;
	const token = useAuthStore.getState().token ?? (envToken ? `Bearer ${envToken}` : null);
	if (token) {
		config.headers.Authorization = token;
	}
	return config;
});

// Response interceptor: every error becomes an ApiError with the backend message and field errors
apiClient.interceptors.response.use(
	(response) => response,
	(error: AxiosError<ApiErrorBody>) => {
		const status = error.response?.status ?? null;
		const body = error.response?.data;
		console.error("API Error:", body ?? error.message);

		// 401: the JWT expired (it lives 15 minutes) or is invalid
		if (status === 401 && useAuthStore.getState().token) {
			useAuthStore.getState().expireSession();
		}

		const message = body?.errorMessage ?? (status ? error.message : "The API is not reachable. Is the backend running?");
		return Promise.reject(new ApiError(message, status, body));
	}
);

export default apiClient;
