import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth";
import ConfirmDialog from "./ConfirmDialog";
import { Button } from "@heroui/react";
import { ArrowRightFromSquare } from "@gravity-ui/icons";

export default function SignOutButton() {
	const { logout } = useAuth();
	const navigate = useNavigate();
	const [confirming, setConfirming] = useState(false);

	const handleSignOut = () => {
		setConfirming(false);
		// Leave the protected area first, then log out
		navigate("/login", { replace: true });
		logout();
	};

	return (
		<>
			<Button onClick={() => setConfirming(true)}>
				<ArrowRightFromSquare />
			</Button>
			<ConfirmDialog
				open={confirming}
				title="Sign out?"
				description="You'll need to log in again to manage your posts."
				confirmLabel="Sign out"
				onConfirm={handleSignOut}
				onCancel={() => setConfirming(false)}
			/>
		</>
	);
}
