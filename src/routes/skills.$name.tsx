import { createFileRoute } from "@tanstack/react-router";
import { SkillEditPage } from "@/features/skills/pages";

export const Route = createFileRoute("/skills/$name")({
	component: SkillEditPage,
});
