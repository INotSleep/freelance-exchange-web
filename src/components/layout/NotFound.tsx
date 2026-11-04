import { Link } from "@tanstack/react-router";
import type { FunctionComponent } from "@/common/types";
import { linkAction } from "@/components/ui/styles";

export const NotFound = (): FunctionComponent => (
	<div className="py-16 text-center">
		<p className="text-4xl font-semibold text-slate-300">404</p>
		<p className="mt-2 text-slate-600">Такої сторінки немає.</p>
		<Link className={`${linkAction} mt-4 inline-block`} to="/">
			На головну
		</Link>
	</div>
);
