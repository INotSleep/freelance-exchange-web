import { createFileRoute } from "@tanstack/react-router";
import { ProfileListPage } from "@/features/profiles/pages";

export const Route = createFileRoute("/profiles/")({
	component: ProfileListPage,
});
