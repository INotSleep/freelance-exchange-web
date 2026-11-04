import type { ReactNode } from "react";
import type { FunctionComponent } from "@/common/types";
import { usePendingDeletes } from "@/store/pendingDeletes";
import { RowKeyContext } from "./rowKey";

export type Column<T> = {
	header: string;
	cell: (row: T) => ReactNode;
	className?: string;
};

type DataTableProps<T> = {
	// name of the list, keeps row keys of different lists apart
	scope: string;
	rows: Array<T>;
	columns: Array<Column<T>>;
	rowKey: (row: T) => string;
	actions?: (row: T) => ReactNode;
	empty?: string;
};

export const DataTable = <T,>({
	scope,
	rows,
	columns,
	rowKey,
	actions,
	empty = "Записів немає",
}: DataTableProps<T>): FunctionComponent => {
	const pendingKeys = usePendingDeletes((state) => state.keys);
	const visibleRows = rows.filter(
		(row) => !pendingKeys.includes(`${scope}:${rowKey(row)}`)
	);

	if (visibleRows.length === 0) {
		return (
			<p className="rounded-lg border border-dashed border-slate-300 py-12 text-center text-slate-500">
				{empty}
			</p>
		);
	}

	return (
		<div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
			<table className="min-w-full divide-y divide-slate-200 text-sm">
				<thead className="bg-slate-50">
					<tr>
						{columns.map((column) => (
							<th
								key={column.header}
								className="px-4 py-3 text-left text-xs font-semibold tracking-wide text-slate-600 uppercase"
								scope="col"
							>
								{column.header}
							</th>
						))}
						{actions && (
							<th className="px-4 py-3" scope="col">
								<span className="sr-only">Дії</span>
							</th>
						)}
					</tr>
				</thead>
				<tbody className="divide-y divide-slate-100">
					{visibleRows.map((row) => (
						<tr
							key={rowKey(row)}
							className="transition-colors hover:bg-slate-50"
						>
							{columns.map((column) => (
								<td
									key={column.header}
									className={column.className ?? "px-4 py-3 text-slate-700"}
								>
									{column.cell(row)}
								</td>
							))}
							{actions && (
								<td className="px-4 py-3 text-right whitespace-nowrap">
									<div className="flex items-center justify-end gap-3">
										<RowKeyContext.Provider value={`${scope}:${rowKey(row)}`}>
											{actions(row)}
										</RowKeyContext.Provider>
									</div>
								</td>
							)}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
};
