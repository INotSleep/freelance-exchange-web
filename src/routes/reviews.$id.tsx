import { createFileRoute } from "@tanstack/react-router";
import { ReviewEditPage } from "@/features/reviews/pages";

export const Route = createFileRoute("/reviews/$id")({
	component: ReviewEditPage,
});
