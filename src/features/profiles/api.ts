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
import type { Profile } from "./types";

const RESOURCE = "/profiles";

export const profileKeys = {
	all: ["profiles"] as const,
	detail: (key: string) => ["profiles", key] as const,
};

export const useProfiles = (): UseQueryResult<Array<Profile>, ApiError> =>
	useQuery({
		queryKey: profileKeys.all,
		queryFn: () => getList<Profile>(RESOURCE),
	});

export const useProfile = (key: string): UseQueryResult<Profile, ApiError> =>
	useQuery({
		queryKey: profileKeys.detail(key),
		queryFn: () => getOne<Profile>(`${RESOURCE}/${segment(key)}`),
	});

export const useCreateProfile = (): UseMutationResult<
	Profile,
	ApiError,
	Payload
> => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	return useMutation({
		meta: { successMessage: "Створено" },
		mutationFn: (payload: Payload) => postOne<Profile>(RESOURCE, payload),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: profileKeys.all });
			await navigate({ to: "/profiles" });
		},
	});
};

export const useUpdateProfile = (
	key: string
): UseMutationResult<Profile, ApiError, Payload> => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	return useMutation({
		meta: { successMessage: "Зміни збережено" },
		mutationFn: (payload: Payload) =>
			patchOne<Profile>(`${RESOURCE}/${segment(key)}`, payload),
		onSuccess: async () => {
			// the prefix also covers the detail query of this record
			await queryClient.invalidateQueries({ queryKey: profileKeys.all });
			await navigate({ to: "/profiles" });
		},
	});
};

export const useDeleteProfile = (): UseMutationResult<
	void,
	ApiError,
	string
> => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (key: string) => deleteOne(`${RESOURCE}/${segment(key)}`),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: profileKeys.all });
		},
	});
};
