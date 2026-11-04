import apiClient, { type ApiResponse } from "./axios";
import type { ApiError } from "./apiError";

// Every query and mutation fails with ApiError (see the response interceptor);
// meta.successMessage of a mutation is shown in a toast (see App.tsx)
declare module "@tanstack/react-query" {
	interface Register {
		defaultError: ApiError;
		mutationMeta: { successMessage?: string };
	}
}

// Thin wrappers over the Axios instance: they unwrap { message, data } of the API
export const getList = async <T>(url: string): Promise<Array<T>> => {
	const response = await apiClient.get<ApiResponse<Array<T>>>(url);
	return response.data.data;
};

export const getOne = async <T>(url: string): Promise<T> => {
	const response = await apiClient.get<ApiResponse<T>>(url);
	return response.data.data;
};

export const postOne = async <T>(url: string, payload: unknown): Promise<T> => {
	const response = await apiClient.post<ApiResponse<T>>(url, payload);
	return response.data.data;
};

export const patchOne = async <T>(
	url: string,
	payload: unknown
): Promise<T> => {
	const response = await apiClient.patch<ApiResponse<T>>(url, payload);
	return response.data.data;
};

export const deleteOne = async (url: string): Promise<void> => {
	await apiClient.delete(url);
};

// path segment for keys that come from users (logins, skill names)
export const segment = (value: string): string => encodeURIComponent(value);
