import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth";

/**
 * Wraps routes that require a logged-in user.
 * Anonymous users are sent to /login, which brings them back here afterwards.
 */
export default function ProtectedRoute() {
	const { status } = useAuth();
	const location = useLocation();

	// Session still being restored from the stored token: wait, don't redirect yet
	if (status === "loading") {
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

	if (status === "anonymous") {
		return (
			<Navigate
				to="/login"
				replace
				state={{ from: location.pathname + location.search }}
			/>
		);
	}

	return <Outlet />;
}
