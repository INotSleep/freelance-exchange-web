import { z } from "zod";

export const loginSchema = z.object({
	email: z
		.string()
		.trim()
		.min(1, "Вкажіть email")
		.pipe(z.email("Некоректний email")),
	password: z.string().min(4, "Мінімум 4 символи"),
});

export type LoginValues = z.infer<typeof loginSchema>;
