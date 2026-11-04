import { createFileRoute } from "@tanstack/react-router";
import { ProfileEditPage } from "@/features/profiles/pages";

export const Route = createFileRoute("/profiles/$login")({
	component: ProfileEditPage,
});
