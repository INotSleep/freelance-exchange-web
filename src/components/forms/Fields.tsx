import type { ReactNode } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import type { FunctionComponent } from "@/common/types";
import { inputBase, readOnlyInput } from "@/components/ui/styles";
import type { Option } from "@/lib/forms";

type FieldProps = {
	label: string;
	registration: UseFormRegisterReturn;
	error?: string;
	hint?: string;
	required?: boolean;
	readOnly?: boolean;
	placeholder?: string;
	// takes both columns of the form grid
	wide?: boolean;
};

const inputClass = (error?: string): string =>
	`${inputBase} ${error ? "border-red-400 focus:ring-red-200" : "border-slate-300 focus:ring-indigo-200"}`;

type FieldWrapperProps = {
	id: string;
	label: string;
	error?: string;
	hint?: string;
	required?: boolean;
	wide?: boolean;
	children: ReactNode;
};

const FieldWrapper = ({
	id,
	label,
	error,
	hint,
	required,
	wide,
	children,
}: FieldWrapperProps): FunctionComponent => (
	<div className={wide ? "sm:col-span-2" : undefined}>
		<label
			className="mb-1 block text-sm font-medium text-slate-700"
			htmlFor={id}
		>
			{label}
			{required && <span className="text-red-500"> *</span>}
		</label>
		{children}
		{error ? (
			<p className="mt-1 text-xs text-red-600">{error}</p>
		) : (
			hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>
		)}
	</div>
);

type TextFieldProps = FieldProps & {
	type?:
		| "text"
		| "email"
		| "password"
		| "date"
		| "datetime-local"
		| "url"
		| "number";
};

export const TextField = ({
	label,
	registration,
	error,
	hint,
	required,
	readOnly,
	placeholder,
	wide,
	type = "text",
}: TextFieldProps): FunctionComponent => (
	<FieldWrapper
		error={error}
		hint={hint}
		id={registration.name}
		label={label}
		required={required}
		wide={wide}
	>
		<input
			aria-invalid={Boolean(error)}
			className={`${inputClass(error)} ${readOnlyInput}`}
			id={registration.name}
			placeholder={placeholder}
			readOnly={readOnly}
			step={type === "number" ? "0.01" : undefined}
			type={type}
			{...registration}
		/>
	</FieldWrapper>
);

export const TextAreaField = ({
	label,
	registration,
	error,
	hint,
	required,
	readOnly,
	placeholder,
}: FieldProps): FunctionComponent => (
	<FieldWrapper
		wide
		error={error}
		hint={hint}
		id={registration.name}
		label={label}
		required={required}
	>
		<textarea
			aria-invalid={Boolean(error)}
			className={`${inputClass(error)} ${readOnlyInput}`}
			id={registration.name}
			placeholder={placeholder}
			readOnly={readOnly}
			rows={4}
			{...registration}
		/>
	</FieldWrapper>
);

type SelectFieldProps = Omit<FieldProps, "placeholder" | "readOnly"> & {
	options: Array<Option>;
	// text of the empty option; without it the select has no empty value
	emptyLabel?: string;
	disabled?: boolean;
};

export const SelectField = ({
	label,
	registration,
	error,
	hint,
	required,
	options,
	emptyLabel,
	disabled,
	wide,
}: SelectFieldProps): FunctionComponent => (
	<FieldWrapper
		error={error}
		hint={hint}
		id={registration.name}
		label={label}
		required={required}
		wide={wide}
	>
		<select
			aria-invalid={Boolean(error)}
			className={`${inputClass(error)} disabled:bg-slate-100 disabled:text-slate-500`}
			disabled={disabled}
			id={registration.name}
			{...registration}
		>
			{emptyLabel !== undefined && <option value="">{emptyLabel}</option>}
			{options.map((option) => (
				<option key={option.value} value={option.value}>
					{option.label}
				</option>
			))}
		</select>
	</FieldWrapper>
);

type CheckboxGroupFieldProps = Omit<
	FieldProps,
	"placeholder" | "readOnly" | "required"
> & { options: Array<Option> };

export const CheckboxGroupField = ({
	label,
	registration,
	error,
	hint,
	options,
}: CheckboxGroupFieldProps): FunctionComponent => (
	<fieldset className="sm:col-span-2">
		<legend className="mb-1 block text-sm font-medium text-slate-700">
			{label}
		</legend>
		<div className="flex flex-wrap gap-2">
			{options.map((option) => (
				<label
					key={option.value}
					className="flex cursor-pointer items-center gap-2 rounded-md border border-slate-200 px-2.5 py-1.5 text-sm text-slate-700 transition-colors hover:bg-slate-50 has-checked:border-indigo-300 has-checked:bg-indigo-50 has-focus-visible:outline-2 has-focus-visible:outline-indigo-500"
				>
					<input
						className="accent-indigo-600"
						type="checkbox"
						value={option.value}
						{...registration}
					/>
					{option.label}
				</label>
			))}
		</div>
		{error ? (
			<p className="mt-1 text-xs text-red-600">{error}</p>
		) : (
			hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>
		)}
	</fieldset>
);
