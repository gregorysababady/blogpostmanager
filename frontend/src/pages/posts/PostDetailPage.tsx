import {
	ArrowLeft,
	Calendar,
	Check,
	Clock,
	Copy,
	PencilToSquare,
	Person,
	TrashBin,
} from "@gravity-ui/icons";
import { Button, Card, Chip, Separator } from "@heroui/react";
import { useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router";
import ButtonLink from "../../components/ButtonLink";
import ConfirmDialog from "../../components/ConfirmDialog";
import ErrorAlert from "../../components/ErrorAlert";
import PageHeader from "../../components/PageHeader";
import Spinner from "../../components/Spinner";
import { useAuth } from "../../hooks/useAuth";
import { useDeletePost, usePost } from "../../hooks/usePosts";
import { isNotFound } from "../../utils/error-messages";
import { formatDate } from "../../utils/format-date";
import NotFoundPage from "../NotFoundPage";

function DetailRow({
	icon,
	label,
	children,
}: {
	icon: ReactNode;
	label: string;
	children: ReactNode;
}) {
	return (
		<div className="flex items-start justify-between gap-3 py-2.5 text-sm">
			<span className="flex items-center gap-2 text-muted">
				{icon}
				{label}
			</span>
			<span className="min-w-0 text-right">{children}</span>
		</div>
	);
}

export default function PostDetailPage() {
	const { id = "" } = useParams();
	const navigate = useNavigate();
	const { user } = useAuth();
	const { data: post, isPending, error } = usePost(id);
	const deletePost = useDeletePost();
	const [confirmingDelete, setConfirmingDelete] = useState(false);
	const [copied, setCopied] = useState(false);

	if (isPending) return <Spinner label="Loading post" />;
	if (isNotFound(error))
		return <NotFoundPage message="This post doesn't exist or was deleted." />;
	if (error || !post) return <ErrorAlert error={error} />;

	const isAuthor = user?.id === post.authorId;
	const wasEdited = post.updatedAt !== post.createdAt;
	const words = post.content.trim().split(/\s+/).filter(Boolean).length;

	const handleDelete = () => {
		deletePost.mutate(post.id, {
			onSuccess: () => navigate("/posts", { replace: true }),
		});
	};

	const copyId = async () => {
		await navigator.clipboard.writeText(post.id);
		setCopied(true);
		setTimeout(() => setCopied(false), 1500);
	};

	return (
		<>
			<PageHeader
				eyebrow={
					<Link
						to="/posts"
						className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground"
					>
						<ArrowLeft className="size-3.5" />
						All posts
					</Link>
				}
				title={post.title}
				description={
					<span className="flex flex-wrap items-center gap-2">
						<Chip size="sm" color="success" variant="soft">
							Published
						</Chip>
						{wasEdited && (
							<Chip size="sm" variant="soft">
								Edited
							</Chip>
						)}
						<span>
							{formatDate(post.createdAt)} · {Math.max(1, Math.round(words / 200))}{" "}
							min read
						</span>
					</span>
				}
				actions={
					isAuthor && (
						<>
							<ButtonLink to={`/posts/${post.id}/edit`} variant="secondary">
								<PencilToSquare className="size-4" />
								Edit
							</ButtonLink>
							<Button
								variant="danger-soft"
								onPress={() => setConfirmingDelete(true)}
							>
								<TrashBin className="size-4" />
								Delete
							</Button>
						</>
					)
				}
			/>

			{deletePost.error && (
				<div className="mb-4">
					<ErrorAlert error={deletePost.error} title="Could not delete the post" />
				</div>
			)}

			<div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
				<Card className="p-6 md:p-8">
					<article className="text-[15px] leading-7 break-words whitespace-pre-wrap text-foreground/90">
						{post.content}
					</article>
				</Card>

				<aside className="space-y-4">
					<Card className="gap-0 p-0">
						<Card.Header className="border-b border-border px-4 py-3">
							<Card.Title className="text-sm">Details</Card.Title>
						</Card.Header>
						<Card.Content className="gap-0 divide-y divide-border px-4 py-1">
							<DetailRow icon={<Person className="size-3.5" />} label="Author">
								{isAuthor ? (
									<Chip size="sm" color="accent" variant="soft">
										You
									</Chip>
								) : (
									"Another author"
								)}
							</DetailRow>
							<DetailRow icon={<Calendar className="size-3.5" />} label="Created">
								<time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
							</DetailRow>
							<DetailRow icon={<Clock className="size-3.5" />} label="Updated">
								<time dateTime={post.updatedAt}>{formatDate(post.updatedAt)}</time>
							</DetailRow>
							<DetailRow icon={<span className="text-xs">Aa</span>} label="Words">
								<span className="tabular-nums">{words}</span>
							</DetailRow>
						</Card.Content>
						<Separator />
						<div className="px-4 py-3">
							<p className="mb-1.5 text-xs text-muted">Post ID</p>
							<div className="flex items-center gap-2 rounded-md bg-default px-2.5 py-1.5">
								<code className="min-w-0 flex-1 truncate font-mono text-xs">
									{post.id}
								</code>
								<Button
									isIconOnly
									size="sm"
									variant="ghost"
									className="size-6 min-w-6"
									aria-label={copied ? "Copied" : "Copy post ID"}
									onPress={copyId}
								>
									{copied ? (
										<Check className="size-3.5 text-success" />
									) : (
										<Copy className="size-3.5" />
									)}
								</Button>
							</div>
						</div>
					</Card>
				</aside>
			</div>

			<ConfirmDialog
				open={confirmingDelete}
				title="Delete this post?"
				description={`"${post.title}" will be permanently deleted. This cannot be undone.`}
				confirmLabel="Delete post"
				tone="danger"
				isPending={deletePost.isPending}
				onConfirm={handleDelete}
				onCancel={() => setConfirmingDelete(false)}
			/>
		</>
	);
}
