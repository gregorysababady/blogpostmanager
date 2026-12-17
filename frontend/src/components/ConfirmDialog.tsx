import { useEffect, useId, useRef } from "react";

type ConfirmDialogProps = {
	open: boolean;
	title: string;
	description?: string;
	confirmLabel?: string;
	cancelLabel?: string;
	tone?: "default" | "danger";
	isPending?: boolean;
	onConfirm: () => void;
	onCancel: () => void;
};

export default function ConfirmDialog({
	open,
	title,
	description,
	confirmLabel = "Confirm",
	cancelLabel = "Cancel",
	tone = "default",
	isPending = false,
	onConfirm,
	onCancel,
}: ConfirmDialogProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const titleId = useId();
	const descriptionId = useId();

	// Keep the native dialog in sync with the `open` prop
	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		if (open && !dialog.open) {
			dialog.showModal();
		} else if (!open && dialog.open) {
			dialog.close();
		}
	}, [open]);

	const confirmClasses =
		tone === "danger"
			? "bg-red-600 hover:bg-red-700 focus-visible:ring-red-500"
			: "bg-blue-600 hover:bg-blue-700 focus-visible:ring-blue-500";

	return (
		<dialog
			ref={dialogRef}
			aria-labelledby={titleId}
			aria-describedby={description ? descriptionId : undefined}
			// Escape key: let React decide instead of closing the dialog directly
			onCancel={(event) => {
				event.preventDefault();
				if (!isPending) onCancel();
			}}
			// Click on the dark backdrop (outside the content box)
			onClick={(event) => {
				if (event.target === event.currentTarget && !isPending)
					onCancel();
			}}
			className="m-auto w-full max-w-sm rounded-lg bg-white p-0 shadow-xl backdrop:bg-black/40"
		>
			<div className="p-6">
				<h2
					id={titleId}
					className="text-lg font-semibold text-gray-900"
				>
					{title}
				</h2>
				{description && (
					<p
						id={descriptionId}
						className="mt-2 text-sm text-gray-600"
					>
						{description}
					</p>
				)}

				<div className="mt-6 flex justify-end gap-3">
					<button
						type="button"
						onClick={onCancel}
						disabled={isPending}
						className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 disabled:opacity-60"
					>
						{cancelLabel}
					</button>
					<button
						type="button"
						onClick={onConfirm}
						disabled={isPending}
						className={`rounded-md px-4 py-2 text-sm font-medium text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-60 ${confirmClasses}`}
					>
						{isPending ? "Please wait…" : confirmLabel}
					</button>
				</div>
			</div>
		</dialog>
	);
}
