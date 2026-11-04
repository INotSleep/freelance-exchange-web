import type { ProfileSummary, TaskSummary } from "@/features/shared/types";

export type Review = {
	id: string;
	taskId: string;
	task?: TaskSummary | null;
	authorLogin: string;
	author?: ProfileSummary | null;
	recipientLogin: string;
	recipient?: ProfileSummary | null;
	rating: number;
	text: string | null;
	createdAt: string;
};
