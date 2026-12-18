import { Avatar } from "@heroui/react";
import { Link, NavLink } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import Logo from "../Logo";
import { navSections } from "./nav-items";

type SidebarProps = {
	onNavigate?: () => void;
};

export default function Sidebar({ onNavigate }: SidebarProps) {
	const { user } = useAuth();
	const accountName = user?.email.split("@")[0] ?? "Account";

	return (
		<div className="flex h-full flex-col">
			<div className="flex h-14 items-center border-b border-border px-4">
				<Link to="/" onClick={onNavigate} aria-label="The Green Writer home">
					<Logo className="h-6 w-[168px]" />
				</Link>
			</div>

			{/* Account block, as in a cloud dashboard */}
			<div className="border-b border-border p-3">
				<div className="flex items-center gap-2.5 rounded-md bg-default/60 px-2.5 py-2">
					<Avatar size="sm" color="accent" variant="soft">
						<Avatar.Fallback className="text-xs font-semibold uppercase">
							{accountName.slice(0, 2)}
						</Avatar.Fallback>
					</Avatar>
					<div className="min-w-0">
						<p className="truncate text-sm font-medium">
							{accountName}'s account
						</p>
						<p className="truncate text-xs text-muted">{user?.email}</p>
					</div>
				</div>
			</div>

			<nav aria-label="Main" className="flex-1 overflow-y-auto p-3">
				{navSections.map((section, index) => (
					<div key={section.title ?? index} className="mb-4">
						{section.title && (
							<p className="mb-1 px-2.5 text-[11px] font-semibold tracking-wider text-muted uppercase">
								{section.title}
							</p>
						)}
						<ul className="space-y-0.5">
							{section.items.map(({ label, to, icon: Icon, end }) => (
								<li key={to}>
									<NavLink
										to={to}
										end={end}
										onClick={onNavigate}
										className={({ isActive }) =>
											`group relative flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm transition-colors ${
												isActive
													? "bg-accent-soft font-medium text-accent-soft-foreground"
													: "text-foreground/80 hover:bg-default hover:text-foreground"
											}`
										}
									>
										{({ isActive }) => (
											<>
												{isActive && (
													<span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-accent" />
												)}
												<Icon className="size-4 shrink-0" />
												{label}
											</>
										)}
									</NavLink>
								</li>
							))}
						</ul>
					</div>
				))}
			</nav>

			<div className="border-t border-border px-4 py-3 text-xs text-muted">
				The Green Writer · Blog manager
			</div>
		</div>
	);
}
