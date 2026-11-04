import type { UseQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";
import type { FunctionComponent } from "@/common/types";
import { usePendingDeletes } from "@/store/pendingDeletes";
import { type Column, DataTable } from "./DataTable";
import { ErrorAlert } from "./ErrorAlert";
import { PageHeader } from "./PageHeader";
import { Spinner } from "./Spinner";

type ListPageProps<T> = {
	title: string;
	createLink?: ReactNode;
	query: UseQueryResult<Array<T>>;
	columns: Array<Column<T>>;
	rowKey: (row: T) => string;
	actions?: (row: T) => ReactNode;
};

// List screen: loading indicator, error message or the table with the data from useQuery
export const ListPage = <T,>({
	title,
	createLink,
	query,
	columns,
	rowKey,
	actions,
}: ListPageProps<T>): FunctionComponent => {
	const pendingKeys = usePendingDeletes((state) => state.keys);
	// rows waiting for the DELETE request are already hidden, so they are not counted
	const visible = query.data?.filter(
		(row) => !pendingKeys.includes(`${title}:${rowKey(row)}`)
	);
	const count = visible ? ` · ${visible.length}` : "";

	return (
		<section>
			<PageHeader actions={createLink} title={`${title}${count}`} />
			{query.isPending && <Spinner />}
			{query.isError && (
				<ErrorAlert error={query.error} title="Не вдалося завантажити дані" />
			)}
			{query.data && (
				<DataTable
					actions={actions}
					columns={columns}
					rowKey={rowKey}
					rows={query.data}
					scope={title}
				/>
			)}
		</section>
	);
};
