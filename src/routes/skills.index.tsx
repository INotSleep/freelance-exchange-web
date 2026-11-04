import { createFileRoute } from "@tanstack/react-router";
import { SkillListPage } from "@/features/skills/pages";

export const Route = createFileRoute("/skills/")({
	component: SkillListPage,
});
