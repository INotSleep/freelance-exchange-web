import { createFileRoute } from "@tanstack/react-router";
import { SkillCreatePage } from "@/features/skills/pages";

export const Route = createFileRoute("/skills/new")({
	component: SkillCreatePage,
});
