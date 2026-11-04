import { Link, useParams } from "@tanstack/react-router";
import type { FunctionComponent } from "@/common/types";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { ListPage } from "@/components/ui/ListPage";
import { PageHeader } from "@/components/ui/PageHeader";
import { Spinner } from "@/components/ui/Spinner";
import { buttonPrimary, linkAction } from "@/components/ui/styles";
import { formatDate } from "@/lib/forms";
import {
	useCreateReview,
	useDeleteReview,
	useReviews,
	useReview,
	useUpdateReview,
} from "./api";
import { ReviewForm } from "./ReviewForm";

export const ReviewListPage = (): FunctionComponent => {
	const query = useReviews();
	const deleteMutation = useDeleteReview();

	return (
		<ListPage
			query={query}
			rowKey={(row) => row.id}
			title="Відгуки"
			actions={(row) => (
				<>
					<Link
						className={linkAction}
						params={{ id: row.id }}
						to="/reviews/$id"
					>
						Редагувати
					</Link>
					<DeleteButton
						label={`відгук ${row.authorLogin} → ${row.recipientLogin}`}
						onDelete={() => deleteMutation.mutateAsync(row.id)}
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
				{ header: "Автор", cell: (row) => row.author?.name ?? row.authorLogin },
				{
					header: "Кому",
					cell: (row) => row.recipient?.name ?? row.recipientLogin,
				},
				{
					header: "Оцінка",
					cell: (row) => (
						<span className="whitespace-nowrap text-amber-500">
							{"★".repeat(row.rating)}
						</span>
					),
				},
				{
					header: "Відгук",
					cell: (row) => row.text ?? "-",
					className: "max-w-sm px-4 py-3 text-slate-600",
				},
				{ header: "Дата", cell: (row) => formatDate(row.createdAt) },
			]}
			createLink={
				<Link className={buttonPrimary} to="/reviews/new">
					Новий відгук
				</Link>
			}
		/>
	);
};

export const ReviewCreatePage = (): FunctionComponent => {
	const createMutation = useCreateReview();

	return (
		<section>
			<PageHeader title="Новий відгук" />
			<ReviewForm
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

export const ReviewEditPage = (): FunctionComponent => {
	const { id } = useParams({ from: "/reviews/$id" });
	const query = useReview(id);
	const updateMutation = useUpdateReview(id);

	if (query.isPending) return <Spinner />;
	if (query.isError)
		return (
			<ErrorAlert error={query.error} title="Не вдалося завантажити запис" />
		);
	const row = query.data;

	return (
		<section>
			<PageHeader title={`Відгук ${row.author?.name ?? row.authorLogin}`} />
			<ReviewForm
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
