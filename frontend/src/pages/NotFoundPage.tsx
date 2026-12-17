import { Link } from "react-router";

type NotFoundPageProps = {
	message?: string;
};

export default function NotFoundPage({
	message = "The page you're looking for doesn't exist.",
}: NotFoundPageProps) {
	return (
		<main className="mx-auto max-w-2xl px-4 py-16 text-center">
			<p className="mb-2 text-sm font-semibold text-blue-600">404</p>
			<h1 className="mb-2 text-3xl font-bold">Not found</h1>
			<p className="mb-6 text-gray-600">{message}</p>
			<Link to="/" className="font-medium text-blue-600 hover:underline">
				Back to all posts
			</Link>
		</main>
	);
}
