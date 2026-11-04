import { createFileRoute } from "@tanstack/react-router";
import { TaskEditPage } from "@/features/tasks/pages";

export const Route = createFileRoute("/tasks/$id")({
	component: TaskEditPage,
});
