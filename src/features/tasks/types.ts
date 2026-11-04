import type { Review } from "@/features/reviews/types";
import type { ProfileSummary } from "@/features/shared/types";
import type { TaskBid } from "@/features/taskBids/types";

export type Task = {
	id: string;
	title: string;
	description: string;
	budget: number | null;
	// YYYY-MM-DD
	deadline: string;
	status: string;
	customerLogin: string;
	customer?: ProfileSummary | null;
	skills?: Array<string>;
	// only in GET /tasks/:id
	bids?: Array<TaskBid>;
	reviews?: Array<Review>;
	createdAt: string;
	completedAt: string | null;
};
