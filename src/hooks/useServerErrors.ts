import { useEffect } from "react";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ApiError } from "@/lib/apiError";

// Form fields are named like the fields of the request body,
// so errors of the backend validation (400) can be shown under the same inputs.
export const useServerErrors = <T extends FieldValues>(
	error: unknown,
	setError: UseFormSetError<T>
): void => {
	useEffect(() => {
		if (!(error instanceof ApiError)) return;
		for (const [field, message] of Object.entries(error.fieldErrors)) {
			setError(field as Path<T>, { type: "server", message });
		}
	}, [error, setError]);
};
