import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "@tanstack/react-router";
import { useForm, useWatch } from "react-hook-form";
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
import { BID_STATUSES, enumLabel, enumOptions } from "@/features/shared/enums";
import { useTasks } from "@/features/tasks/api";
import {
	type TaskBidFormOutput,
	type TaskBidFormValues,
	taskBidDefaults,
	taskBidFormSchema,
	taskBidPayload,
} from "./schema";
import type { TaskBid } from "./types";

type TaskBidFormProps = {
	mode: FormMode;
	initial?: TaskBid;
	isPending: boolean;
	serverError: unknown;
	onSubmit: (payload: Payload) => void;
};

export const TaskBidForm = ({
	mode,
	initial,
	isPending,
	serverError,
	onSubmit,
}: TaskBidFormProps): FunctionComponent => {
	const tasks = useTasks();
	const profiles = useProfiles();
	const {
		register,
		handleSubmit,
		setError,
		control,
		formState: { errors },
	} = useForm<TaskBidFormValues, unknown, TaskBidFormOutput>({
		resolver: zodResolver(taskBidFormSchema(mode, tasks.data ?? [])),
		defaultValues: taskBidDefaults(initial),
	});
	useServerErrors(serverError, setError);

	const taskId = useWatch({ control, name: "taskId" });
	const selectedTask = tasks.data?.find((task) => task.id === taskId);

	// selects are rendered only when their options are loaded, otherwise the default value is lost
	if (tasks.isPending || profiles.isPending) return <Spinner />;

	const submit = handleSubmit((values) => {
		onSubmit(taskBidPayload(values, mode));
	});

	return (
		<FormCard
			isPending={isPending}
			serverError={serverError}
			submitLabel={mode === "create" ? "Створити" : "Зберегти зміни"}
			cancel={
				<Link className={buttonSecondary} to="/task-bids">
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
						emptyLabel="Оберіть виконавця"
						error={errors.executorProfileLogin?.message}
						label="Виконавець"
						registration={register("executorProfileLogin")}
						hint={
							selectedTask
								? `Замовник задачі: ${selectedTask.customer?.name ?? selectedTask.customerLogin}`
								: undefined
						}
						options={toOptions(
							profiles.data,
							(profile) => profile.login,
							(profile) => `${profile.name} (${profile.login})`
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
						hint={initial?.executor?.name}
						label="Виконавець"
						registration={register("executorProfileLogin")}
					/>
				</>
			)}
			<TextField
				required
				error={errors.proposedAmount?.message}
				label="Сума, грн"
				placeholder="0.00"
				registration={register("proposedAmount")}
			/>
			<SelectField
				error={errors.status?.message}
				label="Статус"
				options={enumOptions(BID_STATUSES)}
				registration={register("status")}
			/>
			<TextField
				error={errors.decidedAt?.message}
				label="Рішення замовника"
				registration={register("decidedAt")}
				type="datetime-local"
			/>
			<TextAreaField
				required
				error={errors.proposalText?.message}
				label="Пропозиція"
				registration={register("proposalText")}
			/>
		</FormCard>
	);
};
