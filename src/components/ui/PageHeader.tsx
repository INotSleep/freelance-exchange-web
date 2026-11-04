import type { ReactNode } from "react";
import type { FunctionComponent } from "@/common/types";

type PageHeaderProps = {
	title: string;
	actions?: ReactNode;
};

export const PageHeader = ({
	title,
	actions,
}: PageHeaderProps): FunctionComponent => (
	<div className="mb-6 flex flex-wrap items-center justify-between gap-4">
		<h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
		{actions && <div className="flex gap-2">{actions}</div>}
	</div>
);
