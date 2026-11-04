import { createFileRoute } from "@tanstack/react-router";
import { ReviewCreatePage } from "@/features/reviews/pages";

export const Route = createFileRoute("/reviews/new")({
	component: ReviewCreatePage,
});
