import { z } from "zod";
import { type FormMode, type Payload, buildPayload } from "@/lib/forms";
import * as rules from "@/lib/zodRules";
import type { Skill } from "./types";

const skillFields = z.object({
	name: rules.requiredText(64),
	description: rules.optionalText(512),
});

export const skillFormSchema = (): typeof skillFields => skillFields;

export type SkillFormValues = z.input<typeof skillFields>;
export type SkillFormOutput = z.output<typeof skillFields>;

export const skillDefaults = (skill?: Skill): SkillFormValues => ({
	name: skill?.name ?? "",
	description: skill?.description ?? "",
});

export const skillPayload = (
	values: SkillFormOutput,
	mode: FormMode
): Payload =>
	buildPayload(values, mode, {
		nullable: ["description"],
		editable: ["description"],
	});
