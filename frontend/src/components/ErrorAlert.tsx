import { Alert } from "@heroui/react";
import type { ReactNode } from "react";
import { getErrorMessages } from "../utils/error-messages";

type ErrorAlertProps = {
	error: unknown;
	title?: string;
	action?: ReactNode;
};

export default function ErrorAlert({
	error,
	title = "Something went wrong",
	action,
}: ErrorAlertProps) {
	const messages = getErrorMessages(error);
	if (messages.length === 0) return null;

	return (
		<Alert status="danger">
			<Alert.Indicator />
			<Alert.Content>
				<Alert.Title>{title}</Alert.Title>
				<Alert.Description>
					{messages.length === 1 ? (
						messages[0]
					) : (
						<ul className="list-inside list-disc space-y-1">
							{messages.map((message) => (
								<li key={message}>{message}</li>
							))}
						</ul>
					)}
				</Alert.Description>
			</Alert.Content>
			{action}
		</Alert>
	);
}
