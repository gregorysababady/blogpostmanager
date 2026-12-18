import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth";
import Spinner from "./Spinner";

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
			<div className="flex min-h-screen items-center justify-center">
				<Spinner label="Restoring your session" />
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
