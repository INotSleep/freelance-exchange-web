// Tailwind classes shared by buttons and links that look like buttons
const focusRing =
	"focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500";
export const buttonPrimary = `inline-flex items-center justify-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-500 active:bg-indigo-700 ${focusRing} disabled:cursor-not-allowed disabled:opacity-60`;
export const buttonSecondary = `inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 active:bg-slate-100 ${focusRing} disabled:cursor-not-allowed disabled:opacity-60`;
export const buttonDanger = `inline-flex items-center justify-center gap-2 rounded-md border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 active:bg-red-100 ${focusRing} disabled:cursor-not-allowed disabled:opacity-60`;
export const linkAction = `rounded-sm font-medium text-indigo-600 transition-colors hover:text-indigo-500 active:text-indigo-700 ${focusRing}`;
export const inputBase =
	"block w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition-colors hover:border-slate-400 focus:outline-none focus:ring-2";
// a select also matches :read-only, so these classes are only for <input> and <textarea>
export const readOnlyInput =
	"read-only:bg-slate-100 read-only:text-slate-500 read-only:hover:border-slate-300";
