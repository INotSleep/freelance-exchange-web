import { createFileRoute } from "@tanstack/react-router";
import { ProfileCreatePage } from "@/features/profiles/pages";

export const Route = createFileRoute("/profiles/new")({
	component: ProfileCreatePage,
});
