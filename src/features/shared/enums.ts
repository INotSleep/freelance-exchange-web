// Same ENUM types as in the database course project and the API
export const PROFILE_TYPES = ["COMPANY", "INDIVIDUAL"] as const;
export const PROFILE_STATUSES = ["VERIFIED", "UNVERIFIED"] as const;
export const TASK_STATUSES = [
	"OPEN",
	"IN_PROGRESS",
	"COMPLETED",
	"CANCELLED",
] as const;
export const BID_STATUSES = [
	"PENDING",
	"ACCEPTED",
	"REJECTED",
	"WITHDRAWN",
] as const;

export const enumOptions = (
	values: ReadonlyArray<string>
): Array<{ value: string; label: string }> =>
	values.map((value) => ({ value, label: value }));
