import { createFileRoute } from "@tanstack/react-router";
import { TaskListPage } from "@/features/tasks/pages";

export const Route = createFileRoute("/tasks/")({
	component: TaskListPage,
});
