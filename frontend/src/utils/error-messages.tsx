import { ApiError } from "../api/client";

export function getErrorMessages(error: unknown): string[] {
	if (!error) return [];
	if (error instanceof ApiError) return error.messages;
	if (error instanceof Error) return [error.message];
	return ["Something went wrong. Please try again."];
}

export function isNotFound(error: unknown): boolean {
	return error instanceof ApiError && error.status === 404;
}
