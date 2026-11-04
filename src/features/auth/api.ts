import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { ApiError } from "@/lib/apiError";
import { postOne } from "@/lib/api";
import { useAuthStore } from "@/store/auth";
import type { LoginValues } from "./schema";

// only paths of this app, so ?redirect= cannot send the user to another site
const safeRedirect = (redirect: string | undefined): string =>
	redirect?.startsWith("/") && !redirect.startsWith("//") ? redirect : "/";

// POST /auth/login returns the token as data: "Bearer eyJ..."
export const useLogin = (
	redirect?: string
): UseMutationResult<string, ApiError, LoginValues> => {
	const login = useAuthStore((state) => state.login);
	const navigate = useNavigate();

	return useMutation({
		mutationFn: (values: LoginValues) => postOne<string>("/auth/login", values),
		onSuccess: async (token, values) => {
			login(token, values.email);
			await navigate({ href: safeRedirect(redirect) });
		},
	});
};
