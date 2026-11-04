import { Link, useParams } from "@tanstack/react-router";
import type { FunctionComponent } from "@/common/types";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { ListPage } from "@/components/ui/ListPage";
import { PageHeader } from "@/components/ui/PageHeader";
import { Spinner } from "@/components/ui/Spinner";
import { buttonPrimary, linkAction } from "@/components/ui/styles";
import {
	useCreateSkill,
	useDeleteSkill,
	useSkills,
	useSkill,
	useUpdateSkill,
} from "./api";
import { SkillForm } from "./SkillForm";

export const SkillListPage = (): FunctionComponent => {
	const query = useSkills();
	const deleteMutation = useDeleteSkill();

	return (
		<ListPage
			query={query}
			rowKey={(row) => row.name}
			title="Навички"
			actions={(row) => (
				<>
					<Link
						className={linkAction}
						params={{ name: row.name }}
						to="/skills/$name"
					>
						Редагувати
					</Link>
					<DeleteButton
						label={`навичку ${row.name}`}
						onDelete={() => deleteMutation.mutateAsync(row.name)}
					/>
				</>
			)}
			columns={[
				{
					header: "Навичка",
					cell: (row) => (
						<span className="font-medium text-slate-900">{row.name}</span>
					),
				},
				{
					header: "Опис",
					cell: (row) => row.description ?? "-",
					className: "px-4 py-3 text-slate-600",
				},
			]}
			createLink={
				<Link className={buttonPrimary} to="/skills/new">
					Нова навичка
				</Link>
			}
		/>
	);
};

export const SkillCreatePage = (): FunctionComponent => {
	const createMutation = useCreateSkill();

	return (
		<section>
			<PageHeader title="Нова навичка" />
			<SkillForm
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

export const SkillEditPage = (): FunctionComponent => {
	const { name } = useParams({ from: "/skills/$name" });
	const query = useSkill(name);
	const updateMutation = useUpdateSkill(name);

	if (query.isPending) return <Spinner />;
	if (query.isError)
		return (
			<ErrorAlert error={query.error} title="Не вдалося завантажити запис" />
		);
	const row = query.data;

	return (
		<section>
			<PageHeader title={`Навичка ${row.name}`} />
			<SkillForm
				initial={row}
				isPending={updateMutation.isPending}
				mode="edit"
				serverError={updateMutation.error}
				onSubmit={(payload) => {
					updateMutation.mutate(payload);
				}}
			/>
			<div className="mt-6 grid max-w-3xl gap-4 sm:grid-cols-2">
				<div className="rounded-lg border border-slate-200 bg-white p-4 text-sm">
					<p className="mb-2 font-semibold">Профілі з цією навичкою</p>
					<p className="text-slate-600">
						{row.profiles?.map((profile) => profile.name).join(", ") || "-"}
					</p>
				</div>
				<div className="rounded-lg border border-slate-200 bg-white p-4 text-sm">
					<p className="mb-2 font-semibold">Задачі з цією навичкою</p>
					<p className="text-slate-600">
						{row.tasks?.map((task) => task.title).join(", ") || "-"}
					</p>
				</div>
			</div>
		</section>
	);
};
