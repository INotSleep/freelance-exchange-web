import { z } from "zod";
import {
	type FormMode,
	type Payload,
	buildPayload,
	toInput,
} from "@/lib/forms";
import * as rules from "@/lib/zodRules";
import type { Review } from "./types";

const reviewFields = z.object({
	taskId: rules.reference,
	authorProfileLogin: rules.reference,
	recipientProfileLogin: rules.reference,
	rating: rules.rating,
	reviewText: rules.optionalText(4096),
});

export const reviewFormSchema = (): typeof reviewFields =>
	reviewFields.superRefine((values, context) => {
		if (values.authorProfileLogin === values.recipientProfileLogin) {
			context.addIssue({
				code: "custom",
				path: ["recipientProfileLogin"],
				message: "Не можна залишити відгук самому собі",
			});
		}
	});

export type ReviewFormValues = z.input<typeof reviewFields>;
export type ReviewFormOutput = z.output<typeof reviewFields>;

export const reviewDefaults = (review?: Review): ReviewFormValues => ({
	taskId: review?.taskId ?? "",
	authorProfileLogin: review?.authorLogin ?? "",
	recipientProfileLogin: review?.recipientLogin ?? "",
	rating: toInput(review?.rating),
	reviewText: review?.text ?? "",
});

export const reviewPayload = (
	values: ReviewFormOutput,
	mode: FormMode
): Payload =>
	buildPayload(values, mode, {
		nullable: ["reviewText"],
		editable: ["rating", "reviewText"],
	});
