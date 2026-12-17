import { createBrowserRouter, RouterProvider } from "react-router";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";
import LoginPage from "./pages/auth/LoginPage";
import EditPostPage from "./pages/posts/EditPostPage";
import NewPostPage from "./pages/posts/NewPostPage";
import PostDetailPage from "./pages/posts/PostDetailPage";
import Header from "./components/Header";
// ...other imports unchanged

const router = createBrowserRouter([
	{ path: "/login", element: <LoginPage /> },
	{
		element: <ProtectedRoute />,
		children: [
			{
				element: <Header />,
				children: [
					{ path: "/", element: <HomePage /> },
					{ path: "/posts/new", element: <NewPostPage /> },
					{ path: "/posts/:id", element: <PostDetailPage /> },
					{ path: "/posts/:id/edit", element: <EditPostPage /> },
					{ path: "*", element: <NotFoundPage /> },
				],
			},
		],
	},
]);

export default function App() {
	return <RouterProvider router={router} />;
}
