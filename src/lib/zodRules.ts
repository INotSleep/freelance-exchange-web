import { z } from "zod";

// Building blocks for the form schemas. Limits repeat the backend validators (lab 6)
// and the column lengths of the course project, so the form catches errors before the request.

const REQUIRED = "Обов'язкове поле";

export const requiredText = (max: number): z.ZodString =>
	z.string().trim().min(1, REQUIRED).max(max, `Максимум ${max} символів`);

export const optionalText = (max: number): z.ZodString =>
	z.string().trim().max(max, `Максимум ${max} символів`);

const LOGIN_MESSAGE = "3–64 символи: латинські літери, цифри, _ . -";
export const login = z.string().regex(/^[\w.-]{3,64}$/, LOGIN_MESSAGE);
export const optionalLogin = z.union([z.literal(""), login]);

// value of a <select> that points to another record
export const reference = z.string().min(1, "Оберіть значення");

const twoDecimals = (value: number): boolean =>
	Math.round(value * 100) === value * 100;

export const amount = z
	.number({ error: "Вкажіть число" })
	.positive("Має бути більше 0")
	.max(9_999_999_999.99, "Занадто велике значення")
	.refine(twoDecimals, "Не більше 2 знаків після коми");

// empty number inputs give NaN, an optional amount treats it as "not set"
export const rating = z
	.number({ error: "Вкажіть оцінку" })
	.int("Ціле число")
	.min(1, "Від 1 до 5")
	.max(5, "Від 1 до 5");

export const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Вкажіть дату");

// value of <input type="datetime-local">: 2026-10-14T10:00
export const optionalDateTime = z.union([z.literal(""), dateTime]);

export const optionalEnum = <T extends readonly [string, ...Array<string>]>(
	values: T
): z.ZodUnion<[z.ZodLiteral<"">, z.ZodEnum<{ [K in T[number]]: K }>]> =>
	z.union([z.literal(""), z.enum(values)]);

// several checkboxes with one name: react-hook-form gives an array (or false when none is checked)
export const skills = z.preprocess(
	(value) => (Array.isArray(value) ? value : []),
	z.array(z.string())
);
