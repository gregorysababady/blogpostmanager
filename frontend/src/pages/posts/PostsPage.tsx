import { Plus } from "@gravity-ui/icons";
import { Button, Card, SearchField, Tabs } from "@heroui/react";
import { useState } from "react";
import ButtonLink from "../../components/ButtonLink";
import EmptyPosts from "../../components/EmptyPosts";
import ErrorAlert from "../../components/ErrorAlert";
import PageHeader from "../../components/PageHeader";
import PostsTable from "../../components/PostsTable";
import PostsTableSkeleton from "../../components/PostsTableSkeleton";
import { useAuth } from "../../hooks/useAuth";
import { usePosts } from "../../hooks/usePosts";

type Filter = "all" | "mine";

export default function PostsPage() {
	const { user } = useAuth();
	const { data: posts, isPending, isError, error, refetch } = usePosts();
	const [query, setQuery] = useState("");
	const [filter, setFilter] = useState<Filter>("all");

	const all = [...(posts ?? [])].sort(
		(a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
	);
	const mineCount = all.filter((post) => post.authorId === user?.id).length;
	const needle = query.trim().toLowerCase();
	const visible = all.filter(
		(post) =>
			(filter === "all" || post.authorId === user?.id) &&
			(!needle ||
				post.title.toLowerCase().includes(needle) ||
				post.content.toLowerCase().includes(needle)),
	);
	const isFiltered = Boolean(needle) || filter === "mine";

	return (
		<>
			<PageHeader
				title="Posts"
				description="Browse, search and manage every post on the blog."
				actions={
					<ButtonLink to="/posts/new">
						<Plus className="size-4" />
						New post
					</ButtonLink>
				}
			/>

			<Card className="gap-0 overflow-hidden p-0">
				<div className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
					<Tabs
						selectedKey={filter}
						onSelectionChange={(key) => setFilter(key as Filter)}
					>
						<Tabs.ListContainer>
							<Tabs.List aria-label="Filter posts">
								<Tabs.Tab id="all">
									All
									<span className="ms-1.5 text-xs text-muted tabular-nums">
										{all.length}
									</span>
									<Tabs.Indicator />
								</Tabs.Tab>
								<Tabs.Tab id="mine">
									Mine
									<span className="ms-1.5 text-xs text-muted tabular-nums">
										{mineCount}
									</span>
									<Tabs.Indicator />
								</Tabs.Tab>
							</Tabs.List>
						</Tabs.ListContainer>
					</Tabs>

					<SearchField
						aria-label="Search posts"
						value={query}
						onChange={setQuery}
						className="sm:w-72"
					>
						<SearchField.Group>
							<SearchField.SearchIcon />
							<SearchField.Input placeholder="Search by title or content" />
							<SearchField.ClearButton />
						</SearchField.Group>
					</SearchField>
				</div>

				{isPending && <PostsTableSkeleton rows={8} />}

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
						posts={visible}
						currentUserId={user?.id}
						emptyState={
							isFiltered ? (
								<EmptyPosts
									title="No matching posts"
									description="Try another search or switch filter."
									showAction={false}
								/>
							) : (
								<EmptyPosts />
							)
						}
					/>
				)}

				{posts && visible.length > 0 && (
					<div className="border-t border-border px-4 py-2.5 text-xs text-muted">
						Showing {visible.length} of {all.length} posts
					</div>
				)}
			</Card>
		</>
	);
}
