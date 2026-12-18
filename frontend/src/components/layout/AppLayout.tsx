import { useState } from "react";
import { Outlet } from "react-router";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function AppLayout() {
	const [menuOpen, setMenuOpen] = useState(false);

	return (
		<div className="flex min-h-screen">
			{/* Desktop sidebar */}
			<aside className="fixed inset-y-0 left-0 z-30 hidden w-(--sidebar-width) border-r border-border bg-surface md:block">
				<Sidebar />
			</aside>

			{/* Mobile sidebar */}
			{menuOpen && (
				<div className="fixed inset-0 z-40 md:hidden">
					<button
						type="button"
						aria-label="Close navigation"
						className="absolute inset-0 bg-black/40"
						onClick={() => setMenuOpen(false)}
					/>
					<aside className="absolute inset-y-0 left-0 w-(--sidebar-width) border-r border-border bg-surface shadow-xl">
						<Sidebar onNavigate={() => setMenuOpen(false)} />
					</aside>
				</div>
			)}

			<div className="flex min-w-0 flex-1 flex-col md:pl-(--sidebar-width)">
				<Topbar onOpenMenu={() => setMenuOpen(true)} />
				<main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-8 md:py-8">
					<Outlet />
				</main>
			</div>
		</div>
	);
}
