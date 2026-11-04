import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import type { FunctionComponent } from "@/common/types";
import {
	CheckboxGroupField,
	SelectField,
	TextAreaField,
	TextField,
} from "@/components/forms/Fields";
import { FormCard } from "@/components/forms/FormCard";
import { Spinner } from "@/components/ui/Spinner";
import { buttonSecondary } from "@/components/ui/styles";
import { useServerErrors } from "@/hooks/useServerErrors";
import { type FormMode, type Payload, toOptions } from "@/lib/forms";
import {
	PROFILE_STATUSES,
	PROFILE_TYPES,
	enumOptions,
} from "@/features/shared/enums";
import { useSkills } from "@/features/skills/api";
import {
	type ProfileFormOutput,
	type ProfileFormValues,
	profileDefaults,
	profileFormSchema,
	profilePayload,
} from "./schema";
import type { Profile } from "./types";

type ProfileFormProps = {
	mode: FormMode;
	initial?: Profile;
	isPending: boolean;
	serverError: unknown;
	onSubmit: (payload: Payload) => void;
};

export const ProfileForm = ({
	mode,
	initial,
	isPending,
	serverError,
	onSubmit,
}: ProfileFormProps): FunctionComponent => {
	const skills = useSkills();
	const {
		register,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm<ProfileFormValues, unknown, ProfileFormOutput>({
		resolver: zodResolver(profileFormSchema()),
		defaultValues: profileDefaults(initial),
	});
	useServerErrors(serverError, setError);

	// selects are rendered only when their options are loaded, otherwise the default value is lost
	if (skills.isPending) return <Spinner />;

	const submit = handleSubmit((values) => {
		onSubmit(profilePayload(values, mode));
	});

	return (
		<FormCard
			isPending={isPending}
			serverError={serverError}
			submitLabel={mode === "create" ? "Створити" : "Зберегти зміни"}
			cancel={
				<Link className={buttonSecondary} to="/profiles">
					Скасувати
				</Link>
			}
			onSubmit={submit}
		>
			<TextField
				required
				error={errors.userLogin?.message}
				label="Логін"
				readOnly={mode === "edit"}
				registration={register("userLogin")}
			/>
			<TextField
				required
				error={errors.name?.message}
				label="Ім'я або назва компанії"
				registration={register("name")}
			/>
			<TextField
				error={errors.altName?.message}
				label="Альтернативне ім'я"
				registration={register("altName")}
			/>
			<SelectField
				error={errors.type?.message}
				label="Тип"
				options={enumOptions(PROFILE_TYPES)}
				registration={register("type")}
			/>
			<TextField
				required
				error={errors.country?.message}
				label="Країна"
				registration={register("country")}
			/>
			<SelectField
				error={errors.status?.message}
				label="Статус"
				options={enumOptions(PROFILE_STATUSES)}
				registration={register("status")}
			/>
			<TextAreaField
				error={errors.description?.message}
				label="Опис"
				registration={register("description")}
			/>
			<CheckboxGroupField
				error={errors.skills?.message}
				label="Навички"
				options={toOptions(skills.data, (skill) => skill.name)}
				registration={register("skills")}
			/>
		</FormCard>
	);
};
