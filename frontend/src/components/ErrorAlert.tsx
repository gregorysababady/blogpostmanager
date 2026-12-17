import { getErrorMessages } from "../utils/error-messages";

type ErrorAlertProps = {
	error: unknown;
};

export default function ErrorAlert({ error }: ErrorAlertProps) {
	const messages = getErrorMessages(error);
	if (messages.length === 0) return null;

	return (
		<div
			role="alert"
			className="rounded-md bg-red-50 p-3 text-sm text-red-700"
		>
			{messages.length === 1 ? (
				<p>{messages[0]}</p>
			) : (
				<ul className="list-inside list-disc space-y-1">
					{messages.map((message) => (
						<li key={message}>{message}</li>
					))}
				</ul>
			)}
		</div>
	);
}
