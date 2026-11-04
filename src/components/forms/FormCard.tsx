import {
	type FormEventHandler,
	type KeyboardEvent,
	type ReactNode,
	useEffect,
	useRef,
} from "react";
import type { FunctionComponent } from "@/common/types";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { ButtonSpinner } from "@/components/ui/Spinner";
import { buttonPrimary } from "@/components/ui/styles";

type FormCardProps = {
	onSubmit: FormEventHandler<HTMLFormElement>;
	isPending: boolean;
	serverError: unknown;
	submitLabel: string;
	cancel: ReactNode;
	children: ReactNode;
};

// Enter submits from inputs by itself, Ctrl+Enter also works from a textarea
const submitOnCtrlEnter = (event: KeyboardEvent<HTMLFormElement>): void => {
	if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
		event.preventDefault();
		event.currentTarget.requestSubmit();
	}
};

// Frame of every create/edit form: fields, error from the API and the buttons
export const FormCard = ({
	onSubmit,
	isPending,
	serverError,
	submitLabel,
	cancel,
	children,
}: FormCardProps): FunctionComponent => {
	const formRef = useRef<HTMLFormElement>(null);

	// the cursor is in the first editable field right away
	useEffect(() => {
		formRef.current
			?.querySelector<HTMLElement>(
				"input:not([readonly]):not([type=checkbox]), select:not([disabled]), textarea:not([readonly])"
			)
			?.focus();
	}, []);

	return (
		<form
			ref={formRef}
			noValidate
			className="max-w-3xl space-y-5 rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
			onKeyDown={submitOnCtrlEnter}
			onSubmit={onSubmit}
		>
			{serverError !== null && serverError !== undefined && (
				<ErrorAlert error={serverError} title="Не вдалося зберегти" />
			)}
			<div className="grid gap-5 sm:grid-cols-2">{children}</div>
			<div className="flex items-center gap-3 border-t border-slate-100 pt-5">
				<button className={buttonPrimary} disabled={isPending} type="submit">
					{isPending && <ButtonSpinner />}
					{isPending ? "Збереження…" : submitLabel}
				</button>
				{cancel}
			</div>
		</form>
	);
};
