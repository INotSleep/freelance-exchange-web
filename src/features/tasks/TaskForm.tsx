import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { useForm, useWatch } from "react-hook-form";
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
import { useProfiles } from "@/features/profiles/api";
import { TASK_STATUSES, enumOptions } from "@/features/shared/enums";
import { useSkills } from "@/features/skills/api";
import {
	type TaskFormOutput,
	type TaskFormValues,
	taskDefaults,
	taskFormSchema,
	taskPayload,
} from "./schema";
import type { Task } from "./types";

type TaskFormProps = {
	mode: FormMode;
	initial?: Task;
	isPending: boolean;
	serverError: unknown;
	onSubmit: (payload: Payload) => void;
};

export const TaskForm = ({
	mode,
	initial,
	isPending,
	serverError,
	onSubmit,
}: TaskFormProps): FunctionComponent => {
	const profiles = useProfiles();
	const skills = useSkills();
	const {
		register,
		handleSubmit,
		setError,
		control,
		formState: { errors },
	} = useForm<TaskFormValues, unknown, TaskFormOutput>({
		resolver: zodResolver(taskFormSchema(mode)),
		defaultValues: taskDefaults(initial),
	});
	useServerErrors(serverError, setError);
	const status = useWatch({ control, name: "status" });

	// selects are rendered only when their options are loaded, otherwise the default value is lost
	if (profiles.isPending || skills.isPending) return <Spinner />;

	const submit = handleSubmit((values) => {
		onSubmit(taskPayload(values, mode));
	});

	return (
		<FormCard
			isPending={isPending}
			serverError={serverError}
			submitLabel={mode === "create" ? "Створити" : "Зберегти зміни"}
			cancel={
				<Link className={buttonSecondary} to="/tasks">
					Скасувати
				</Link>
			}
			onSubmit={submit}
		>
			<TextField
				required
				wide
				error={errors.title?.message}
				label="Назва"
				registration={register("title")}
			/>
			<SelectField
				required
				emptyLabel="Оберіть замовника"
				error={errors.customerProfileLogin?.message}
				label="Замовник"
				registration={register("customerProfileLogin")}
				options={toOptions(
					profiles.data,
					(profile) => profile.login,
					(profile) => `${profile.name} (${profile.login})`
				)}
			/>
			<TextField
				required
				error={errors.budget?.message}
				label="Бюджет, грн"
				placeholder="0.00"
				registration={register("budget")}
			/>
			<TextField
				required
				error={errors.deadline?.message}
				label="Дедлайн"
				registration={register("deadline")}
				type="date"
			/>
			<SelectField
				error={errors.status?.message}
				label="Статус"
				options={enumOptions(TASK_STATUSES)}
				registration={register("status")}
			/>
			{/* the completion date only matters for a completed task */}
			{status === "COMPLETED" && (
				<TextField
					error={errors.completedAt?.message}
					label="Завершено"
					registration={register("completedAt")}
					type="datetime-local"
				/>
			)}
			<TextAreaField
				required
				error={errors.description?.message}
				label="Опис"
				registration={register("description")}
			/>
			<CheckboxGroupField
				error={errors.skills?.message}
				label="Потрібні навички"
				options={toOptions(skills.data, (skill) => skill.name)}
				registration={register("skills")}
			/>
		</FormCard>
	);
};
