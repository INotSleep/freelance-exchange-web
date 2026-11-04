import { createRootRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/layout/AppLayout";
import { NotFound } from "@/components/layout/NotFound";
import { requireAuth } from "@/lib/requireAuth";

export const Route = createRootRoute({
	// the API answers only with a token, so every page except /login needs it
	beforeLoad: ({ location }) => {
		if (location.pathname !== "/login") requireAuth({ location });
	},
	component: AppLayout,
	notFoundComponent: NotFound,
});
