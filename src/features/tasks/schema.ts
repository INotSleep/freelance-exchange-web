import { z } from "zod";
import { TASK_STATUSES } from "@/features/shared/enums";
import {
	type FormMode,
	type Payload,
	buildPayload,
	toDateInput,
	toDateTimeInput,
	toInput,
} from "@/lib/forms";
import * as rules from "@/lib/zodRules";
import type { Task } from "./types";

// validatorCreateTask: customerProfileLogin, title, description, budget, deadline are required
const taskFields = z.object({
	customerProfileLogin: rules.reference,
	title: rules.requiredText(256),
	budget: rules.amount,
	deadline: rules.date,
	status: rules.optionalEnum(TASK_STATUSES),
	completedAt: rules.optionalDateTime,
	description: rules.requiredText(4096),
	skills: rules.skills,
});

export const taskFormSchema = (mode: FormMode): typeof taskFields =>
	taskFields.superRefine((values, context) => {
		// old tasks of the seed have past deadlines, so the check is only for new ones
		if (mode === "create" && values.deadline < rules.today()) {
			context.addIssue({
				code: "custom",
				path: ["deadline"],
				message: "Дедлайн не може бути в минулому",
			});
		}
		if (values.status === "COMPLETED" && values.completedAt === "") {
			context.addIssue({
				code: "custom",
				path: ["completedAt"],
				message: "Для виконаної задачі вкажіть дату завершення",
			});
		}
		if (values.status !== "COMPLETED" && values.completedAt !== "") {
			context.addIssue({
				code: "custom",
				path: ["completedAt"],
				message: "Дата завершення потрібна лише для статусу «Виконана»",
			});
		}
	});

export type TaskFormValues = z.input<typeof taskFields>;
export type TaskFormOutput = z.output<typeof taskFields>;

export const taskDefaults = (task?: Task): TaskFormValues => ({
	customerProfileLogin: task?.customerLogin ?? "",
	title: task?.title ?? "",
	budget: toInput(task?.budget),
	// a new task gets two weeks by default
	deadline: task ? toDateInput(task.deadline) : rules.today(14),
	status: task?.status ?? "OPEN",
	completedAt: toDateTimeInput(task?.completedAt),
	description: task?.description ?? "",
	skills: task?.skills ?? [],
});

export const taskPayload = (values: TaskFormOutput, mode: FormMode): Payload =>
	buildPayload(values, mode, { nullable: ["completedAt"] });
