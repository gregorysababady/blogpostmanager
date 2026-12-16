import { Link } from "react-router";
import PostCard from "../components/PostCard";
import { usePosts } from "../hooks/usePosts";
import { useAuth } from "../hooks/useAuth";

export default function HomePage() {
	const { status } = useAuth();
	const { data: posts, isPending, isError, error, refetch } = usePosts();
	const isLoggedIn = status === "authenticated";

	return (
		<main className="mx-auto max-w-6xl px-4 py-8">
			<div className="mb-8 flex items-center justify-between gap-4">
				<h1 className="text-3xl font-bold">Blog posts</h1>
				{isLoggedIn && (
					<Link
						to="/posts/new"
						className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
					>
						New post
					</Link>
				)}
			</div>

			{isPending && (
				<div
					className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
					aria-busy="true"
				>
					{Array.from({ length: 6 }, (_, i) => (
						<div
							key={i}
							className="h-40 animate-pulse rounded-lg bg-gray-100"
						/>
					))}
				</div>
			)}

			{isError && (
				<div
					role="alert"
					className="rounded-md bg-red-50 p-4 text-red-700"
				>
					<p className="mb-2">
						Could not load the posts: {error.message}
					</p>
					<button
						type="button"
						onClick={() => refetch()}
						className="text-sm font-medium underline"
					>
						Try again
					</button>
				</div>
			)}

			{posts && posts.length === 0 && (
				<div className="rounded-lg border border-dashed border-gray-300 p-12 text-center text-gray-500">
					<p className="mb-2">No posts yet.</p>
					{isLoggedIn ? (
						<Link
							to="/posts/new"
							className="font-medium text-blue-600 hover:underline"
						>
							Write the first one
						</Link>
					) : (
						<Link
							to="/login"
							className="font-medium text-blue-600 hover:underline"
						>
							Log in to write the first one
						</Link>
					)}
				</div>
			)}

			{posts && posts.length > 0 && (
				<ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
					{posts.map((post) => (
						<li key={post.id}>
							<PostCard post={post} />
						</li>
					))}
				</ul>
			)}
		</main>
	);
}
