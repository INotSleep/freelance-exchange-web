// Short objects that the API (summaries.ts in the backend DTOs) nests into responses
export type ProfileSummary = {
	login: string;
	name: string;
	type: string;
	country: string;
	status: string;
};

export type TaskSummary = {
	id: string;
	title: string;
	status: string;
	budget: number | null;
	customer?: ProfileSummary | null;
};
