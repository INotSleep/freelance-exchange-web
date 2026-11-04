import { create } from "zustand";
import { errorMessage } from "@/lib/apiError";
import { showError, useToastStore } from "./toasts";

// a deleted row disappears at once, the DELETE request goes out only after this time
const UNDO_TIME = 5000;

type PendingDeleteState = {
	// "<list>:<row key>" of the rows that are hidden until the request is done
	keys: Array<string>;
	schedule: (key: string, label: string, run: () => Promise<unknown>) => void;
};

export const usePendingDeletes = create<PendingDeleteState>()((set) => {
	const release = (key: string): void => {
		set((state) => ({ keys: state.keys.filter((item) => item !== key) }));
	};

	return {
		keys: [],
		schedule: (key, label, run): void => {
			set((state) => ({ keys: [...state.keys, key] }));
			const timer = window.setTimeout(() => {
				run()
					.catch((error: unknown) => {
						showError(`Не вдалося видалити ${label}: ${errorMessage(error)}`);
					})
					.finally(() => {
						release(key);
					});
			}, UNDO_TIME);
			const toasts = useToastStore.getState();
			const toastId = toasts.show(
				{
					kind: "success",
					text: `Видалено ${label}`,
					action: {
						label: "Скасувати",
						onClick: (): void => {
							window.clearTimeout(timer);
							release(key);
							toasts.dismiss(toastId);
						},
					},
				},
				UNDO_TIME
			);
		},
	};
});
