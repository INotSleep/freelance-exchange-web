import { createFileRoute } from "@tanstack/react-router";
import { ReviewListPage } from "@/features/reviews/pages";

export const Route = createFileRoute("/reviews/")({
	component: ReviewListPage,
});
