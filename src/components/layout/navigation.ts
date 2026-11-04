// Sidebar sections: the 5 resources of the API grouped like in the course project;
// create is the label of the "new record" item in the quick jump (Ctrl+K)
export const NAVIGATION = [
	{
		title: "Біржа",
		links: [
			{ to: "/tasks", label: "Задачі", create: "Нова задача" },
			{ to: "/task-bids", label: "Ставки", create: "Нова ставка" },
			{ to: "/reviews", label: "Відгуки", create: "Новий відгук" },
		],
	},
	{
		title: "Профілі",
		links: [
			{ to: "/profiles", label: "Профілі", create: "Новий профіль" },
			{ to: "/skills", label: "Навички", create: "Нова навичка" },
		],
	},
] as const;
