import type { FunctionComponent } from "@/common/types";
import { useToastStore } from "@/store/toasts";

// Messages in the corner: saved, deleted (with undo), errors of background requests
export const Toaster = (): FunctionComponent => {
	const { toasts, dismiss } = useToastStore();

	return (
		<div
			aria-live="polite"
			className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2"
		>
			{toasts.map((toast) => (
				<div
					key={toast.id}
					className={`pointer-events-auto flex items-center gap-3 rounded-lg px-4 py-3 text-sm shadow-lg ${
						toast.kind === "error"
							? "bg-red-600 text-white"
							: "bg-slate-900 text-white"
					}`}
				>
					<span className="flex-1">{toast.text}</span>
					{toast.action && (
						<button
							className="rounded-sm font-semibold text-indigo-300 transition-colors hover:text-indigo-200 focus-visible:outline-2 focus-visible:outline-indigo-300"
							type="button"
							onClick={toast.action.onClick}
						>
							{toast.action.label}
						</button>
					)}
					<button
						aria-label="Закрити"
						className="rounded-sm px-1 text-lg leading-none text-white/60 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-white"
						type="button"
						onClick={() => {
							dismiss(toast.id);
						}}
					>
						×
					</button>
				</div>
			))}
		</div>
	);
};
