import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import type { FunctionComponent } from "@/common/types";
import {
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
import { useTasks } from "@/features/tasks/api";
import { enumLabel } from "@/features/shared/enums";
import {
	type ReviewFormOutput,
	type ReviewFormValues,
	reviewDefaults,
	reviewFormSchema,
	reviewPayload,
} from "./schema";
import type { Review } from "./types";

type ReviewFormProps = {
	mode: FormMode;
	initial?: Review;
	isPending: boolean;
	serverError: unknown;
	onSubmit: (payload: Payload) => void;
};

export const ReviewForm = ({
	mode,
	initial,
	isPending,
	serverError,
	onSubmit,
}: ReviewFormProps): FunctionComponent => {
	const tasks = useTasks();
	const profiles = useProfiles();
	const {
		register,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm<ReviewFormValues, unknown, ReviewFormOutput>({
		resolver: zodResolver(reviewFormSchema()),
		defaultValues: reviewDefaults(initial),
	});
	useServerErrors(serverError, setError);

	const ratingOptions = [5, 4, 3, 2, 1].map((value) => ({
		value: String(value),
		label: `${"★".repeat(value)} ${value}`,
	}));

	// selects are rendered only when their options are loaded, otherwise the default value is lost
	if (tasks.isPending || profiles.isPending) return <Spinner />;

	const submit = handleSubmit((values) => {
		onSubmit(reviewPayload(values, mode));
	});

	return (
		<FormCard
			isPending={isPending}
			serverError={serverError}
			submitLabel={mode === "create" ? "Створити" : "Зберегти зміни"}
			cancel={
				<Link className={buttonSecondary} to="/reviews">
					Скасувати
				</Link>
			}
			onSubmit={submit}
		>
			{mode === "create" ? (
				<>
					<SelectField
						required
						wide
						emptyLabel="Оберіть задачу"
						error={errors.taskId?.message}
						label="Задача"
						registration={register("taskId")}
						options={toOptions(
							tasks.data,
							(task) => task.id,
							(task) => `${task.title} · ${enumLabel(task.status)}`
						)}
					/>
					<SelectField
						required
						emptyLabel="Оберіть автора"
						error={errors.authorProfileLogin?.message}
						label="Автор"
						registration={register("authorProfileLogin")}
						options={toOptions(
							profiles.data,
							(profile) => profile.login,
							(profile) => profile.name
						)}
					/>
					<SelectField
						required
						emptyLabel="Оберіть отримувача"
						error={errors.recipientProfileLogin?.message}
						label="Кому"
						registration={register("recipientProfileLogin")}
						options={toOptions(
							profiles.data,
							(profile) => profile.login,
							(profile) => profile.name
						)}
					/>
				</>
			) : (
				<>
					<TextField
						readOnly
						wide
						hint={initial?.task?.title}
						label="Задача"
						registration={register("taskId")}
					/>
					<TextField
						readOnly
						hint={initial?.author?.name}
						label="Автор"
						registration={register("authorProfileLogin")}
					/>
					<TextField
						readOnly
						hint={initial?.recipient?.name}
						label="Кому"
						registration={register("recipientProfileLogin")}
					/>
				</>
			)}
			<SelectField
				required
				emptyLabel="Оберіть оцінку"
				error={errors.rating?.message}
				label="Оцінка"
				options={ratingOptions}
				registration={register("rating")}
			/>
			<TextAreaField
				error={errors.reviewText?.message}
				label="Текст відгуку"
				registration={register("reviewText")}
			/>
		</FormCard>
	);
};
