export default function Spinner() {
	return (
		<div
			className="flex justify-center py-16"
			aria-busy="true"
			aria-label="Loading"
		>
			<span className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
		</div>
	);
}
