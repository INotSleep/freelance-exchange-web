import { z } from "zod";
import { BID_STATUSES } from "@/features/shared/enums";
import type { Task } from "@/features/tasks/types";
import {
	type FormMode,
	type Payload,
	buildPayload,
	toDateTimeInput,
	toInput,
} from "@/lib/forms";
import * as rules from "@/lib/zodRules";
import type { TaskBid } from "./types";

const taskBidFields = z.object({
	taskId: rules.reference,
	executorProfileLogin: rules.reference,
	proposedAmount: rules.amount,
	status: rules.optionalEnum(BID_STATUSES),
	decidedAt: rules.optionalDateTime,
	proposalText: rules.requiredText(4096),
});

// the list of tasks lets the form check the rules of the exchange before the request
export const taskBidFormSchema = (
	mode: FormMode,
	tasks: Array<Task>
): typeof taskBidFields =>
	taskBidFields.superRefine((values, context) => {
		const task = tasks.find((item) => item.id === values.taskId);
		if (
			mode === "create" &&
			task?.customerLogin === values.executorProfileLogin
		) {
			context.addIssue({
				code: "custom",
				path: ["executorProfileLogin"],
				message: "Замовник не може робити ставку на власну задачу",
			});
		}
		if (mode === "create" && task && task.status !== "OPEN") {
			context.addIssue({
				code: "custom",
				path: ["taskId"],
				message: "Ставки приймаються тільки на відкриті задачі",
			});
		}
		if (
			(values.status === "ACCEPTED" || values.status === "REJECTED") &&
			values.decidedAt === ""
		) {
			context.addIssue({
				code: "custom",
				path: ["decidedAt"],
				message: "Вкажіть дату рішення замовника",
			});
		}
	});

export type TaskBidFormValues = z.input<typeof taskBidFields>;
export type TaskBidFormOutput = z.output<typeof taskBidFields>;

export const taskBidDefaults = (bid?: TaskBid): TaskBidFormValues => ({
	taskId: bid?.taskId ?? "",
	executorProfileLogin: bid?.executorLogin ?? "",
	proposedAmount: toInput(bid?.amount),
	status: bid?.status ?? "PENDING",
	decidedAt: toDateTimeInput(bid?.decidedAt),
	proposalText: bid?.proposal ?? "",
});

export const taskBidPayload = (
	values: TaskBidFormOutput,
	mode: FormMode
): Payload =>
	buildPayload(values, mode, {
		nullable: ["decidedAt"],
		editable: ["proposalText", "proposedAmount", "status", "decidedAt"],
	});
