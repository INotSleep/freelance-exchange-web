// Conversions between API data and form values

export const toInput = (value: string | number | null | undefined): string =>
	value === null || value === undefined ? "" : String(value);

export const toDateInput = (value: string | null | undefined): string => (value ? value.slice(0, 10) : "");

// ISO string from the API -> value for <input type="datetime-local"> in local time
export const toDateTimeInput = (value: string | null | undefined): string => {
	if (!value) return "";
	const date = new Date(value);
	const pad = (part: number): string => String(part).padStart(2, "0");
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export type FormMode = "create" | "edit";

// Form values -> request body.
// An empty field is left out on create; on edit a nullable column is cleared with null.
export const buildPayload = (
	values: Record<string, unknown>,
	mode: FormMode,
	nullable: ReadonlyArray<string>
): Record<string, unknown> => {
	const payload: Record<string, unknown> = {};
	for (const [key, value] of Object.entries(values)) {
		const isEmpty =
			value === "" || value === undefined || (typeof value === "number" && Number.isNaN(value));
		if (!isEmpty) {
			payload[key] = value;
		} else if (mode === "edit" && nullable.includes(key)) {
			payload[key] = null;
		}
	}
	return payload;
};

export const formatDate = (value: string | null | undefined): string =>
	value ? new Date(value).toLocaleDateString("uk-UA") : "—";

export const formatDateTime = (value: string | null | undefined): string =>
	value ? new Date(value).toLocaleString("uk-UA", { dateStyle: "short", timeStyle: "short" }) : "—";

export const formatMoney = (value: number | null | undefined): string =>
	value === null || value === undefined
		? "—"
		: value.toLocaleString("uk-UA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
