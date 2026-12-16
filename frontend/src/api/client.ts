import type { ApiErrorBody } from "../types";
import { tokenStorage } from "./token";

const API_BASE_URL = "/api";

type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

type RequestOptions = {
	method?: HttpMethod;
	body?: unknown;
};

/** Error thrown for any failed request, with the messages sent by the API. */
export class ApiError extends Error {
	readonly status: number;
	readonly messages: string[];

	constructor(status: number, messages: string[]) {
		super(messages.join("\n"));
		this.name = "ApiError";
		this.status = status;
		this.messages = messages;
	}
}

// Called when a logged-in request gets a 401 (expired or invalid token).
// The auth context registers its logout function here.
let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
	onUnauthorized = handler;
}

export async function apiFetch<T>(
	path: string,
	{ method = "GET", body }: RequestOptions = {},
): Promise<T> {
	const headers: Record<string, string> = {};

	const token = tokenStorage.get();
	if (token) {
		headers.Authorization = `Bearer ${token}`;
	}
	if (body !== undefined) {
		headers["Content-Type"] = "application/json";
	}

	let response: Response;
	try {
		response = await fetch(`${API_BASE_URL}${path}`, {
			method,
			headers,
			body: body !== undefined ? JSON.stringify(body) : undefined,
		});
	} catch {
		// Network error: API down, no connection…
		throw new ApiError(0, [
			"Unable to reach the server. Please try again.",
		]);
	}

	if (!response.ok) {
		if (response.status === 401 && token) {
			onUnauthorized?.();
		}
		throw new ApiError(response.status, await readErrorMessages(response));
	}

	// 204 No Content (DELETE): no body to parse
	if (response.status === 204) {
		return undefined as T;
	}

	return (await response.json()) as T;
}

async function readErrorMessages(response: Response): Promise<string[]> {
	try {
		const body = (await response.json()) as ApiErrorBody;
		return Array.isArray(body.message) ? body.message : [body.message];
	} catch {
		return [response.statusText || "Something went wrong"];
	}
}
