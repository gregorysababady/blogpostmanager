import { AlertDialog, Button, Spinner } from "@heroui/react";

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
	return (
		<AlertDialog.Backdrop
			isOpen={open}
			isDismissable={!isPending}
			onOpenChange={(isOpen) => {
				if (!isOpen && !isPending) onCancel();
			}}
		>
			<AlertDialog.Container>
				<AlertDialog.Dialog className="sm:max-w-[420px]">
					<AlertDialog.Header>
						<AlertDialog.Icon
							status={tone === "danger" ? "danger" : "accent"}
						/>
						<AlertDialog.Heading>{title}</AlertDialog.Heading>
					</AlertDialog.Header>
					{description && (
						<AlertDialog.Body>
							<p>{description}</p>
						</AlertDialog.Body>
					)}
					<AlertDialog.Footer>
						<Button
							variant="tertiary"
							isDisabled={isPending}
							onPress={onCancel}
						>
							{cancelLabel}
						</Button>
						<Button
							variant={tone === "danger" ? "danger" : "primary"}
							isPending={isPending}
							onPress={onConfirm}
						>
							{({ isPending: pending }) => (
								<>
									{pending && <Spinner color="current" size="sm" />}
									{confirmLabel}
								</>
							)}
						</Button>
					</AlertDialog.Footer>
				</AlertDialog.Dialog>
			</AlertDialog.Container>
		</AlertDialog.Backdrop>
	);
}
