import type { Option } from "@/lib/forms";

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

// Ukrainian names of the enum values for badges and selects
const ENUM_LABELS: Record<string, string> = {
	COMPANY: "Компанія",
	INDIVIDUAL: "Фізична особа",
	VERIFIED: "Верифікований",
	UNVERIFIED: "Не верифікований",
	PENDING: "Очікує",
	REJECTED: "Відхилено",
	CANCELLED: "Скасовано",
	OPEN: "Відкрита",
	IN_PROGRESS: "У роботі",
	COMPLETED: "Виконана",
	ACCEPTED: "Прийнята",
	WITHDRAWN: "Відкликана",
};

export const enumLabel = (value: string): string => ENUM_LABELS[value] ?? value;

export const enumOptions = (values: ReadonlyArray<string>): Array<Option> =>
	values.map((value) => ({ value, label: enumLabel(value) }));
