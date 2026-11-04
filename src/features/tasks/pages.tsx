import { Link, useParams } from "@tanstack/react-router";
import type { FunctionComponent } from "@/common/types";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { ListPage } from "@/components/ui/ListPage";
import { PageHeader } from "@/components/ui/PageHeader";
import { Spinner } from "@/components/ui/Spinner";
import { buttonPrimary, linkAction } from "@/components/ui/styles";
import { Badge } from "@/components/ui/Badge";
import { formatDate, formatMoney } from "@/lib/forms";
import {
	useCreateTask,
	useDeleteTask,
	useTasks,
	useTask,
	useUpdateTask,
} from "./api";
import { TaskForm } from "./TaskForm";

export const TaskListPage = (): FunctionComponent => {
	const query = useTasks();
	const deleteMutation = useDeleteTask();

	return (
		<ListPage
			query={query}
			rowKey={(row) => row.id}
			title="Задачі"
			actions={(row) => (
				<>
					<Link className={linkAction} params={{ id: row.id }} to="/tasks/$id">
						Редагувати
					</Link>
					<DeleteButton
						label={`задачу «${row.title}»`}
						onDelete={() => deleteMutation.mutateAsync(row.id)}
					/>
				</>
			)}
			columns={[
				{
					header: "Задача",
					cell: (row) => (
						<div className="max-w-sm">
							<p className="font-medium text-slate-900">{row.title}</p>
							<p className="text-xs text-slate-500">{row.skills?.join(", ")}</p>
						</div>
					),
				},
				{
					header: "Замовник",
					cell: (row) => row.customer?.name ?? row.customerLogin,
				},
				{
					header: "Бюджет",
					cell: (row) => formatMoney(row.budget),
					className: "px-4 py-3 text-right tabular-nums",
				},
				{ header: "Дедлайн", cell: (row) => formatDate(row.deadline) },
				{ header: "Статус", cell: (row) => <Badge value={row.status} /> },
			]}
			createLink={
				<Link className={buttonPrimary} to="/tasks/new">
					Нова задача
				</Link>
			}
		/>
	);
};

export const TaskCreatePage = (): FunctionComponent => {
	const createMutation = useCreateTask();

	return (
		<section>
			<PageHeader title="Нова задача" />
			<TaskForm
				isPending={createMutation.isPending}
				mode="create"
				serverError={createMutation.error}
				onSubmit={(payload) => {
					createMutation.mutate(payload);
				}}
			/>
		</section>
	);
};

export const TaskEditPage = (): FunctionComponent => {
	const { id } = useParams({ from: "/tasks/$id" });
	const query = useTask(id);
	const updateMutation = useUpdateTask(id);

	if (query.isPending) return <Spinner />;
	if (query.isError)
		return (
			<ErrorAlert error={query.error} title="Не вдалося завантажити запис" />
		);
	const row = query.data;

	return (
		<section>
			<PageHeader title={row.title} />
			<TaskForm
				initial={row}
				isPending={updateMutation.isPending}
				mode="edit"
				serverError={updateMutation.error}
				onSubmit={(payload) => {
					updateMutation.mutate(payload);
				}}
			/>
			<div className="mt-6 max-w-3xl rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
				<p className="mb-3 font-semibold">
					Ставки на задачу · {row.bids?.length ?? 0}
				</p>
				{row.bids?.length ? (
					<ul className="divide-y divide-slate-100 text-sm">
						{row.bids.map((bid) => (
							<li
								key={bid.executorLogin}
								className="flex items-center justify-between gap-4 py-2"
							>
								<span className="flex-1">
									{bid.executor?.name ?? bid.executorLogin}
								</span>
								<span className="tabular-nums">
									{formatMoney(bid.amount)} грн
								</span>
								<Badge value={bid.status} />
							</li>
						))}
					</ul>
				) : (
					<p className="text-sm text-slate-500">Ставок ще немає</p>
				)}
			</div>
		</section>
	);
};
