import { createBrowserRouter, RouterProvider } from "react-router";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/auth/LoginPage";

const router = createBrowserRouter([
	{ path: "/", element: <HomePage /> },
	{ path: "/login", element: <LoginPage /> },
]);

export default function App() {
	return <RouterProvider router={router} />;
}
