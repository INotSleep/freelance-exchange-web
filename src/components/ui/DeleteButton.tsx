import type { FunctionComponent } from "@/common/types";
import { buttonDanger } from "./styles";

type DeleteButtonProps = {
	label: string;
	isPending: boolean;
	onDelete: () => void;
};

export const DeleteButton = ({
	label,
	isPending,
	onDelete,
}: DeleteButtonProps): FunctionComponent => {
	const onClick = (): void => {
		if (window.confirm(`Видалити ${label}?`)) {
			onDelete();
		}
	};

	return (
		<button
			className={buttonDanger}
			disabled={isPending}
			type="button"
			onClick={onClick}
		>
			{isPending ? "Видалення…" : "Видалити"}
		</button>
	);
};
