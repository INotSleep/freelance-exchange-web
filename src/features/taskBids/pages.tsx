import { Link, useParams } from "@tanstack/react-router";
import type { FunctionComponent } from "@/common/types";
import { Badge } from "@/components/ui/Badge";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { ListPage } from "@/components/ui/ListPage";
import { PageHeader } from "@/components/ui/PageHeader";
import { Spinner } from "@/components/ui/Spinner";
import { buttonPrimary, linkAction } from "@/components/ui/styles";
import { formatDateTime, formatMoney } from "@/lib/forms";
import {
	useCreateTaskBid,
	useDeleteTaskBid,
	useTaskBid,
	useTaskBids,
	useUpdateTaskBid,
} from "./api";
import { TaskBidForm } from "./TaskBidForm";

export const TaskBidListPage = (): FunctionComponent => {
	const query = useTaskBids();
	const deleteMutation = useDeleteTaskBid();

	return (
		<ListPage
			query={query}
			rowKey={(row) => `${row.taskId}/${row.executorLogin}`}
			title="Ставки"
			actions={(row) => (
				<>
					<Link
						className={linkAction}
						params={{ taskId: row.taskId, executorLogin: row.executorLogin }}
						to="/task-bids/$taskId/$executorLogin"
					>
						Редагувати
					</Link>
					<DeleteButton
						label={`ставку ${row.executorLogin} на «${row.task?.title ?? row.taskId}»`}
						onDelete={() =>
							deleteMutation.mutateAsync({
								taskId: row.taskId,
								executorLogin: row.executorLogin,
							})
						}
					/>
				</>
			)}
			columns={[
				{
					header: "Задача",
					cell: (row) => (
						<span className="font-medium text-slate-900">
							{row.task?.title ?? row.taskId}
						</span>
					),
				},
				{
					header: "Виконавець",
					cell: (row) => row.executor?.name ?? row.executorLogin,
				},
				{
					header: "Сума",
					cell: (row) => formatMoney(row.amount),
					className: "px-4 py-3 text-right tabular-nums",
				},
				{ header: "Статус", cell: (row) => <Badge value={row.status} /> },
				{ header: "Подано", cell: (row) => formatDateTime(row.submittedAt) },
			]}
			createLink={
				<Link className={buttonPrimary} to="/task-bids/new">
					Нова ставка
				</Link>
			}
		/>
	);
};

export const TaskBidCreatePage = (): FunctionComponent => {
	const createMutation = useCreateTaskBid();

	return (
		<section>
			<PageHeader title="Нова ставка" />
			<TaskBidForm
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

export const TaskBidEditPage = (): FunctionComponent => {
	const key = useParams({ from: "/task-bids/$taskId/$executorLogin" });
	const query = useTaskBid(key);
	const updateMutation = useUpdateTaskBid(key);

	if (query.isPending) return <Spinner />;
	if (query.isError)
		return (
			<ErrorAlert error={query.error} title="Не вдалося завантажити запис" />
		);
	const row = query.data;

	return (
		<section>
			<PageHeader title={`Ставка ${row.executor?.name ?? row.executorLogin}`} />
			<TaskBidForm
				initial={row}
				isPending={updateMutation.isPending}
				mode="edit"
				serverError={updateMutation.error}
				onSubmit={(payload) => {
					updateMutation.mutate(payload);
				}}
			/>
		</section>
	);
};
