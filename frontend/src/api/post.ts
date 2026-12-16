import type { CreatePostInput, Post, UpdatePostInput } from "../types";
import { apiFetch } from "./client";

export const postsApi = {
	list: () => apiFetch<Post[]>("/posts"),

	get: (id: string) => apiFetch<Post>(`/posts/${encodeURIComponent(id)}`),

	create: (input: CreatePostInput) =>
		apiFetch<Post>("/posts", { method: "POST", body: input }),

	update: (id: string, input: UpdatePostInput) =>
		apiFetch<Post>(`/posts/${encodeURIComponent(id)}`, {
			method: "PATCH",
			body: input,
		}),

	remove: (id: string) =>
		apiFetch<void>(`/posts/${encodeURIComponent(id)}`, {
			method: "DELETE",
		}),
};
