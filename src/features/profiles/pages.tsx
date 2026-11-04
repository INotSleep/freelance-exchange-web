import { Link, useParams } from "@tanstack/react-router";
import type { FunctionComponent } from "@/common/types";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { ListPage } from "@/components/ui/ListPage";
import { PageHeader } from "@/components/ui/PageHeader";
import { Spinner } from "@/components/ui/Spinner";
import { buttonPrimary, linkAction } from "@/components/ui/styles";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/forms";
import {
	useCreateProfile,
	useDeleteProfile,
	useProfiles,
	useProfile,
	useUpdateProfile,
} from "./api";
import { ProfileForm } from "./ProfileForm";

export const ProfileListPage = (): FunctionComponent => {
	const query = useProfiles();
	const deleteMutation = useDeleteProfile();

	return (
		<ListPage
			query={query}
			rowKey={(row) => row.login}
			title="Профілі"
			actions={(row) => (
				<>
					<Link
						className={linkAction}
						params={{ login: row.login }}
						to="/profiles/$login"
					>
						Редагувати
					</Link>
					<DeleteButton
						label={`профіль ${row.login}`}
						onDelete={() => deleteMutation.mutateAsync(row.login)}
					/>
				</>
			)}
			columns={[
				{
					header: "Профіль",
					cell: (row) => (
						<div>
							<p className="font-medium text-slate-900">{row.name}</p>
							<p className="text-xs text-slate-500">{row.login}</p>
						</div>
					),
				},
				{ header: "Тип", cell: (row) => <Badge value={row.type} /> },
				{ header: "Країна", cell: (row) => row.country },
				{ header: "Статус", cell: (row) => <Badge value={row.status} /> },
				{
					header: "Навички",
					cell: (row) => (row.skills?.length ? row.skills.join(", ") : "-"),
					className: "max-w-xs px-4 py-3 text-slate-600",
				},
				{ header: "Створено", cell: (row) => formatDate(row.createdAt) },
			]}
			createLink={
				<Link className={buttonPrimary} to="/profiles/new">
					Новий профіль
				</Link>
			}
		/>
	);
};

export const ProfileCreatePage = (): FunctionComponent => {
	const createMutation = useCreateProfile();

	return (
		<section>
			<PageHeader title="Новий профіль" />
			<ProfileForm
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

export const ProfileEditPage = (): FunctionComponent => {
	const { login } = useParams({ from: "/profiles/$login" });
	const query = useProfile(login);
	const updateMutation = useUpdateProfile(login);

	if (query.isPending) return <Spinner />;
	if (query.isError)
		return (
			<ErrorAlert error={query.error} title="Не вдалося завантажити запис" />
		);
	const row = query.data;

	return (
		<section>
			<PageHeader title={`Профіль ${row.name}`} />
			<ProfileForm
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
