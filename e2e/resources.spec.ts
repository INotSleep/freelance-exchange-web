/// <reference types="node" />
import { type Locator, type Page, expect, test } from "@playwright/test";

// Goes through the forms of all 5 resources against the real API:
// creates own records, edits them and deletes them in the reverse order.
const EMAIL = process.env["E2E_EMAIL"] ?? "admin@admin.com";
const PASSWORD = process.env["E2E_PASSWORD"] ?? "pass1";

const stamp = Date.now().toString(36);
const login = `e2e_${stamp}`;
const profileName = `E2E Profile ${stamp}`;
const taskTitle = `E2E task ${stamp}`;
const skill = `e2e-skill-${stamp}`;
// a profile from the seed, used as the executor of a bid and the recipient of a review
const OTHER_PROFILE = "anna_fullstack";

test.describe.configure({ mode: "serial" });

let page: Page;

test.beforeAll(async ({ browser }) => {
	page = await browser.newPage();
	await page.goto("/login");
	await page.getByLabel("Email").fill(EMAIL);
	await page.getByLabel("Пароль").fill(PASSWORD);
	await page.getByRole("button", { name: "Увійти" }).last().click();
	await expect(page.getByRole("button", { name: "Вийти" })).toBeVisible();
});

test.afterAll(async () => {
	await page.close();
});

const submit = async (label: "Створити" | "Зберегти зміни"): Promise<void> => {
	await page.getByRole("button", { name: label }).click();
};

const rowWith = (text: string): Locator =>
	page.getByRole("row").filter({ hasText: text });

const openEdit = async (text: string): Promise<void> => {
	await rowWith(text).getByRole("link", { name: "Редагувати" }).click();
	await expect(
		page.getByRole("button", { name: "Зберегти зміни" })
	).toBeVisible();
};

// the row is hidden at once, the DELETE request goes out after the undo time
const remove = async (path: string, text: string): Promise<void> => {
	await page.goto(path);
	await expect(rowWith(text).first()).toBeVisible();
	const deleted = page.waitForResponse(
		(response) => response.request().method() === "DELETE"
	);
	await rowWith(text).first().getByRole("button", { name: "Видалити" }).click();
	await expect(rowWith(text)).toHaveCount(0);
	expect((await deleted).ok()).toBe(true);
};

const futureDate = (days: number): string =>
	new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

test("skill", async () => {
	await page.goto("/skills/new");
	await page.getByLabel("Назва").fill(skill);
	await submit("Створити");
	await openEdit(skill);
	await page.getByLabel("Опис").fill("e2e description");
	await submit("Зберегти зміни");
	await expect(rowWith(skill)).toContainText("e2e description");
});

test("profile", async () => {
	await page.goto("/profiles/new");
	await page.getByLabel("Логін").fill("ab");
	await submit("Створити");
	await expect(
		page.getByText("Від 3 до 64 символів: латинські літери, цифри, _ . -")
	).toBeVisible();
	await page.getByLabel("Логін").fill(login);
	await page.getByLabel("Ім'я або назва компанії").fill(profileName);
	await page.getByLabel("Країна").fill("Україна");
	await page.getByRole("checkbox", { name: skill }).check();
	await submit("Створити");
	await openEdit(profileName);
	await expect(page.getByLabel("Логін")).toHaveJSProperty("readOnly", true);
	await page.getByLabel("Альтернативне ім'я").fill("E2E alt");
	await submit("Зберегти зміни");
	await expect(rowWith(profileName)).toContainText(skill);
});

test("task, bid and review", async () => {
	await page.goto("/tasks/new");
	await page.getByLabel("Назва").fill(taskTitle);
	await page.getByLabel("Замовник").selectOption(login);
	await page.getByLabel("Бюджет, грн").fill("1200");
	await page.getByLabel("Дедлайн").fill(futureDate(30));
	await page.getByLabel("Опис").fill("e2e task description");
	await submit("Створити");
	await openEdit(taskTitle);
	await page.getByLabel("Бюджет, грн").fill("1300");
	await submit("Зберегти зміни");
	await expect(rowWith(taskTitle)).toContainText("1 300,00");

	await page.goto("/task-bids/new");
	await page
		.getByLabel("Задача")
		.selectOption({ label: `${taskTitle} · Відкрита` });
	await page.getByLabel("Виконавець").selectOption(login);
	await page.getByLabel("Сума, грн").fill("1000");
	await page.getByLabel("Пропозиція").fill("e2e proposal");
	await submit("Створити");
	await expect(
		page.getByText("Замовник не може робити ставку на власну задачу")
	).toBeVisible();
	await page.getByLabel("Виконавець").selectOption(OTHER_PROFILE);
	await submit("Створити");
	await openEdit(taskTitle);
	await page.getByLabel("Статус").selectOption("ACCEPTED");
	await page.getByLabel("Рішення замовника").fill(`${futureDate(1)}T12:00`);
	await submit("Зберегти зміни");
	await expect(rowWith(taskTitle)).toContainText("Прийнята");

	await page.goto("/reviews/new");
	await page
		.getByLabel("Задача")
		.selectOption({ label: `${taskTitle} · Відкрита` });
	await page.getByLabel("Автор").selectOption(login);
	await page.getByLabel("Кому").selectOption(OTHER_PROFILE);
	await page.getByLabel("Оцінка").selectOption("5");
	await submit("Створити");
	await openEdit(taskTitle);
	await page.getByLabel("Оцінка").selectOption("4");
	await page.getByLabel("Текст відгуку").fill("e2e review");
	await submit("Зберегти зміни");
	await expect(rowWith(taskTitle)).toContainText("e2e review");
});

test("delete everything that was created", async () => {
	// 5 deletions, each waits for the undo time
	test.setTimeout(90_000);
	await remove("/reviews", taskTitle);
	await remove("/task-bids", taskTitle);
	await remove("/tasks", taskTitle);
	await remove("/profiles", profileName);
	await remove("/skills", skill);
});
