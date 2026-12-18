import {
	ArrowRight,
	Clock,
	FileText,
	Person,
	Plus,
} from "@gravity-ui/icons";
import { Button, Card } from "@heroui/react";
import ButtonLink from "../components/ButtonLink";
import EmptyPosts from "../components/EmptyPosts";
import ErrorAlert from "../components/ErrorAlert";
import PageHeader from "../components/PageHeader";
import PostsTable from "../components/PostsTable";
import PostsTableSkeleton from "../components/PostsTableSkeleton";
import StatCard from "../components/StatCard";
import { useAuth } from "../hooks/useAuth";
import { usePosts } from "../hooks/usePosts";
import { formatDate } from "../utils/format-date";

const RECENT_COUNT = 5;

export default function HomePage() {
	const { user } = useAuth();
	const { data: posts, isPending, isError, error, refetch } = usePosts();

	const sorted = [...(posts ?? [])].sort(
		(a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
	);
	const myPosts = sorted.filter((post) => post.authorId === user?.id);
	const lastUpdate = sorted[0]?.updatedAt;
	const greetingName = user?.email.split("@")[0];

	return (
		<>
			<PageHeader
				title={`Welcome back${greetingName ? `, ${greetingName}` : ""}`}
				description="Here's what's happening on your blog."
				actions={
					<ButtonLink to="/posts/new">
						<Plus className="size-4" />
						New post
					</ButtonLink>
				}
			/>

			<section
				aria-label="Statistics"
				className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
			>
				<StatCard
					label="Total posts"
					icon={FileText}
					value={isPending ? "—" : sorted.length}
					hint="Across all authors"
				/>
				<StatCard
					label="Your posts"
					icon={Person}
					value={isPending ? "—" : myPosts.length}
					hint={
						sorted.length
							? `${Math.round((myPosts.length / sorted.length) * 100)}% of the blog`
							: "Nothing published yet"
					}
				/>
				<StatCard
					label="Last activity"
					icon={Clock}
					value={lastUpdate ? formatDate(lastUpdate) : "—"}
					hint="Most recent create or edit"
				/>
			</section>

			<Card className="gap-0 overflow-hidden p-0">
				<Card.Header className="flex-row items-center justify-between border-b border-border px-5 py-4">
					<div>
						<Card.Title>Recent posts</Card.Title>
						<Card.Description>
							The {RECENT_COUNT} most recently updated posts
						</Card.Description>
					</div>
					<ButtonLink to="/posts" variant="ghost" size="sm">
						View all
						<ArrowRight className="size-4" />
					</ButtonLink>
				</Card.Header>

				{isPending && <PostsTableSkeleton rows={RECENT_COUNT} />}

				{isError && (
					<div className="p-5">
						<ErrorAlert
							error={error}
							title="Could not load the posts"
							action={
								<Button size="sm" variant="danger" onPress={() => refetch()}>
									Retry
								</Button>
							}
						/>
					</div>
				)}

				{posts && (
					<PostsTable
						posts={sorted.slice(0, RECENT_COUNT)}
						currentUserId={user?.id}
						emptyState={<EmptyPosts />}
					/>
				)}
			</Card>
		</>
	);
}
