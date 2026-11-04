import type { FunctionComponent } from "@/common/types";

type SpinnerProps = { label?: string };

// Loading indicator for the time a TanStack Query request is in flight
export const Spinner = ({
	label = "Завантаження…",
}: SpinnerProps): FunctionComponent => (
	<div
		className="flex items-center justify-center gap-3 py-16 text-slate-500"
		role="status"
	>
		<span className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
		<span className="text-sm">{label}</span>
	</div>
);

// Small spinner inside a button while its request is running
export const ButtonSpinner = (): FunctionComponent => (
	<span
		aria-hidden="true"
		className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
	/>
);
