import { RouterProvider } from "@heroui/react/rac";
import { Outlet, useHref, useNavigate } from "react-router";

/**
 * Lets HeroUI / React Aria links (Link, Breadcrumbs, Dropdown items with `href`)
 * navigate client-side through React Router instead of reloading the page.
 */
export default function RootLayout() {
	const navigate = useNavigate();
	return (
		<RouterProvider navigate={navigate} useHref={useHref}>
			<Outlet />
		</RouterProvider>
	);
}
