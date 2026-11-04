import { createFileRoute } from "@tanstack/react-router";
import { TaskCreatePage } from "@/features/tasks/pages";

export const Route = createFileRoute("/tasks/new")({
	component: TaskCreatePage,
});
