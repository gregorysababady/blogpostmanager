import { Bars } from "@gravity-ui/icons";
import { Breadcrumbs, Button } from "@heroui/react";
import { useLocation } from "react-router";
import ThemeToggle from "./ThemeToggle";
import UserMenu from "./UserMenu";

type Crumb = { label: string; href?: string };

/** Breadcrumb trail derived from the URL. */
function getCrumbs(pathname: string): Crumb[] {
	if (pathname === "/") return [{ label: "Overview" }];

	const crumbs: Crumb[] = [{ label: "Overview", href: "/" }];
	const [, section, id, action] = pathname.split("/");

	if (section !== "posts") return [...crumbs, { label: "Not found" }];
	if (!id) return [...crumbs, { label: "Posts" }];

	crumbs.push({ label: "Posts", href: "/posts" });
	if (id === "new") return [...crumbs, { label: "New post" }];
	if (action === "edit") {
		return [...crumbs, { label: "Post", href: `/posts/${id}` }, { label: "Edit" }];
	}
	return [...crumbs, { label: "Post" }];
}

type TopbarProps = {
	onOpenMenu: () => void;
};

export default function Topbar({ onOpenMenu }: TopbarProps) {
	const { pathname } = useLocation();
	const crumbs = getCrumbs(pathname);

	return (
		<header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-surface/85 px-4 backdrop-blur md:px-6">
			<Button
				isIconOnly
				size="sm"
				variant="ghost"
				aria-label="Open navigation"
				className="md:hidden"
				onPress={onOpenMenu}
			>
				<Bars className="size-4" />
			</Button>

			<Breadcrumbs className="min-w-0 flex-1 text-sm">
				{crumbs.map((crumb) => (
					<Breadcrumbs.Item key={crumb.label} href={crumb.href}>
						{crumb.label}
					</Breadcrumbs.Item>
				))}
			</Breadcrumbs>

			<div className="flex items-center gap-1">
				<ThemeToggle />
				<UserMenu />
			</div>
		</header>
	);
}
