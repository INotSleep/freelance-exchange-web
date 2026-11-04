/// <reference types="node" />
import { type Page, expect, test } from "@playwright/test";

// test user from the seed of the API (src/orm/seeds/1590519635401-SeedUsers.ts)
const EMAIL = process.env["E2E_EMAIL"] ?? "admin@admin.com";
const PASSWORD = process.env["E2E_PASSWORD"] ?? "pass1";

const login = async (page: Page): Promise<void> => {
	await page.goto("/login");
	await page.getByLabel("Email").fill(EMAIL);
	await page.getByLabel("Пароль").fill(PASSWORD);
	await page.getByRole("button", { name: "Увійти" }).last().click();
	await expect(page.getByRole("button", { name: "Вийти" })).toBeVisible();
};

test("home page shows numbers from the API", async ({ page }) => {
	await login(page);
	await page.goto("/");
	await expect(page.getByRole("heading", { name: "Огляд" })).toBeVisible();
	await expect(page.getByText("Відкриті задачі")).toBeVisible();
	await expect(page.getByRole("link", { name: "Усі задачі →" })).toBeVisible();
});

test("task list shows a loading indicator and then the rows", async ({
	page,
}) => {
	await login(page);
	// slow the API down a bit, otherwise the spinner disappears before the check
	await page.route("**/v1/tasks", async (route) => {
		await new Promise((resolve) => setTimeout(resolve, 800));
		await route.continue();
	});
	await page.goto("/tasks");
	await expect(page.getByRole("status")).toContainText("Завантаження");
	await expect(
		page.getByRole("heading", { name: /Задачі · \d+/ })
	).toBeVisible();
	await expect(page.locator("tbody tr").first()).toBeVisible();
});

test("task form is validated by Zod before the request", async ({ page }) => {
	await login(page);
	const posts: Array<string> = [];
	page.on("request", (request) => {
		if (request.method() === "POST") posts.push(request.url());
	});

	await page.goto("/tasks/new");
	await page.getByLabel("Дедлайн").fill("2020-01-01");
	await page.getByRole("button", { name: "Створити" }).click();

	await expect(page.getByText("Обов'язкове поле").first()).toBeVisible();
	await expect(page.getByText("Оберіть значення").first()).toBeVisible();
	await page.getByLabel("Назва").fill("E2E task");
	await page.getByLabel("Бюджет, грн").fill("10.555");
	await page.getByRole("button", { name: "Створити" }).click();
	await expect(
		page.getByText("Додатне число, не більше 2 знаків після коми")
	).toBeVisible();
	expect(posts).toHaveLength(0);
});

test("create, edit and delete a skill", async ({ page }) => {
	const name = `e2e-skill-${Date.now()}`;
	await login(page);

	await page.goto("/skills/new");
	await page.getByLabel("Назва").fill(name);
	await page.getByLabel("Опис").fill("created by Playwright");
	await page.getByRole("button", { name: "Створити" }).click();
	await expect(page).toHaveURL(/\/skills$/);
	const row = page.getByRole("row").filter({ hasText: name });
	await expect(row).toContainText("created by Playwright");

	await row.getByRole("link", { name: "Редагувати" }).click();
	await expect(page.getByLabel("Назва")).toHaveValue(name);
	await page.getByLabel("Опис").fill("edited by Playwright");
	await page.getByRole("button", { name: "Зберегти зміни" }).click();
	await expect(row).toContainText("edited by Playwright");

	// the row disappears at once and comes back after undo
	await row.getByRole("button", { name: "Видалити" }).click();
	await expect(row).toHaveCount(0);
	await page.getByRole("button", { name: "Скасувати" }).click();
	await expect(row).toBeVisible();

	// without undo the DELETE request goes out after a few seconds
	const deleted = page.waitForResponse(
		(response) => response.request().method() === "DELETE"
	);
	await row.getByRole("button", { name: "Видалити" }).click();
	await expect(row).toHaveCount(0);
	expect((await deleted).ok()).toBe(true);
});

test("pages ask to log in and come back", async ({ page }) => {
	// the API answers only with a token, so even a list needs login
	await page.goto("/reviews");
	await expect(page).toHaveURL(/\/login\?redirect=%2Freviews$/);
	await expect(page.getByRole("link", { name: "Відгуки" })).toHaveCount(0);

	await page.goto("/tasks/new");
	await expect(page).toHaveURL(/\/login\?redirect=%2Ftasks%2Fnew$/);
	await page.getByLabel("Email").fill(EMAIL);
	await page.getByLabel("Пароль").fill(PASSWORD);
	await page.getByLabel("Пароль").press("Enter");
	await expect(page).toHaveURL(/\/tasks\/new$/);
	await expect(page.getByLabel("Назва")).toBeFocused();
});

test("Ctrl+K opens the quick jump", async ({ page }) => {
	await login(page);
	await page.goto("/");
	await expect(page.getByRole("heading", { name: "Огляд" })).toBeVisible();
	await page.keyboard.press("Control+k");
	await page.getByRole("textbox", { name: "Розділ або дія" }).fill("навич");
	await page.keyboard.press("Enter");
	await expect(page).toHaveURL(/\/skills$/);
	await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("errors of the API are shown in the form", async ({ page }) => {
	await login(page);
	await page.goto("/skills/new");
	// Docker is already in the seed, the API answers 409
	await page.getByLabel("Назва").fill("Docker");
	await page.getByRole("button", { name: "Створити" }).click();
	await expect(page.getByRole("alert")).toContainText("Не вдалося зберегти");
});

test("expired token sends the user to the login page", async ({ page }) => {
	await page.goto("/");
	await page.evaluate(() => {
		localStorage.setItem(
			"freelance-auth",
			JSON.stringify({
				state: { token: "Bearer expired", email: "admin@admin.com" },
				version: 0,
			})
		);
	});
	// the list request is rejected with 401, the app goes to login and back to /reviews after it
	await page.goto("/reviews");
	await expect(page).toHaveURL(/\/login\?redirect=%2Freviews$/);
	await expect(page.getByText("Сесія завершилась")).toBeVisible();
});
