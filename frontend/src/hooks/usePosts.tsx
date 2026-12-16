import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { postsApi } from "../api/post";
import type { CreatePostInput, UpdatePostInput } from "../types";

/** Cache keys, defined in one place to avoid typos. */
export const postKeys = {
	all: ["posts"] as const,
	detail: (id: string) => ["posts", id] as const,
};

export function usePosts() {
	return useQuery({
		queryKey: postKeys.all,
		queryFn: postsApi.list,
	});
}

export function usePost(id: string) {
	return useQuery({
		queryKey: postKeys.detail(id),
		queryFn: () => postsApi.get(id),
		enabled: Boolean(id),
	});
}

export function useCreatePost() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: CreatePostInput) => postsApi.create(input),
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: postKeys.all }),
	});
}

export function useUpdatePost(id: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: UpdatePostInput) => postsApi.update(id, input),
		onSuccess: (post) => {
			queryClient.setQueryData(postKeys.detail(id), post);
			return queryClient.invalidateQueries({ queryKey: postKeys.all });
		},
	});
}

export function useDeletePost() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => postsApi.remove(id),
		onSuccess: (_data, id) => {
			queryClient.removeQueries({ queryKey: postKeys.detail(id) });
			return queryClient.invalidateQueries({ queryKey: postKeys.all });
		},
	});
}
