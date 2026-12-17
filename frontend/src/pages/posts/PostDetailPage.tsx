import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import ErrorAlert from "../../components/ErrorAlert";
import Spinner from "../../components/Spinner";
import { useAuth } from "../../hooks/useAuth";
import { useDeletePost, usePost } from "../../hooks/usePosts";
import { isNotFound } from "../../utils/error-messages";
import { formatDate } from "../../utils/format-date";
import NotFoundPage from "../NotFoundPage";
import ConfirmDialog from "../../components/ConfirmDialog";

export default function PostDetailPage() {
	const { id = "" } = useParams();
	const navigate = useNavigate();
	const { user } = useAuth();
	const { data: post, isPending, error } = usePost(id);
	const deletePost = useDeletePost();
	const [confirmingDelete, setConfirmingDelete] = useState(false);

	if (isPending) return <Spinner />;
	if (isNotFound(error))
		return (
			<NotFoundPage message="This post doesn't exist or was deleted." />
		);
	if (error || !post) {
		return (
			<main className="mx-auto max-w-3xl px-4 py-8">
				<ErrorAlert error={error} />
			</main>
		);
	}

	const isAuthor = user?.id === post.authorId;
	const wasEdited = post.updatedAt !== post.createdAt;

	const handleDelete = () => {
		deletePost.mutate(post.id, {
			onSuccess: () => navigate("/", { replace: true }),
		});
	};

	return (
		<main className="mx-auto max-w-3xl px-4 py-8">
			<Link
				to="/"
				className="mb-6 inline-block text-sm text-blue-600 hover:underline"
			>
				← Back to all posts
			</Link>

			<article>
				<header className="mb-6">
					<h1 className="mb-2 text-3xl font-bold break-words">
						{post.title}
					</h1>
					<p className="text-sm text-gray-500">
						<time dateTime={post.createdAt}>
							{formatDate(post.createdAt)}
						</time>
						{wasEdited && (
							<>
								{" · edited "}
								<time dateTime={post.updatedAt}>
									{formatDate(post.updatedAt)}
								</time>
							</>
						)}
					</p>
				</header>

				<div className="whitespace-pre-wrap break-words leading-relaxed text-gray-800">
					{post.content}
				</div>
			</article>

			{isAuthor && (
				<div className="mt-10 border-t border-gray-200 pt-6">
					{deletePost.error && (
						<div className="mb-4">
							<ErrorAlert error={deletePost.error} />
						</div>
					)}

					{confirmingDelete ? (
						<ConfirmDialog
							open={confirmingDelete}
							title="Delete this post?"
							description="This cannot be undone."
							confirmLabel="Delete"
							tone="danger"
							isPending={deletePost.isPending}
							onConfirm={handleDelete}
							onCancel={() => setConfirmingDelete(false)}
						/>
					) : (
						<div className="flex gap-3">
							<Link
								to={`/posts/${post.id}/edit`}
								className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
							>
								Edit
							</Link>
							<button
								type="button"
								onClick={() => setConfirmingDelete(true)}
								className="rounded-md px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
							>
								Delete
							</button>
						</div>
					)}
				</div>
			)}
		</main>
	);
}
