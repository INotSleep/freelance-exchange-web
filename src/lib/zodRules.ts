import { z } from "zod";

// Building blocks for the form schemas. Limits repeat the backend validators (lab 6)
// and the column lengths of the course project, so the form catches errors before the request.
// All inputs are kept as strings in the form; numbers and dates are converted on submit.

const REQUIRED = "Обов'язкове поле";

export const requiredText = (max: number): z.ZodString =>
	z.string().trim().min(1, REQUIRED).max(max, `Максимум ${max} символів`);

export const optionalText = (max: number): z.ZodString =>
	z.string().trim().max(max, `Максимум ${max} символів`);

export const login = z
	.string()
	.trim()
	.min(1, REQUIRED)
	.regex(
		/^[\w.-]{3,64}$/,
		"Від 3 до 64 символів: латинські літери, цифри, _ . -"
	);

// value of a <select> that points to another record
export const reference = z.string().min(1, "Оберіть значення");

// numeric(12, 2) in the database
const MONEY = /^\d{1,10}(\.\d{1,2})?$/;
const MONEY_MESSAGE = "Додатне число, не більше 2 знаків після коми";

export const amount = z
	.string()
	.trim()
	.min(1, REQUIRED)
	.regex(MONEY, MONEY_MESSAGE)
	.transform(Number)
	.refine((value) => value > 0, "Має бути більше 0");

export const rating = z
	.string()
	.min(1, "Оберіть оцінку")
	.transform(Number)
	.refine(
		(value) => Number.isInteger(value) && value >= 1 && value <= 5,
		"Від 1 до 5"
	);

export const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Вкажіть дату");

// <input type="datetime-local"> gives local time without a zone, the API gets an ISO string in UTC
const DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;
const toIso = (value: string): string => new Date(value).toISOString();

export const optionalDateTime = z
	.string()
	.refine(
		(value) => value === "" || DATE_TIME.test(value),
		"Вкажіть дату і час"
	)
	.transform((value) => (value === "" ? "" : toIso(value)));

// enum fields are plain <select>s, so the value is checked against the list of the API enum
export const optionalEnum = (values: ReadonlyArray<string>): z.ZodString =>
	z
		.string()
		.refine(
			(value) => value === "" || values.includes(value),
			"Некоректне значення"
		);

// several checkboxes with one name: react-hook-form gives an array (or false when none is checked)
export const skills = z.preprocess(
	(value) => (Array.isArray(value) ? value : []),
	z.array(z.string()).max(20, "Не більше 20 навичок")
);

// "today" (or today + days) in local time as YYYY-MM-DD, to compare with <input type="date">
export const today = (days = 0): string => {
	const now = new Date();
	now.setDate(now.getDate() + days);
	now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
	return now.toISOString().slice(0, 10);
};
