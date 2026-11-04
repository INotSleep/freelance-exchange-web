import type { ProfileSummary, TaskSummary } from "@/features/shared/types";

// SkillResponseDTO, profiles and tasks come only in the detail response
export type Skill = {
	name: string;
	description: string | null;
	profiles?: Array<ProfileSummary>;
	tasks?: Array<TaskSummary>;
};
