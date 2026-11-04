import type { ProfileSummary, TaskSummary } from "@/features/shared/types";

export type TaskBid = {
	taskId: string;
	task?: TaskSummary | null;
	executorLogin: string;
	executor?: ProfileSummary | null;
	proposal: string;
	amount: number | null;
	status: string;
	submittedAt: string;
	decidedAt: string | null;
};
