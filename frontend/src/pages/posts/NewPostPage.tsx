import { useNavigate } from "react-router";
import PageHeader from "../../components/PageHeader";
import PostForm from "../../components/PostForm";
import { useCreatePost } from "../../hooks/usePosts";

export default function NewPostPage() {
	const navigate = useNavigate();
	const createPost = useCreatePost();

	return (
		<div className="mx-auto max-w-3xl">
			<PageHeader
				title="New post"
				description="Draft a new article and publish it to the blog."
			/>
			<PostForm
				submitLabel="Publish"
				isSubmitting={createPost.isPending}
				error={createPost.error}
				onSubmit={(values) =>
					createPost.mutate(values, {
						onSuccess: (post) => navigate(`/posts/${post.id}`, { replace: true }),
					})
				}
				onCancel={() => navigate(-1)}
			/>
		</div>
	);
}
