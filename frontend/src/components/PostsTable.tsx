import { Ellipsis, Eye, FileText, PencilToSquare } from "@gravity-ui/icons";
import { Button, Chip, Dropdown, Label, Table } from "@heroui/react";
import { Link } from "react-router";
import type { Post } from "../types";
import { formatDate } from "../utils/format-date";

type PostsTableProps = {
	posts: Post[];
	currentUserId?: string;
	emptyState?: React.ReactNode;
};

function excerpt(text: string, length = 90) {
	const flat = text.replace(/\s+/g, " ").trim();
	return flat.length > length ? `${flat.slice(0, length)}…` : flat;
}

export default function PostsTable({
	posts,
	currentUserId,
	emptyState,
}: PostsTableProps) {
	return (
		<Table variant="secondary" className="rounded-none">
			<Table.ScrollContainer>
				<Table.Content aria-label="Blog posts" className="min-w-[640px]">
					<Table.Header>
						<Table.Column isRowHeader>Title</Table.Column>
						<Table.Column>Author</Table.Column>
						<Table.Column>Last updated</Table.Column>
						<Table.Column className="w-14">
							<span className="sr-only">Actions</span>
						</Table.Column>
					</Table.Header>
					<Table.Body renderEmptyState={() => emptyState}>
						{posts.map((post) => {
							const isMine = post.authorId === currentUserId;
							return (
								<Table.Row key={post.id} id={post.id}>
									<Table.Cell>
										<div className="flex items-start gap-3 py-1">
											<span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-default text-muted">
												<FileText className="size-4" />
											</span>
											<div className="min-w-0">
												<Link
													to={`/posts/${post.id}`}
													className="line-clamp-1 font-medium text-foreground hover:text-accent hover:underline"
												>
													{post.title}
												</Link>
												<p className="line-clamp-1 text-xs text-muted">
													{excerpt(post.content)}
												</p>
											</div>
										</div>
									</Table.Cell>
									<Table.Cell>
										{isMine ? (
											<Chip size="sm" color="accent" variant="soft">
												You
											</Chip>
										) : (
											<Chip size="sm" variant="soft">
												Other author
											</Chip>
										)}
									</Table.Cell>
									<Table.Cell>
										<time
											dateTime={post.updatedAt}
											className="text-sm whitespace-nowrap text-muted"
										>
											{formatDate(post.updatedAt)}
										</time>
									</Table.Cell>
									<Table.Cell>
										<Dropdown>
											<Button
												isIconOnly
												size="sm"
												variant="ghost"
												aria-label={`Actions for ${post.title}`}
											>
												<Ellipsis className="size-4" />
											</Button>
											<Dropdown.Popover placement="bottom end">
												<Dropdown.Menu>
													<Dropdown.Item
														id="view"
														textValue="View"
														href={`/posts/${post.id}`}
													>
														<Eye className="size-4 shrink-0 text-muted" />
														<Label>View</Label>
													</Dropdown.Item>
													{isMine ? (
														<Dropdown.Item
															id="edit"
															textValue="Edit"
															href={`/posts/${post.id}/edit`}
														>
															<PencilToSquare className="size-4 shrink-0 text-muted" />
															<Label>Edit</Label>
														</Dropdown.Item>
													) : null}
												</Dropdown.Menu>
											</Dropdown.Popover>
										</Dropdown>
									</Table.Cell>
								</Table.Row>
							);
						})}
					</Table.Body>
				</Table.Content>
			</Table.ScrollContainer>
		</Table>
	);
}
