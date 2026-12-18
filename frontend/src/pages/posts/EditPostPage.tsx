import { Lock } from "@gravity-ui/icons";
import { EmptyState } from "@heroui/react";
import { useNavigate, useParams } from "react-router";
import ButtonLink from "../../components/ButtonLink";
import ErrorAlert from "../../components/ErrorAlert";
import PageHeader from "../../components/PageHeader";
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

	if (isPending) return <Spinner label="Loading post" />;
	if (isNotFound(error))
		return <NotFoundPage message="This post doesn't exist or was deleted." />;
	if (error || !post) return <ErrorAlert error={error} />;

	// The route is protected, but being logged in isn't enough: only the author can edit
	if (post.authorId !== user?.id) {
		return (
			<EmptyState className="mx-auto flex max-w-md flex-col items-center gap-3 py-20 text-center">
				<span className="flex size-12 items-center justify-center rounded-full bg-warning-soft text-warning">
					<Lock className="size-5" />
				</span>
				<h1 className="text-xl font-semibold text-foreground">
					You can't edit this post
				</h1>
				<p className="text-sm text-muted">Only its author can make changes.</p>
				<ButtonLink to={`/posts/${post.id}`} variant="secondary" size="sm">
					Back to the post
				</ButtonLink>
			</EmptyState>
		);
	}

	return (
		<div className="mx-auto max-w-3xl">
			<PageHeader title="Edit post" description={post.title} />
			<PostForm
				defaultValues={{ title: post.title, content: post.content }}
				submitLabel="Save changes"
				isSubmitting={updatePost.isPending}
				error={updatePost.error}
				onSubmit={(values) =>
					updatePost.mutate(values, {
						onSuccess: () => navigate(`/posts/${post.id}`, { replace: true }),
					})
				}
				onCancel={() => navigate(`/posts/${post.id}`)}
			/>
		</div>
	);
}
