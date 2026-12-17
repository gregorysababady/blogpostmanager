import { Link, NavLink } from "react-router";
import { useAuth } from "../hooks/useAuth";
import SignOutButton from "./SignOutButton";
import { ButtonGroup } from "@heroui/react";
import logo from "../assets/the-green-writer-logo.svg";

export default function Navbar() {
	const { user } = useAuth();

	return (
		<header className="">
			<nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
				<Link to="/" className="text-lg font-bold text-gray-900">
					<img src={logo} className="w-50" />
				</Link>
				<div className="flex items-center gap-3">
					<ButtonGroup>
						{user && (
							<span
								className="hidden text-sm text-gray-500 sm:inline"
								title={user.email}
							>
								{user.email}
							</span>
						)}

						<SignOutButton />
					</ButtonGroup>
				</div>
			</nav>
		</header>
	);
}
