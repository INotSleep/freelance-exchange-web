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
import type { Skill } from "./types";

const RESOURCE = "/skills";

export const skillKeys = {
	all: ["skills"] as const,
	detail: (key: string) => ["skills", key] as const,
};

export const useSkills = (): UseQueryResult<Array<Skill>, ApiError> =>
	useQuery({
		queryKey: skillKeys.all,
		queryFn: () => getList<Skill>(RESOURCE),
	});

export const useSkill = (key: string): UseQueryResult<Skill, ApiError> =>
	useQuery({
		queryKey: skillKeys.detail(key),
		queryFn: () => getOne<Skill>(`${RESOURCE}/${segment(key)}`),
	});

export const useCreateSkill = (): UseMutationResult<
	Skill,
	ApiError,
	Payload
> => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	return useMutation({
		meta: { successMessage: "Створено" },
		mutationFn: (payload: Payload) => postOne<Skill>(RESOURCE, payload),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: skillKeys.all });
			await navigate({ to: "/skills" });
		},
	});
};

export const useUpdateSkill = (
	key: string
): UseMutationResult<Skill, ApiError, Payload> => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	return useMutation({
		meta: { successMessage: "Зміни збережено" },
		mutationFn: (payload: Payload) =>
			patchOne<Skill>(`${RESOURCE}/${segment(key)}`, payload),
		onSuccess: async () => {
			// the prefix also covers the detail query of this record
			await queryClient.invalidateQueries({ queryKey: skillKeys.all });
			await navigate({ to: "/skills" });
		},
	});
};

export const useDeleteSkill = (): UseMutationResult<void, ApiError, string> => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (key: string) => deleteOne(`${RESOURCE}/${segment(key)}`),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: skillKeys.all });
		},
	});
};
