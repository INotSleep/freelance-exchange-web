import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/features/auth/LoginPage";

// ?redirect=/tasks/new: the page to return to after login
type LoginSearch = { redirect?: string };

export const Route = createFileRoute("/login")({
	validateSearch: (search: Record<string, unknown>): LoginSearch =>
		typeof search["redirect"] === "string"
			? { redirect: search["redirect"] }
			: {},
	component: LoginPage,
});
