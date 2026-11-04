import { z } from "zod";
import { PROFILE_STATUSES, PROFILE_TYPES } from "@/features/shared/enums";
import { type FormMode, type Payload, buildPayload } from "@/lib/forms";
import * as rules from "@/lib/zodRules";
import type { Profile } from "./types";

const profileFields = z.object({
	userLogin: rules.login,
	name: rules.requiredText(512),
	altName: rules.optionalText(256),
	type: rules.optionalEnum(PROFILE_TYPES),
	country: rules.requiredText(128),
	status: rules.optionalEnum(PROFILE_STATUSES),
	description: rules.optionalText(4096),
	skills: rules.skills,
});

export const profileFormSchema = (): typeof profileFields => profileFields;

export type ProfileFormValues = z.input<typeof profileFields>;
export type ProfileFormOutput = z.output<typeof profileFields>;

export const profileDefaults = (profile?: Profile): ProfileFormValues => ({
	userLogin: profile?.login ?? "",
	name: profile?.name ?? "",
	altName: profile?.altName ?? "",
	type: profile?.type ?? "INDIVIDUAL",
	country: profile?.country ?? "",
	status: profile?.status ?? "UNVERIFIED",
	description: profile?.description ?? "",
	skills: profile?.skills ?? [],
});

export const profilePayload = (
	values: ProfileFormOutput,
	mode: FormMode
): Payload =>
	buildPayload(values, mode, {
		nullable: ["altName", "description"],
		editable: [
			"name",
			"altName",
			"type",
			"country",
			"status",
			"description",
			"skills",
		],
	});
