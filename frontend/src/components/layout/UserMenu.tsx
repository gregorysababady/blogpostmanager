import { ArrowRightFromSquare, Person } from "@gravity-ui/icons";
import { Avatar, Button, Description, Dropdown, Label } from "@heroui/react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import ConfirmDialog from "../ConfirmDialog";

export default function UserMenu() {
	const { user, logout } = useAuth();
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
			<Dropdown>
				<Button
					variant="ghost"
					size="sm"
					aria-label="Account menu"
					className="gap-2 px-1.5"
				>
					<Avatar size="sm" color="accent" className="size-7">
						<Avatar.Fallback>
							<Person className="size-4" />
						</Avatar.Fallback>
					</Avatar>
					<span className="hidden max-w-40 truncate text-sm font-normal lg:inline">
						{user?.email}
					</span>
				</Button>
				<Dropdown.Popover placement="bottom end" className="min-w-60">
					<Dropdown.Menu
						onAction={(key) => {
							if (key === "sign-out") setConfirming(true);
						}}
						disabledKeys={["profile"]}
					>
						<Dropdown.Item id="profile" textValue="Signed in as">
							<div className="flex flex-col">
								<Description>Signed in as</Description>
								<Label className="truncate">{user?.email}</Label>
							</div>
						</Dropdown.Item>
						<Dropdown.Item
							id="sign-out"
							textValue="Sign out"
							variant="danger"
						>
							<ArrowRightFromSquare className="size-4 shrink-0 text-danger" />
							<Label>Sign out</Label>
						</Dropdown.Item>
					</Dropdown.Menu>
				</Dropdown.Popover>
			</Dropdown>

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
