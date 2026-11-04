// Error body of freelance-exchange-api (CustomError from the backend)
export type ApiErrorBody = {
	errorType?: string;
	errorMessage?: string;
	errors?: Array<string> | null;
	errorsValidation?: Array<Record<string, string>> | null;
};

export class ApiError extends Error {
	public readonly status: number | null;
	public readonly details: Array<string>;
	// field name -> message, from the backend validation middleware
	public readonly fieldErrors: Record<string, string>;

	public constructor(
		message: string,
		status: number | null,
		body?: ApiErrorBody
	) {
		super(message);
		this.name = "ApiError";
		this.status = status;
		this.details = body?.errors ?? [];
		this.fieldErrors = Object.assign(
			{},
			...(body?.errorsValidation ?? [])
		) as Record<string, string>;
	}
}

export const errorMessage = (error: unknown): string => {
	if (error instanceof ApiError) {
		// CustomError of the API often repeats the message in errors[]
		const details = error.details.filter((detail) => detail !== error.message);
		return [error.message, ...details].join(" ");
	}
	return error instanceof Error ? error.message : "Невідома помилка";
};
