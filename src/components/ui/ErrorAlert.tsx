import type { FunctionComponent } from "@/common/types";
import { ApiError, errorMessage } from "@/lib/apiError";

type ErrorAlertProps = { error: unknown; title?: string };

// Shows the backend error message and, for 400, the list of fields the API rejected
export const ErrorAlert = ({
	error,
	title = "Помилка",
}: ErrorAlertProps): FunctionComponent => {
	const fieldErrors =
		error instanceof ApiError ? Object.entries(error.fieldErrors) : [];

	return (
		<div
			className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800"
			role="alert"
		>
			<p className="font-semibold">{title}</p>
			<p className="mt-1">{errorMessage(error)}</p>
			{fieldErrors.length > 0 && (
				<ul className="mt-2 list-inside list-disc">
					{fieldErrors.map(([field, message]) => (
						<li key={field}>{message}</li>
					))}
				</ul>
			)}
		</div>
	);
};
