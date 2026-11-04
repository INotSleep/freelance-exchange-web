# Лабораторна робота 8–9

Зробив веб-клієнт до свого REST API з лабораторних 5 і 6 ([freelance-exchange-api](https://github.com/INotSleep/freelance-exchange-api)). Основа — бойлерплейт [vite-react-boilerplate](https://github.com/RicardoValdovinos/vite-react-boilerplate), який я підготував у лабораторній 7. Предметна область та сама, що в курсовій з баз даних: "Фріланс-біржа".

Інтерфейс покриває всі 5 ресурсів API (профілі, навички, задачі, ставки й відгуки): для кожного є список, створення, редагування і видалення. Є сторінка входу з токеном у Zustand, головна сторінка зі статистикою і e2e-тести на Playwright, які проходять усі форми на справжньому API.

Використав інструменти бойлерплейта за призначенням:

| Інструмент          | Для чого                                                                                 |
| ------------------- | ---------------------------------------------------------------------------------------- |
| Axios               | один інстанс з `baseURL` з `.env` і двома інтерцепторами (`src/lib/axios.ts`)            |
| TanStack Query      | усі запити до API: хуки `useTasks`, `useCreateTask` і т. д. у `src/features/*/api.ts`    |
| TanStack Router     | файлові маршрути в `src/routes`, типізовані `Link` і `useParams`, розбиття коду          |
| React Hook Form     | усі форми, помилки під полями                                                            |
| Zod                 | схеми форм у `src/features/*/schema.ts`, правила такі самі, як у валідаторах бекенда     |
| Zustand             | JWT після входу (`src/store/auth.ts`), зберігається в `localStorage`                     |
| Tailwind CSS        | вся верстка                                                                              |
| Playwright          | e2e-тести (`e2e/`)                                                                       |

Працював з Node.js 24, pnpm 12, бекенд крутився локально на `http://localhost:4000/v1`, база PostgreSQL 18.3 на моєму сервері.

Запуск

Спочатку бекенд, як описано в його [README](https://github.com/INotSleep/freelance-exchange-api#лабораторна-робота-5), і `npm run dev`. Потім клієнт:

```bash
git clone https://github.com/INotSleep/freelance-exchange-web.git
cd freelance-exchange-web
pnpm install
pnpm dev
```

Відкривається `http://localhost:5173`. Файл `.env` закомічений, у ньому немає секретів, тільки адреса API:

```env
VITE_APP_ENVIRONMENT="development"
VITE_API_BASE_URL="http://localhost:4000/v1"
```

Токен для базового варіанта завдання можна покласти в `.env.local` (він у `.gitignore`), як показано в `.env.example`:

```env
VITE_API_AUTH_TOKEN="eyJhbGciOi..."
```

Але токен бекенда живе 15 хвилин, тому зручніше увійти через сторінку `/login` (тестовий користувач із сідів бекенда: `admin@admin.com` / `pass1`). Без токена API не віддає навіть списки, тому всі сторінки, крім `/login`, відкриваються тільки після входу.

Що зроблено

Ресурси і маршрути. Для кожного ресурсу три сторінки: список `/<ресурс>`, створення `/<ресурс>/new` і редагування `/<ресурс>/$<ключ>`. Видалення — кнопкою в списку, без вікна підтвердження: рядок зникає одразу, а сповіщення 5 секунд пропонує "Скасувати".

| Розділ  | Ресурси (шлях)                                           | Ключ у маршруті                          |
| ------- | -------------------------------------------------------- | ---------------------------------------- |
| Біржа   | задачі `/tasks`, ставки `/task-bids`, відгуки `/reviews` | `$id`, у ставок `$taskId/$executorLogin` |
| Профілі | профілі `/profiles`, навички `/skills`                   | `$login`, `$name`                        |

Що є на сторінках:

- список: індикатор завантаження, поки йде запит, повідомлення, якщо API не відповів, кількість записів у заголовку, кольорові статуси українською (у запитах значення ENUM лишаються англійськими);
- форми: поля, які посилаються на інші записи (замовник, виконавець, задача, автор відгуку, навички), — це списки з даними з API, а не ручне введення логіна чи UUID;
- форма показує помилки Zod до відправки, а якщо запит все одно відхилив сервер (400, 404, 409), — його повідомлення і помилки полів під тими самими полями, бо поля форми названі так само, як поля тіла запиту;
- у формі редагування ключові поля (логін, задача ставки, автор відгуку) лише для читання: API не дає їх змінювати;
- на сторінці задачі видно ставки на неї, на сторінці навички — профілі і задачі з нею;
- профіль створюється з логіном, який вводиться вручну: у бекенді він і є ключем профілю, тому форма перевіряє його тим самим правилом (3–64 символи: латинські літери, цифри, `_ . -`), а при редагуванні він лише для читання;
- усі ендпоінти API, і читання, і зміни, потребують JWT, тому всі сторінки, крім `/login`, відкриваються тільки після входу: `beforeLoad` кореневого маршруту відправляє на `/login?redirect=...`, а після входу повертає на ту саму сторінку; коли токен прострочений (401), стор очищається і так само відкривається вхід з повідомленням про завершену сесію; сторінка входу без меню, бо до входу переходити нікуди;
- після створення, збереження чи видалення з'являється сповіщення, помилка відкладеного видалення теж приходить сповіщенням;
- у формі курсор одразу в першому полі, Enter відправляє форму (з поля опису Ctrl+Enter), а кнопка під час запиту показує спінер;
- Ctrl+K відкриває швидкий перехід: розділи і дії "Нова задача", "Новий профіль" тощо, стрілки вибирають, Enter відкриває, Esc закриває.

В інтерфейсі тільки назви, значення, стани й помилки: без пояснювальних підзаголовків, адреси API в шапці та панелей Devtools із шаблону.

Структура

```text
src/
  lib/
    axios.ts          інстанс Axios та інтерцептори
    apiError.ts       клас ApiError: повідомлення, код, помилки полів від бекенда
    api.ts            getList / getOne / postOne / patchOne / deleteOne, розгортають { message, data }
    zodRules.ts       спільні правила Zod: тексти, логін, сума, дати, ENUM
    forms.ts          значення з API -> поля форми, поля форми -> тіло запиту
    requireAuth.ts    перевірка входу для beforeLoad кореневого маршруту
  store/
    auth.ts           Zustand: token, email, sessionExpired
    toasts.ts         сповіщення
    pendingDeletes.ts видалення з можливістю скасувати
  hooks/useServerErrors.ts   помилки валідації з API -> setError у React Hook Form
  components/
    layout/           AppLayout з меню, CommandPalette (Ctrl+K), NotFound
    ui/               ListPage, DataTable, Spinner, ErrorAlert, Badge, DeleteButton, Toaster
    forms/            TextField, TextAreaField, SelectField, CheckboxGroupField, FormCard
  features/
    tasks/            types.ts, api.ts, schema.ts, TaskForm.tsx, pages.tsx
    taskBids/ ...     і так для кожного з 5 ресурсів
    auth/             сторінка входу, useLogin, схема
    dashboard/        головна сторінка
  routes/             файли маршрутів TanStack Router
e2e/                  тести Playwright
```

Конфігурація Axios

Взяв приклад із завдання і доробив. Токен додається в request-інтерцепторі, а не один раз у `defaults`, тому після входу чи виходу новий запит одразу йде з актуальним токеном зі стору. Токен із `.env` залишився запасним варіантом. Response-інтерцептор логує помилку, як у прикладі, і перетворює її на `ApiError` з повідомленням бекенда, щоб компоненти не розбирали `error.response.data` самі.

```ts
const apiClient = axios.create({
	baseURL: import.meta.env.VITE_API_BASE_URL,
	headers: {
		"Content-Type": "application/json",
	},
});

// Request interceptor: the token from the login page (Zustand) wins over the one from .env
apiClient.interceptors.request.use((config) => {
	const envToken = import.meta.env.VITE_API_AUTH_TOKEN;
	const token =
		useAuthStore.getState().token ?? (envToken ? `Bearer ${envToken}` : null);
	if (token) {
		config.headers.Authorization = token;
	}
	return config;
});

// Response interceptor: every error becomes an ApiError with the backend message and field errors
apiClient.interceptors.response.use(
	(response) => response,
	(error: AxiosError<ApiErrorBody>) => {
		const status = error.response?.status ?? null;
		const body = error.response?.data;
		console.error("API Error:", body ?? error.message);

		// 401: the JWT expired (it lives 15 minutes) or is invalid
		if (status === 401 && useAuthStore.getState().token) {
			useAuthStore.getState().expireSession();
		}

		const message =
			body?.errorMessage ??
			(status ? `Помилка сервера (${status})` : "Сервер недоступний");
		return Promise.reject(new ApiError(message, status, body));
	}
);
```

API відповідає у форматі `{ message, data }`, тому функції запитів у `src/lib/api.ts` одразу повертають `data`:

```ts
export const getList = async <T>(url: string): Promise<Array<T>> => {
	const response = await apiClient.get<ApiResponse<Array<T>>>(url);
	return response.data.data;
};
```

Там само зареєстрував `ApiError` як тип помилки за замовчуванням для TanStack Query, тому `query.error` в усіх компонентах типізований, і тип `meta` мутацій:

```ts
declare module "@tanstack/react-query" {
	interface Register {
		defaultError: ApiError;
		mutationMeta: { successMessage?: string };
	}
}
```

`MutationCache` в `App.tsx` показує `meta.successMessage` у сповіщенні після успішної мутації, тож хукам не треба викликати сповіщення самим.

Хуки TanStack Query

Для кожного ресурсу файл `src/features/<ресурс>/api.ts` з п'ятьма хуками. Ключі запитів зібрані в об'єкт, а мутації після успіху інвалідовують увесь префікс ресурсу (і список, і окремий запис) та переходять на список. Хуки задач (`src/features/tasks/api.ts`):

```ts
const RESOURCE = "/tasks";

export const taskKeys = {
	all: ["tasks"] as const,
	detail: (key: string) => ["tasks", key] as const,
};

export const useTasks = (): UseQueryResult<Array<Task>, ApiError> =>
	useQuery({
		queryKey: taskKeys.all,
		queryFn: () => getList<Task>(RESOURCE),
	});

export const useTask = (key: string): UseQueryResult<Task, ApiError> =>
	useQuery({
		queryKey: taskKeys.detail(key),
		queryFn: () => getOne<Task>(`${RESOURCE}/${segment(key)}`),
	});

export const useCreateTask = (): UseMutationResult<Task, ApiError, Payload> => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	return useMutation({
		meta: { successMessage: "Створено" },
		mutationFn: (payload: Payload) => postOne<Task>(RESOURCE, payload),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: taskKeys.all });
			await navigate({ to: "/tasks" });
		},
	});
};

export const useUpdateTask = (key: string): UseMutationResult<Task, ApiError, Payload> => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	return useMutation({
		meta: { successMessage: "Зміни збережено" },
		mutationFn: (payload: Payload) => patchOne<Task>(`${RESOURCE}/${segment(key)}`, payload),
		onSuccess: async () => {
			// the prefix also covers the detail query of this record
			await queryClient.invalidateQueries({ queryKey: taskKeys.all });
			await navigate({ to: "/tasks" });
		},
	});
};

export const useDeleteTask = (): UseMutationResult<void, ApiError, string> => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (key: string) => deleteOne(`${RESOURCE}/${segment(key)}`),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: taskKeys.all });
		},
	});
};
```

Видалення сторінка викликає через `mutateAsync` з `DeleteButton`: кнопка ховає рядок, показує сповіщення з "Скасувати" і відправляє `DELETE` через 5 секунд. Рядок лишається прихованим, поки запит і повторне завантаження списку не завершаться, інакше він на мить з'являвся б знову.

У ставок складений ключ, як у бекенді (`/task-bids/:taskId/:executorProfileLogin`), тому їхні хуки приймають об'єкт `{ taskId, executorLogin }`. Мутації ставок інвалідовують ще й задачі, бо сторінка задачі показує її ставки.

Хуки інших ресурсів використовуються як довідники: форма задачі бере замовників з `useProfiles()`, а навички з `useSkills()`. TanStack Query кешує ці списки, тож при переході між сторінками вони не завантажуються наново.

Схеми Zod

Спільні правила лежать у `src/lib/zodRules.ts`, обмеження в них ті самі, що у валідаторах бекенда з лабораторної 6 і в колонках курсової: довжини рядків, формат логіна, `numeric(12, 2)` для сум, ENUM. Значення полів у формі — це рядки, а в числа і дати їх перетворює схема (`transform`), тому порожнє поле не стає `NaN`:

```ts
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

// <input type="datetime-local"> gives local time without a zone, the API gets an ISO string in UTC
export const optionalDateTime = z
	.string()
	.refine((value) => value === "" || DATE_TIME.test(value), "Вкажіть дату і час")
	.transform((value) => (value === "" ? "" : toIso(value)));
```

Схема задачі (`src/features/tasks/schema.ts`). Поля — ті самі, що приймає `validatorCreateTask`, плюс правила між полями в `superRefine`:

```ts
const taskFields = z.object({
	customerProfileLogin: rules.reference,
	title: rules.requiredText(256),
	budget: rules.amount,
	deadline: rules.date,
	status: rules.optionalEnum(TASK_STATUSES),
	completedAt: rules.optionalDateTime,
	description: rules.requiredText(4096),
	skills: rules.skills,
});

export const taskFormSchema = (mode: FormMode): typeof taskFields =>
	taskFields.superRefine((values, context) => {
		// old tasks of the seed have past deadlines, so the check is only for new ones
		if (mode === "create" && values.deadline < rules.today()) {
			context.addIssue({ code: "custom", path: ["deadline"], message: "Дедлайн не може бути в минулому" });
		}
		if (values.status === "COMPLETED" && values.completedAt === "") {
			context.addIssue({ code: "custom", path: ["completedAt"], message: "Для виконаної задачі вкажіть дату завершення" });
		}
		if (values.status !== "COMPLETED" && values.completedAt !== "") {
			context.addIssue({ code: "custom", path: ["completedAt"], message: "Дата завершення потрібна лише для статусу «Виконана»" });
		}
	});

export type TaskFormValues = z.input<typeof taskFields>;
export type TaskFormOutput = z.output<typeof taskFields>;
```

Схема підключається до React Hook Form через `zodResolver`, типи вхідних і вихідних значень беруться зі схеми:

```ts
const { register, handleSubmit, setError, formState: { errors } } =
	useForm<TaskFormValues, unknown, TaskFormOutput>({
		resolver: zodResolver(taskFormSchema(mode)),
		defaultValues: taskDefaults(initial),
	});
```

Деякі схеми отримують дані з інших запитів і перевіряють правила біржі ще до відправки:

- ставка: замовник не може зробити ставку на власну задачу, ставки приймаються тільки на відкриті задачі, а прийнята чи відхилена ставка потребує дати рішення (`taskBidFormSchema(mode, tasks)`);
- відгук: автор і отримувач різні, залишити відгук самому собі не можна.

Бекенд перевіряє те саме ще раз, форма лише не відправляє запит, який точно не пройде.

Тіло запиту збирає `buildPayload` з `src/lib/forms.ts`. API з лабораторної 6 відповідає 400 на порожні рядки і на невідомі поля, тому порожнє необов'язкове поле при створенні не відправляється, а при редагуванні стає `null`, якщо колонку можна очистити. У PATCH ідуть тільки поля, які дозволяє валідатор редагування:

```ts
export const taskBidPayload = (values: TaskBidFormOutput, mode: FormMode): Payload =>
	buildPayload(values, mode, {
		nullable: ["decidedAt"],
		editable: ["proposalText", "proposedAmount", "status", "decidedAt"],
	});
```

Вхід (опціональне завдання)

Сторінка `/login` — форма на React Hook Form і Zod. Мутація `useLogin` відправляє `POST /auth/login`, бекенд повертає рядок `Bearer eyJ...`, який зберігається в Zustand. Після входу користувач повертається на сторінку з параметра `redirect` (тільки на шляхи цього застосунку):

```ts
export const useLogin = (
	redirect?: string
): UseMutationResult<string, ApiError, LoginValues> => {
	const login = useAuthStore((state) => state.login);
	const navigate = useNavigate();

	return useMutation({
		mutationFn: (values: LoginValues) => postOne<string>("/auth/login", values),
		onSuccess: async (token, values) => {
			login(token, values.email);
			await navigate({ href: safeRedirect(redirect) });
		},
	});
};
```

Стор зроблений через `persist`, тому після оновлення сторінки вхід зберігається. Request-інтерцептор читає токен через `useAuthStore.getState()`, бо він працює поза React-компонентами. Якщо API відповів 401, інтерцептор викликає `expireSession()`, а `AppLayout` бачить прапорець і відкриває `/login?redirect=<поточна сторінка>` з повідомленням про завершену сесію.

Маршрути

Файли в `src/routes`, дерево `routeTree.gen.ts` генерує плагін TanStack Router. Для задач:

```text
tasks.index.tsx   /tasks       список
tasks.new.tsx     /tasks/new   створення
tasks.$id.tsx     /tasks/$id   редагування
```

Файли маршрутів тонкі: вони тільки зв'язують шлях зі сторінкою з `features`:

```ts
export const Route = createFileRoute("/tasks/$id")({
	component: TaskEditPage,
});
```

А сторінка бере параметр з типізованого `useParams({ from: "/tasks/$id" })`. Якщо помилитися в шляху чи параметрі в `Link`, TypeScript покаже помилку ще до запуску.

Вхід перевіряє кореневий маршрут `__root.tsx`, тому окремі сторінки про нього не знають. Без токена `requireAuth` кидає `redirect` на `/login?redirect=<сторінка>`:

```ts
export const Route = createRootRoute({
	// the API answers only with a token, so every page except /login needs it
	beforeLoad: ({ location }) => {
		if (location.pathname !== "/login") requireAuth({ location });
	},
	component: AppLayout,
	notFoundComponent: NotFound,
});
```

Скріншоти

Головна сторінка: кількість записів і відкриті задачі, усе з API.

![Головна](docs/report/02-home.png)

Список задач під час завантаження. Щоб індикатор встиг потрапити на скріншот, у Playwright затримав відповідь `GET /tasks` на 3 секунди, локально API відповідає за десятки мілісекунд.

![Індикатор завантаження](docs/report/03-tasks-loading.png)

Той самий список після завантаження.

![Список задач](docs/report/04-tasks-list.png)

Список профілів.

![Список профілів](docs/report/11-profiles-list.png)

Форма задачі з помилками Zod після натискання "Створити" з порожніми полями і від'ємним бюджетом. Запит до API не відправлявся.

![Помилки Zod](docs/report/05-task-form-zod.png)

Поля заповнені, але спрацювали правила між полями з `superRefine`: дедлайн у минулому і статус "Виконана" без дати завершення. Поле "Завершено" з'являється тільки для цього статусу, а дедлайн нової задачі за замовчуванням через два тижні.

![Правила superRefine](docs/report/06-task-form-refine.png)

Правило біржі у формі ставки: замовник задачі вибраний виконавцем.

![Ставка на власну задачу](docs/report/07-bid-own-task.png)

Помилка від сервера: навичка `Docker` вже є, API відповів 409, форма показала його повідомлення.

![Помилка API](docs/report/08-api-error.png)

Редагування задачі: поля заповнені даними з `GET /tasks/:id`, нижче ставки на цю задачу.

![Редагування задачі](docs/report/09-task-edit.png)

Видалення навички: рядок уже зник, лічильник зменшився, у сповіщенні кнопка "Скасувати". Запит `DELETE` ще не відправлений.

![Видалення зі скасуванням](docs/report/13-delete-undo.png)

Швидкий перехід по Ctrl+K з фільтром "нов".

![Ctrl+K](docs/report/14-quick-jump.png)

Вкладка Network у DevTools (Edge): вхід, перехід до задач, відкриття задачі і збереження без зміни полів, унизу сповіщення "Зміни збережено". Видно справжні XHR-запити з `api.ts` до `localhost:4000`: `tasks`, `profiles`, `skills`, `GET` і `PATCH` задачі, а перед запитами з токеном — preflight `OPTIONS` (204), бо API на іншому порту.

![Network](docs/report/12-devtools-network.png)

Сторінка входу з помилками Zod. Сюди відправило з `/tasks`, після входу відкриється саме ця сторінка.

![Вхід](docs/report/01-login-validation.png)

Перевірка

```bash
pnpm lint                 # ESLint бойлерплейта, 0 попереджень
pnpm build                # tsc + vite build
npx playwright test       # потрібен запущений бекенд
```

Lint і збірку на кожен push запускає GitHub Actions (`.github/workflows/ci.yml`). E2E-тести там не запускаються, бо їм потрібні бекенд і база, їх я проганяв локально.

Тестів 12, усі проходять. `e2e/freelance.spec.ts` перевіряє головну, індикатор завантаження, помилки Zod без відправки запиту, створення, зміну і видалення навички (зі скасуванням і без), вхід з поверненням на потрібну сторінку (і список, і форму без входу не видно), Ctrl+K, повідомлення про помилку з API і вихід на `/login` при простроченому токені. `e2e/resources.spec.ts` проходить через інтерфейс усі 5 ресурсів: створює свої записи (навичку, профіль, задачу, ставку і відгук), редагує кожен, перевіряє правила форм і в кінці видаляє все у зворотному порядку, тож база лишається такою, як була.

```text
Running 14 tests using 1 worker
  ok 1 [chromium] › e2e\freelance.spec.ts › home page shows numbers from the API
  ok 2 [chromium] › e2e\freelance.spec.ts › task list shows a loading indicator and then the rows
  ok 3 [chromium] › e2e\freelance.spec.ts › task form is validated by Zod before the request
  ok 4 [chromium] › e2e\freelance.spec.ts › create, edit and delete a skill
  ok 5 [chromium] › e2e\freelance.spec.ts › pages ask to log in and come back
  ok 6 [chromium] › e2e\freelance.spec.ts › Ctrl+K opens the quick jump
  ok 7 [chromium] › e2e\freelance.spec.ts › errors of the API are shown in the form
  ok 8 [chromium] › e2e\freelance.spec.ts › expired token sends the user to the login page
  ok 9 [chromium] › e2e\resources.spec.ts › skill
  ok 10 [chromium] › e2e\resources.spec.ts › profile
  ok 11 [chromium] › e2e\resources.spec.ts › task, bid and review
  ok 12 [chromium] › e2e\resources.spec.ts › delete everything that was created
  12 passed
```

Особливості реалізації і проблеми

1. Маршрути як у прикладі завдання не працювали як треба. Якщо є `products.tsx` і `products.new.tsx`, TanStack Router робить `products.tsx` батьківським макетом для `products.new.tsx`, і на `/products/new` знову показується список, поки в ньому немає `<Outlet />`. Тому список у мене в `tasks.index.tsx`, а `tasks.new.tsx` і `tasks.$id.tsx` — сусідні маршрути без спільного макета.
2. Токен із `.env` живе 15 хвилин (так налаштований бекенд), після цього всі зміни падають з 401. Через це зробив вхід через сторінку, а токен із `.env` лишив запасним.
3. Поле `<select>` губило значення при редагуванні: React Hook Form ставить значення за замовчуванням при першому рендері, а варіанти (профілі, навички, задачі) приходять з API пізніше. Тепер форма показує індикатор, поки довідники не завантажені, і рендерить поля вже з усіма варіантами.
4. Поля з числами. `valueAsNumber` дає `NaN` для порожнього поля, а бекенд відхиляє і порожні рядки, і невідомі поля. Тому в формі всі значення — рядки, Zod перетворює їх у числа і ISO-дати, а `buildPayload` вирішує, що відправити: нічого, значення чи `null`.
5. У курсовій 18 таблиць, але в API і клієнті лишив ядро біржі: профілі, навички, задачі, ставки й відгуки. Акаунти, фінансові запити, модерація, чати, освіта, портфоліо й верифікація повторювали той самий CRUD і тільки роздували меню, форми й тести.
6. `datetime-local` не має часового поясу. Схема перетворює значення в ISO-рядок UTC, а при редагуванні дата з API переводиться назад у місцевий час.
7. Помилки бекенда приходять як `errorsValidation: [{ field: message }]`. Поля форм названі так само, як поля запиту, тому хук `useServerErrors` просто передає їх у `setError`, і серверна помилка з'являється під потрібним полем.
8. Бекенд часто повторює повідомлення в `errors[]`, через це в повідомленні був той самий текст двічі. Тепер `errorMessage` пропускає повтори.
9. У Tailwind `read-only:` спрацьовував і на `<select>`, бо він теж підпадає під `:read-only`, і всі списки стали сірими. Ці класи тепер тільки в `<input>` і `<textarea>`.
10. ESLint бойлерплейта строгий: явні типи результатів функцій, `Array<T>`, сортування пропсів, заборона скорочень (`err`, `e`, `params`). Код написаний під ці правила, `pnpm lint` проходить без попереджень.
11. Після підключення всіх сторінок Vite попереджав, що бандл більший за 500 кБ. Увімкнув `autoCodeSplitting` у плагіні TanStack Router, і кожен маршрут став окремим чанком.
12. Для DevTools знадобився браузер з інтерфейсом: Chromium від Playwright у мене не запускався у звичайному режимі, тому скріншот Network знятий в Edge, який відкривав Playwright.
13. Видалення без вікна підтвердження. `window.confirm` заважає частіше, ніж рятує, тому зробив скасування: `DELETE` відкладений на 5 секунд, а рядок ховається одразу. Тести після цього чекають на відповідь `DELETE`, інакше браузер закривався раніше, ніж запит відправлявся, і в базі лишалися тестові записи.
14. Шрифт інтерфейсу погано показує довге тире, воно виходить вузьким. У текстах інтерфейсу його немає: порожні значення в таблицях позначені дефісом, а підказки переписані без тире.
15. У бекенді з лабораторних 5–6 GET-запити були відкриті, тож профілі, задачі й ставки бачив будь-хто. Для цієї роботи закрив їх тим самим `checkJwt`, що й зміни. Без заголовка API відповідає 400, а не 401, бо так зроблено в `checkJwt` бойлерплейта. Інтерцептор скидає сесію тільки на 401, але без токена клієнт до API і не звертається: його раніше зупиняє `beforeLoad`.
16. Тести ходять у базу на віддаленому сервері, і збереження разом із перезавантаженням списку інколи триває кілька секунд. Стандартних 5 секунд на `expect` не вистачало, тому в `playwright.config.ts` поставив 15.

Бекенд лишився окремим репозиторієм з лабораторних 5–6, цей репозиторій — клієнт до нього.

Лабораторна робота 7

Окремого звіту для неї не було, тому коротко тут. Склонував бойлерплейт, встановив залежності через pnpm, запустив `pnpm dev` і перевірив HMR: змінив текст на головній сторінці, браузер оновив його без перезавантаження і без втрати стану. У свіжій версії бойлерплейта файл `utils.ts` перейменований на `utilities.ts`, а чотири імпорти ще посилалися на старе ім'я, і проєкт не збирався. Виправив їх окремим комітом (`fix: update imports after utils file rename`). Для лабораторної 8–9 додав Axios, аліас імпорту `@/` (у `vite.config.ts` і `tsconfig.json`) і змінні оточення в `src/environment.d.ts`. Опцію `baseUrl` у `tsconfig.json` прибрав, бо TypeScript 6 вважає її застарілою, `paths` працюють і без неї.

Бойлерплейт поширюється за ліцензією MIT, файл `LICENSE` залишив без змін.
