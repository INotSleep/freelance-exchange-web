import { createFileRoute } from "@tanstack/react-router";
import { TaskBidCreatePage } from "@/features/taskBids/pages";

export const Route = createFileRoute("/task-bids/new")({
	component: TaskBidCreatePage,
});
