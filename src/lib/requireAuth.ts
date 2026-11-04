import { type ParsedLocation, redirect } from "@tanstack/react-router";
import { useAuthStore } from "@/store/auth";

// beforeLoad of the root route: without a token the user logs in first
// and comes back to the same page
export const requireAuth = ({
	location,
}: {
	location: ParsedLocation;
}): void => {
	if (!useAuthStore.getState().token && !import.meta.env.VITE_API_AUTH_TOKEN) {
		// TanStack Router expects the redirect object itself to be thrown
		// eslint-disable-next-line @typescript-eslint/only-throw-error
		throw redirect({ to: "/login", search: { redirect: location.href } });
	}
};
