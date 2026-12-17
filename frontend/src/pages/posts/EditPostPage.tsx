import { Link, useNavigate, useParams } from "react-router";
import ErrorAlert from "../../components/ErrorAlert";
import PostForm from "../../components/PostForm";
import Spinner from "../../components/Spinner";
import { useAuth } from "../../hooks/useAuth";
import { usePost, useUpdatePost } from "../../hooks/usePosts";
import { isNotFound } from "../../utils/error-messages";
import NotFoundPage from "../NotFoundPage";

export default function EditPostPage() {
	const { id = "" } = useParams();
	const navigate = useNavigate();
	const { user } = useAuth();
	const { data: post, isPending, error } = usePost(id);
	const updatePost = useUpdatePost(id);

	if (isPending) return <Spinner />;
	if (isNotFound(error))
		return (
			<NotFoundPage message="This post doesn't exist or was deleted." />
		);
	if (error || !post) {
		return (
			<main className="mx-auto max-w-2xl px-4 py-8">
				<ErrorAlert error={error} />
			</main>
		);
	}

	// The route is protected, but being logged in isn't enough: only the author can edit
	if (post.authorId !== user?.id) {
		return (
			<main className="mx-auto max-w-2xl px-4 py-16 text-center">
				<h1 className="mb-2 text-2xl font-bold">
					You can't edit this post
				</h1>
				<p className="mb-6 text-gray-600">
					Only its author can make changes.
				</p>
				<Link
					to={`/posts/${post.id}`}
					className="font-medium text-blue-600 hover:underline"
				>
					Back to the post
				</Link>
			</main>
		);
	}

	return (
		<main className="mx-auto max-w-2xl px-4 py-8">
			<h1 className="mb-6 text-2xl font-bold">Edit post</h1>
			<PostForm
				defaultValues={{ title: post.title, content: post.content }}
				submitLabel="Save changes"
				isSubmitting={updatePost.isPending}
				error={updatePost.error}
				onSubmit={(values) =>
					updatePost.mutate(values, {
						onSuccess: () =>
							navigate(`/posts/${post.id}`, { replace: true }),
					})
				}
				onCancel={() => navigate(`/posts/${post.id}`)}
			/>
		</main>
	);
}
