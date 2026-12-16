import { Link } from "react-router";
import type { Post } from "../types";
import { formatDate } from "../utils/format-date";

type PostCardProps = {
	post: Post;
};

export default function PostCard({ post }: PostCardProps) {
	return (
		<Link
			to={`/posts/${post.id}`}
			className="flex h-full flex-col rounded-lg border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
		>
			<h2 className="mb-2 line-clamp-2 text-lg font-semibold text-gray-900">
				{post.title}
			</h2>
			<p className="mb-4 line-clamp-3 flex-1 text-sm text-gray-600">
				{post.content}
			</p>
			<time dateTime={post.createdAt} className="text-xs text-gray-400">
				{formatDate(post.createdAt)}
			</time>
		</Link>
	);
}
