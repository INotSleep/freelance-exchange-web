import { zodResolver } from "@hookform/resolvers/zod";
import { useSearch } from "@tanstack/react-router";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import type { FunctionComponent } from "@/common/types";
import { TextField } from "@/components/forms/Fields";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { ButtonSpinner } from "@/components/ui/Spinner";
import { buttonPrimary } from "@/components/ui/styles";
import { useAuthStore } from "@/store/auth";
import { useLogin } from "./api";
import { type LoginValues, loginSchema } from "./schema";

export const LoginPage = (): FunctionComponent => {
	const sessionExpired = useAuthStore((state) => state.sessionExpired);
	const { redirect } = useSearch({ from: "/login" });
	const loginMutation = useLogin(redirect);
	const {
		register,
		handleSubmit,
		setFocus,
		formState: { errors },
	} = useForm<LoginValues>({
		resolver: zodResolver(loginSchema),
		defaultValues: { email: "", password: "" },
	});

	useEffect(() => {
		setFocus("email");
	}, [setFocus]);

	const onSubmit = handleSubmit((values) => {
		loginMutation.mutate(values);
	});

	return (
		<div className="w-full max-w-md">
			<form
				noValidate
				className="space-y-5 rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
				onSubmit={onSubmit}
			>
				<h1 className="text-xl font-semibold">Вхід</h1>
				{sessionExpired && (
					<p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
						Сесія завершилась. Увійдіть ще раз.
					</p>
				)}
				{loginMutation.isError && (
					<ErrorAlert error={loginMutation.error} title="Не вдалося увійти" />
				)}
				<div className="space-y-4">
					<TextField
						required
						error={errors.email?.message}
						label="Email"
						registration={register("email")}
						type="email"
					/>
					<TextField
						required
						error={errors.password?.message}
						label="Пароль"
						registration={register("password")}
						type="password"
					/>
				</div>
				<button
					className={`${buttonPrimary} w-full`}
					disabled={loginMutation.isPending}
					type="submit"
				>
					{loginMutation.isPending && <ButtonSpinner />}
					{loginMutation.isPending ? "Вхід…" : "Увійти"}
				</button>
			</form>
		</div>
	);
};
