import {
	type UseMutationResult,
	type UseQueryResult,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { taskKeys } from "@/features/tasks/api";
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
import type { TaskBid } from "./types";

const RESOURCE = "/task-bids";

// a bid is identified by the pair (task, executor): /task-bids/:taskId/:executorProfileLogin
export type TaskBidKey = { taskId: string; executorLogin: string };

const keyPath = ({ taskId, executorLogin }: TaskBidKey): string =>
	`${RESOURCE}/${taskId}/${segment(executorLogin)}`;

export const taskBidKeys = {
	all: ["task-bids"] as const,
	detail: ({ taskId, executorLogin }: TaskBidKey) =>
		["task-bids", taskId, executorLogin] as const,
};

export const useTaskBids = (): UseQueryResult<Array<TaskBid>, ApiError> =>
	useQuery({
		queryKey: taskBidKeys.all,
		queryFn: () => getList<TaskBid>(RESOURCE),
	});

export const useTaskBid = (
	key: TaskBidKey
): UseQueryResult<TaskBid, ApiError> =>
	useQuery({
		queryKey: taskBidKeys.detail(key),
		queryFn: () => getOne<TaskBid>(keyPath(key)),
	});

export const useCreateTaskBid = (): UseMutationResult<
	TaskBid,
	ApiError,
	Payload
> => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	return useMutation({
		meta: { successMessage: "Створено" },
		mutationFn: (payload: Payload) => postOne<TaskBid>(RESOURCE, payload),
		onSuccess: async () => {
			// the task page shows its bids, so tasks are refreshed too
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: taskBidKeys.all }),
				queryClient.invalidateQueries({ queryKey: taskKeys.all }),
			]);
			await navigate({ to: "/task-bids" });
		},
	});
};

export const useUpdateTaskBid = (
	key: TaskBidKey
): UseMutationResult<TaskBid, ApiError, Payload> => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	return useMutation({
		meta: { successMessage: "Зміни збережено" },
		mutationFn: (payload: Payload) => patchOne<TaskBid>(keyPath(key), payload),
		onSuccess: async () => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: taskBidKeys.all }),
				queryClient.invalidateQueries({ queryKey: taskKeys.all }),
			]);
			await navigate({ to: "/task-bids" });
		},
	});
};

export const useDeleteTaskBid = (): UseMutationResult<
	void,
	ApiError,
	TaskBidKey
> => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (key: TaskBidKey) => deleteOne(keyPath(key)),
		onSuccess: async () => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: taskBidKeys.all }),
				queryClient.invalidateQueries({ queryKey: taskKeys.all }),
			]);
		},
	});
};
