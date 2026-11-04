// Conversions between API data and form values

export const toInput = (value: string | number | null | undefined): string =>
	value === null || value === undefined ? "" : String(value);

export const toDateInput = (value: string | null | undefined): string =>
	value ? value.slice(0, 10) : "";

// ISO string from the API -> value for <input type="datetime-local"> in local time
export const toDateTimeInput = (value: string | null | undefined): string => {
	if (!value) return "";
	const date = new Date(value);
	const pad = (part: number): string => String(part).padStart(2, "0");
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export type FormMode = "create" | "edit";

export type Payload = Record<string, unknown>;

type PayloadOptions = {
	// columns that can be cleared: an empty field becomes null on edit
	nullable?: ReadonlyArray<string>;
	// fields that PATCH accepts (the backend answers 400 to unknown ones)
	editable?: ReadonlyArray<string>;
};

// Form values -> request body. An empty field is left out on create;
// on edit a nullable column is cleared with null and the rest of empty fields are left out.
export const buildPayload = (
	values: Record<string, unknown>,
	mode: FormMode,
	{ nullable = [], editable }: PayloadOptions = {}
): Payload => {
	const payload: Payload = {};
	for (const [key, value] of Object.entries(values)) {
		if (mode === "edit" && editable && !editable.includes(key)) continue;
		if (value !== "" && value !== undefined) {
			payload[key] = value;
		} else if (mode === "edit" && nullable.includes(key)) {
			payload[key] = null;
		}
	}
	return payload;
};

export type Option = { value: string; label: string };

// rows of a reference query -> options of a <select>
export const toOptions = <T>(
	rows: Array<T> | undefined,
	value: (row: T) => string,
	label: (row: T) => string = value
): Array<Option> =>
	(rows ?? []).map((row) => ({ value: value(row), label: label(row) }));

export const formatDate = (value: string | null | undefined): string =>
	value ? new Date(value).toLocaleDateString("uk-UA") : "-";

export const formatDateTime = (value: string | null | undefined): string =>
	value
		? new Date(value).toLocaleString("uk-UA", {
				dateStyle: "short",
				timeStyle: "short",
			})
		: "-";

export const formatMoney = (value: number | null | undefined): string =>
	value === null || value === undefined
		? "-"
		: value.toLocaleString("uk-UA", {
				minimumFractionDigits: 2,
				maximumFractionDigits: 2,
			});
