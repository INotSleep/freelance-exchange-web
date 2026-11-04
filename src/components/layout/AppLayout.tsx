import {
	Link,
	Outlet,
	useNavigate,
	useRouterState,
} from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { FunctionComponent } from "@/common/types";
import { Toaster } from "@/components/ui/Toaster";
import { buttonSecondary } from "@/components/ui/styles";
import { useAuthStore } from "@/store/auth";
import { CommandPalette } from "./CommandPalette";
import { NAVIGATION } from "./navigation";

const navLink =
	"block rounded-md px-3 py-1.5 text-sm text-slate-300 transition-colors hover:bg-slate-800 hover:text-white active:bg-slate-700 focus-visible:outline-2 focus-visible:outline-indigo-400";
const navLinkActive = "bg-slate-800 font-medium text-white";

export const AppLayout = (): FunctionComponent => {
	const { token, email, sessionExpired, logout } = useAuthStore();
	const href = useRouterState({ select: (state) => state.location.href });
	const onLoginPage = href.startsWith("/login");
	const navigate = useNavigate();
	const [paletteOpen, setPaletteOpen] = useState(false);

	// the API answered 401: the token is gone, log in and come back to this page
	useEffect(() => {
		if (sessionExpired && !onLoginPage) {
			void navigate({ to: "/login", search: { redirect: href } });
		}
	}, [sessionExpired, onLoginPage, href, navigate]);

	// Ctrl+K (Cmd+K on macOS) opens the quick jump from any page after login
	useEffect(() => {
		if (onLoginPage) return;
		const onKeyDown = (event: KeyboardEvent): void => {
			if (event.key.toLowerCase() === "k" && (event.ctrlKey || event.metaKey)) {
				event.preventDefault();
				setPaletteOpen((open) => !open);
			}
		};
		window.addEventListener("keydown", onKeyDown);
		return (): void => {
			window.removeEventListener("keydown", onKeyDown);
		};
	}, [onLoginPage]);

	// before login there is nothing to navigate to, so the page has no menu
	if (onLoginPage) {
		return (
			<div className="flex min-h-screen flex-col items-center bg-slate-100 px-4 pt-[12vh] text-slate-900">
				<p className="mb-6 text-2xl font-semibold">Фріланс-біржа</p>
				<Outlet />
				<Toaster />
			</div>
		);
	}

	return (
		<div className="flex min-h-screen bg-slate-100 text-slate-900">
			<div className="hidden w-60 shrink-0 bg-slate-900 md:block">
				<aside className="sticky top-0 h-screen overflow-y-auto px-3 py-5">
					<Link
						className="mb-6 block rounded-md px-3 text-lg font-semibold text-white focus-visible:outline-2 focus-visible:outline-indigo-400"
						to="/"
					>
						Фріланс-біржа
					</Link>
					<nav className="space-y-5">
						{NAVIGATION.map((section) => (
							<div key={section.title}>
								<p className="mb-1 px-3 text-xs font-semibold tracking-wider text-slate-500 uppercase">
									{section.title}
								</p>
								{section.links.map((link) => (
									<Link
										key={link.to}
										activeProps={{ className: navLinkActive }}
										className={navLink}
										to={link.to}
									>
										{link.label}
									</Link>
								))}
							</div>
						))}
					</nav>
				</aside>
			</div>
			<div className="flex min-w-0 flex-1 flex-col">
				<header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
					<Link className="font-semibold whitespace-nowrap md:hidden" to="/">
						Фріланс-біржа
					</Link>
					<button
						className="flex w-full max-w-xs items-center justify-between gap-3 rounded-md border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm text-slate-500 transition-colors hover:border-slate-400 hover:bg-white active:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
						type="button"
						onClick={() => {
							setPaletteOpen(true);
						}}
					>
						<span>Перейти…</span>
						<kbd className="hidden rounded border border-slate-300 bg-white px-1.5 font-sans text-xs text-slate-500 sm:inline">
							Ctrl K
						</kbd>
					</button>
					{token && (
						<div className="flex items-center gap-3 text-sm">
							<span className="hidden text-slate-600 sm:inline">{email}</span>
							<button
								className={buttonSecondary}
								type="button"
								onClick={() => {
									logout();
									void navigate({ to: "/login" });
								}}
							>
								Вийти
							</button>
						</div>
					)}
				</header>
				<main className="flex-1 px-4 py-6 sm:px-6">
					<Outlet />
				</main>
			</div>
			{paletteOpen && (
				<CommandPalette
					onClose={() => {
						setPaletteOpen(false);
					}}
				/>
			)}
			<Toaster />
		</div>
	);
};
