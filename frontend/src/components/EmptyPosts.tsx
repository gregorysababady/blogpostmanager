import { FileText, Plus } from "@gravity-ui/icons";
import { EmptyState } from "@heroui/react";
import ButtonLink from "./ButtonLink";

type EmptyPostsProps = {
	title?: string;
	description?: string;
	showAction?: boolean;
};

export default function EmptyPosts({
	title = "No posts yet",
	description = "Write your first post and it will show up here.",
	showAction = true,
}: EmptyPostsProps) {
	return (
		<EmptyState className="flex flex-col items-center gap-3 px-6 py-14 text-center">
			<span className="flex size-12 items-center justify-center rounded-full bg-accent-soft text-accent-soft-foreground">
				<FileText className="size-5" />
			</span>
			<div>
				<p className="font-medium text-foreground">{title}</p>
				<p className="mt-1 text-sm text-muted">{description}</p>
			</div>
			{showAction && (
				<ButtonLink to="/posts/new" size="sm" className="mt-1">
					<Plus className="size-4" />
					Create a post
				</ButtonLink>
			)}
		</EmptyState>
	);
}
