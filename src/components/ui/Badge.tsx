import type { FunctionComponent } from "@/common/types";
import { enumLabel } from "@/features/shared/enums";

const COLORS: Record<string, string> = {
	ACCEPTED: "bg-green-100 text-green-800",
	COMPLETED: "bg-green-100 text-green-800",
	VERIFIED: "bg-green-100 text-green-800",
	OPEN: "bg-sky-100 text-sky-800",
	IN_PROGRESS: "bg-amber-100 text-amber-800",
	PENDING: "bg-amber-100 text-amber-800",
	REJECTED: "bg-red-100 text-red-800",
	CANCELLED: "bg-slate-200 text-slate-600",
	WITHDRAWN: "bg-slate-200 text-slate-600",
};

type BadgeProps = { value: string | null | undefined; label?: string };

// Colored label for enum values (statuses, types)
export const Badge = ({ value, label }: BadgeProps): FunctionComponent => {
	if (!value) return <span className="text-slate-400">-</span>;
	const color = COLORS[value] ?? "bg-slate-100 text-slate-700";
	return (
		<span
			className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ${color}`}
		>
			{label ?? enumLabel(value)}
		</span>
	);
};
