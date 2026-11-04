import { createFileRoute } from "@tanstack/react-router";
import { TaskBidListPage } from "@/features/taskBids/pages";

export const Route = createFileRoute("/task-bids/")({
	component: TaskBidListPage,
});
