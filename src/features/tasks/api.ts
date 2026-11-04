import {
	type UseMutationResult,
	type UseQueryResult,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { ApiError } from "@/lib/apiError";
import {
	deleteOne,
	getList,
	getOne,
	patchOne,
	postOne,
	segment,
} from "@/lib/api";
import type { Payload } from "@/lib/forms";
import type { Task } from "./types";

const RESOURCE = "/tasks";

export const taskKeys = {
	all: ["tasks"] as const,
	detail: (key: string) => ["tasks", key] as const,
};

export const useTasks = (): UseQueryResult<Array<Task>, ApiError> =>
	useQuery({
		queryKey: taskKeys.all,
		queryFn: () => getList<Task>(RESOURCE),
	});

export const useTask = (key: string): UseQueryResult<Task, ApiError> =>
	useQuery({
		queryKey: taskKeys.detail(key),
		queryFn: () => getOne<Task>(`${RESOURCE}/${segment(key)}`),
	});

export const useCreateTask = (): UseMutationResult<Task, ApiError, Payload> => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	return useMutation({
		meta: { successMessage: "Створено" },
		mutationFn: (payload: Payload) => postOne<Task>(RESOURCE, payload),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: taskKeys.all });
			await navigate({ to: "/tasks" });
		},
	});
};

export const useUpdateTask = (
	key: string
): UseMutationResult<Task, ApiError, Payload> => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	return useMutation({
		meta: { successMessage: "Зміни збережено" },
		mutationFn: (payload: Payload) =>
			patchOne<Task>(`${RESOURCE}/${segment(key)}`, payload),
		onSuccess: async () => {
			// the prefix also covers the detail query of this record
			await queryClient.invalidateQueries({ queryKey: taskKeys.all });
			await navigate({ to: "/tasks" });
		},
	});
};

export const useDeleteTask = (): UseMutationResult<void, ApiError, string> => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (key: string) => deleteOne(`${RESOURCE}/${segment(key)}`),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: taskKeys.all });
		},
	});
};
