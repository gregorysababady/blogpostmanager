import { ArrowLeft, CircleQuestion } from "@gravity-ui/icons";
import { EmptyState } from "@heroui/react";
import ButtonLink from "../components/ButtonLink";

type NotFoundPageProps = {
	message?: string;
};

export default function NotFoundPage({
	message = "The page you're looking for doesn't exist.",
}: NotFoundPageProps) {
	return (
		<EmptyState className="mx-auto flex max-w-md flex-col items-center gap-3 py-20 text-center">
			<span className="flex size-12 items-center justify-center rounded-full bg-default text-muted">
				<CircleQuestion className="size-5" />
			</span>
			<p className="font-mono text-xs font-semibold tracking-wider text-accent">
				ERROR 404
			</p>
			<h1 className="text-2xl font-semibold text-foreground">Not found</h1>
			<p className="text-sm text-muted">{message}</p>
			<ButtonLink to="/posts" variant="secondary" size="sm" className="mt-2">
				<ArrowLeft className="size-4" />
				Back to all posts
			</ButtonLink>
		</EmptyState>
	);
}
