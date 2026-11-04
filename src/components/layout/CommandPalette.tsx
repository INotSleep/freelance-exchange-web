import { useNavigate } from "@tanstack/react-router";
import { type KeyboardEvent, useState } from "react";
import type { FunctionComponent } from "@/common/types";
import { NAVIGATION } from "./navigation";

type Item = { label: string; section: string; href: string };

const ITEMS: Array<Item> = [
	{ label: "Головна", section: "", href: "/" },
	...NAVIGATION.flatMap((section) =>
		section.links.map((link) => ({
			label: link.label,
			section: section.title,
			href: link.to,
		}))
	),
	...NAVIGATION.flatMap((section) =>
		section.links.map((link) => ({
			label: link.create,
			section: section.title,
			href: `${link.to}/new`,
		}))
	),
];

type CommandPaletteProps = { onClose: () => void };

// Quick jump (Ctrl+K): type a part of the name, arrows choose, Enter opens, Esc closes
export const CommandPalette = ({
	onClose,
}: CommandPaletteProps): FunctionComponent => {
	const [search, setSearch] = useState("");
	const [active, setActive] = useState(0);
	const navigate = useNavigate();

	const query = search.trim().toLowerCase();
	const items = ITEMS.filter((item) =>
		`${item.label} ${item.section}`.toLowerCase().includes(query)
	);

	const open = (item: Item | undefined): void => {
		if (!item) return;
		onClose();
		void navigate({ href: item.href });
	};

	const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
		if (event.key === "ArrowDown") {
			event.preventDefault();
			setActive((index) => Math.min(index + 1, items.length - 1));
		} else if (event.key === "ArrowUp") {
			event.preventDefault();
			setActive((index) => Math.max(index - 1, 0));
		} else if (event.key === "Enter") {
			event.preventDefault();
			open(items[active]);
		} else if (event.key === "Escape") {
			onClose();
		}
	};

	return (
		<div
			className="fixed inset-0 z-40 flex items-start justify-center bg-slate-900/40 px-4 pt-[15vh]"
			role="presentation"
			onMouseDown={onClose}
		>
			<div
				aria-label="Перехід"
				aria-modal="true"
				className="w-full max-w-lg overflow-hidden rounded-lg bg-white shadow-2xl"
				role="dialog"
				onMouseDown={(event) => {
					event.stopPropagation();
				}}
			>
				<input
					autoFocus
					aria-label="Розділ або дія"
					className="block w-full border-b border-slate-200 px-4 py-3 text-sm outline-none"
					placeholder="Розділ або дія"
					value={search}
					onKeyDown={onKeyDown}
					onChange={(event) => {
						setSearch(event.target.value);
						setActive(0);
					}}
				/>
				<ul className="max-h-80 overflow-y-auto py-2" role="listbox">
					{items.map((item, index) => (
						<li
							key={item.href}
							ref={(node) => {
								// keep the item chosen with the arrows in view
								if (index === active)
									node?.scrollIntoView({ block: "nearest" });
							}}
							aria-selected={index === active}
							role="option"
							className={`flex cursor-pointer items-center justify-between px-4 py-2 text-sm ${
								index === active
									? "bg-indigo-50 text-indigo-700"
									: "text-slate-700"
							}`}
							onClick={() => {
								open(item);
							}}
							onMouseMove={() => {
								setActive(index);
							}}
						>
							<span>{item.label}</span>
							<span className="text-xs text-slate-400">{item.section}</span>
						</li>
					))}
					{items.length === 0 && (
						<li className="px-4 py-2 text-sm text-slate-500">
							Нічого не знайдено
						</li>
					)}
				</ul>
			</div>
		</div>
	);
};
