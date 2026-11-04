import type { FunctionComponent } from "@/common/types";
import { usePendingDeletes } from "@/store/pendingDeletes";
import { useRowKey } from "./rowKey";
import { buttonDanger } from "./styles";

type DeleteButtonProps = {
	// what is deleted, in the accusative: "задачу «...»"
	label: string;
	onDelete: () => Promise<unknown>;
};

// No confirmation dialog: the row disappears at once and the toast offers undo
export const DeleteButton = ({
	label,
	onDelete,
}: DeleteButtonProps): FunctionComponent => {
	const rowKey = useRowKey();
	const schedule = usePendingDeletes((state) => state.schedule);

	return (
		<button
			className={buttonDanger}
			type="button"
			onClick={() => {
				schedule(rowKey, label, onDelete);
			}}
		>
			Видалити
		</button>
	);
};
