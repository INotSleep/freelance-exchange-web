import type { UseQueryResult } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { FunctionComponent } from "@/common/types";
import { Badge } from "@/components/ui/Badge";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { PageHeader } from "@/components/ui/PageHeader";
import { Spinner } from "@/components/ui/Spinner";
import { linkAction } from "@/components/ui/styles";
import { useProfiles } from "@/features/profiles/api";
import { useReviews } from "@/features/reviews/api";
import { useTaskBids } from "@/features/taskBids/api";
import { useTasks } from "@/features/tasks/api";
import { formatDate, formatMoney } from "@/lib/forms";

type StatCardProps = {
	label: string;
	query: UseQueryResult<Array<unknown>>;
	detail?: string;
};

const StatCard = ({
	label,
	query,
	detail,
}: StatCardProps): FunctionComponent => (
	<div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
		<p className="text-sm text-slate-500">{label}</p>
		<p className="mt-1 text-3xl font-semibold text-slate-900 tabular-nums">
			{query.isPending ? "…" : (query.data?.length ?? "-")}
		</p>
		{detail && <p className="mt-1 text-xs text-slate-500">{detail}</p>}
	</div>
);

export const HomePage = (): FunctionComponent => {
	const tasks = useTasks();
	const bids = useTaskBids();
	const profiles = useProfiles();
	const reviews = useReviews();

	const openTasks = (tasks.data ?? []).filter((task) => task.status === "OPEN");
	const pendingBids = (bids.data ?? []).filter(
		(bid) => bid.status === "PENDING"
	).length;
	const verifiedProfiles = (profiles.data ?? []).filter(
		(profile) => profile.status === "VERIFIED"
	).length;
	const ratings = (reviews.data ?? []).map((review) => review.rating);
	const averageRating = ratings.length
		? (ratings.reduce((sum, value) => sum + value, 0) / ratings.length).toFixed(
				1
			)
		: "-";

	return (
		<section>
			<PageHeader title="Огляд" />
			<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
				<StatCard
					detail={`відкритих: ${openTasks.length}`}
					label="Задачі"
					query={tasks}
				/>
				<StatCard
					detail={`очікують рішення: ${pendingBids}`}
					label="Ставки"
					query={bids}
				/>
				<StatCard
					detail={`верифікованих: ${verifiedProfiles}`}
					label="Профілі"
					query={profiles}
				/>
				<StatCard
					detail={`середня оцінка: ${averageRating}`}
					label="Відгуки"
					query={reviews}
				/>
			</div>

			<div className="mt-8 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
				<div className="mb-4 flex items-center justify-between">
					<h2 className="font-semibold">Відкриті задачі</h2>
					<Link className={linkAction} to="/tasks">
						Усі задачі →
					</Link>
				</div>
				{tasks.isPending && <Spinner />}
				{tasks.isError && (
					<ErrorAlert
						error={tasks.error}
						title="Не вдалося завантажити задачі"
					/>
				)}
				{tasks.data && (
					<ul className="divide-y divide-slate-100">
						{openTasks.slice(0, 6).map((task) => (
							<li
								key={task.id}
								className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
							>
								<div>
									<Link
										className="font-medium text-slate-900 hover:text-indigo-600"
										params={{ id: task.id }}
										to="/tasks/$id"
									>
										{task.title}
									</Link>
									<p className="text-xs text-slate-500">
										{task.customer?.name ?? task.customerLogin} · до{" "}
										{formatDate(task.deadline)}
									</p>
								</div>
								<div className="flex items-center gap-3">
									<span className="tabular-nums">
										{formatMoney(task.budget)} грн
									</span>
									<Badge value={task.status} />
								</div>
							</li>
						))}
						{openTasks.length === 0 && (
							<li className="py-3 text-sm text-slate-500">
								Відкритих задач немає
							</li>
						)}
					</ul>
				)}
			</div>
		</section>
	);
};
