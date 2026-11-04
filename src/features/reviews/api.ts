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
import type { Review } from "./types";

const RESOURCE = "/reviews";

export const reviewKeys = {
	all: ["reviews"] as const,
	detail: (key: string) => ["reviews", key] as const,
};

export const useReviews = (): UseQueryResult<Array<Review>, ApiError> =>
	useQuery({
		queryKey: reviewKeys.all,
		queryFn: () => getList<Review>(RESOURCE),
	});

export const useReview = (key: string): UseQueryResult<Review, ApiError> =>
	useQuery({
		queryKey: reviewKeys.detail(key),
		queryFn: () => getOne<Review>(`${RESOURCE}/${segment(key)}`),
	});

export const useCreateReview = (): UseMutationResult<
	Review,
	ApiError,
	Payload
> => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	return useMutation({
		meta: { successMessage: "Створено" },
		mutationFn: (payload: Payload) => postOne<Review>(RESOURCE, payload),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: reviewKeys.all });
			await navigate({ to: "/reviews" });
		},
	});
};

export const useUpdateReview = (
	key: string
): UseMutationResult<Review, ApiError, Payload> => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	return useMutation({
		meta: { successMessage: "Зміни збережено" },
		mutationFn: (payload: Payload) =>
			patchOne<Review>(`${RESOURCE}/${segment(key)}`, payload),
		onSuccess: async () => {
			// the prefix also covers the detail query of this record
			await queryClient.invalidateQueries({ queryKey: reviewKeys.all });
			await navigate({ to: "/reviews" });
		},
	});
};

export const useDeleteReview = (): UseMutationResult<
	void,
	ApiError,
	string
> => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (key: string) => deleteOne(`${RESOURCE}/${segment(key)}`),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: reviewKeys.all });
		},
	});
};
