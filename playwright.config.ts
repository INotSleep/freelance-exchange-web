import { defineConfig, devices } from "@playwright/test";

// E2E tests of the client. They need the API (freelance-exchange-api) on http://localhost:4000,
// the dev server of the client is started by Playwright if it is not running yet.
export default defineConfig({
	// the database is on a remote server, a save with a list refetch can take a few seconds
	expect: { timeout: 15_000 },
	testDir: "./e2e",
	fullyParallel: false,
	forbidOnly: !!process.env["CI"],
	retries: 0,
	workers: 1,
	reporter: "list",
	use: {
		baseURL: "http://localhost:5173",
		trace: "retain-on-failure",
		locale: "uk-UA",
	},
	projects: [
		{
			name: "chromium",
			use: { ...devices["Desktop Chrome"] },
		},
	],
	webServer: {
		command: "pnpm dev",
		url: "http://localhost:5173",
		reuseExistingServer: true,
	},
});
