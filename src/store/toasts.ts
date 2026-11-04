import { create } from "zustand";

export type Toast = {
	id: number;
	kind: "success" | "error";
	text: string;
	// button next to the text, for example undo of a deletion
	action?: { label: string; onClick: () => void };
};

type ToastState = {
	toasts: Array<Toast>;
	show: (toast: Omit<Toast, "id">, duration?: number) => number;
	dismiss: (id: number) => void;
};

let nextId = 1;

export const useToastStore = create<ToastState>()((set, get) => ({
	toasts: [],
	show: (toast, duration = 4000): number => {
		const id = nextId++;
		set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
		window.setTimeout(() => {
			get().dismiss(id);
		}, duration);
		return id;
	},
	dismiss: (id): void => {
		set((state) => ({ toasts: state.toasts.filter((item) => item.id !== id) }));
	},
}));

export const showSuccess = (text: string): void => {
	useToastStore.getState().show({ kind: "success", text });
};

export const showError = (text: string): void => {
	useToastStore.getState().show({ kind: "error", text }, 8000);
};
