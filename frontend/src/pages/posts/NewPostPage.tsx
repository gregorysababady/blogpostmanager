import { useNavigate } from "react-router";
import PostForm from "../../components/PostForm";
import { useCreatePost } from "../../hooks/usePosts";

export default function NewPostPage() {
	const navigate = useNavigate();
	const createPost = useCreatePost();

	return (
		<main className="mx-auto max-w-2xl px-4 py-8">
			<h1 className="mb-6 text-2xl font-bold">New post</h1>
			<PostForm
				submitLabel="Publish"
				isSubmitting={createPost.isPending}
				error={createPost.error}
				onSubmit={(values) =>
					createPost.mutate(values, {
						onSuccess: (post) =>
							navigate(`/posts/${post.id}`, { replace: true }),
					})
				}
				onCancel={() => navigate(-1)}
			/>
		</main>
	);
}
