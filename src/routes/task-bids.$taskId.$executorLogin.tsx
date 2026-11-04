import { createFileRoute } from "@tanstack/react-router";
import { TaskBidEditPage } from "@/features/taskBids/pages";

export const Route = createFileRoute("/task-bids/$taskId/$executorLogin")({
	component: TaskBidEditPage,
});
