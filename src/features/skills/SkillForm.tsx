import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import type { FunctionComponent } from "@/common/types";
import { TextAreaField, TextField } from "@/components/forms/Fields";
import { FormCard } from "@/components/forms/FormCard";
import { buttonSecondary } from "@/components/ui/styles";
import { useServerErrors } from "@/hooks/useServerErrors";
import type { FormMode, Payload } from "@/lib/forms";
import {
	type SkillFormOutput,
	type SkillFormValues,
	skillDefaults,
	skillFormSchema,
	skillPayload,
} from "./schema";
import type { Skill } from "./types";

type SkillFormProps = {
	mode: FormMode;
	initial?: Skill;
	isPending: boolean;
	serverError: unknown;
	onSubmit: (payload: Payload) => void;
};

export const SkillForm = ({
	mode,
	initial,
	isPending,
	serverError,
	onSubmit,
}: SkillFormProps): FunctionComponent => {
	const {
		register,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm<SkillFormValues, unknown, SkillFormOutput>({
		resolver: zodResolver(skillFormSchema()),
		defaultValues: skillDefaults(initial),
	});
	useServerErrors(serverError, setError);

	const submit = handleSubmit((values) => {
		onSubmit(skillPayload(values, mode));
	});

	return (
		<FormCard
			isPending={isPending}
			serverError={serverError}
			submitLabel={mode === "create" ? "Створити" : "Зберегти зміни"}
			cancel={
				<Link className={buttonSecondary} to="/skills">
					Скасувати
				</Link>
			}
			onSubmit={submit}
		>
			<TextField
				required
				error={errors.name?.message}
				label="Назва"
				readOnly={mode === "edit"}
				registration={register("name")}
			/>
			<TextAreaField
				error={errors.description?.message}
				label="Опис"
				registration={register("description")}
			/>
		</FormCard>
	);
};
