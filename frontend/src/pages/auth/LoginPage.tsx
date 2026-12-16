import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { z } from "zod";
import { ApiError } from "../../api/client";
import { useAuth } from "../../hooks/useAuth";

const loginSchema = z.object({
	email: z.email("Please enter a valid email"),
	password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
	const { login, status } = useAuth();
	const navigate = useNavigate();
	const location = useLocation();
	const [serverError, setServerError] = useState<string | null>(null);

	// Page the user was trying to reach before being sent to /login
	const from = (location.state as { from?: string } | null)?.from ?? "/";

	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

	// Already logged in: no reason to show the form
	if (status === "authenticated") {
		return <Navigate to={from} replace />;
	}

	const onSubmit = async (values: LoginFormValues) => {
		setServerError(null);
		try {
			await login(values);
			navigate(from, { replace: true });
		} catch (error) {
			if (error instanceof ApiError && error.status === 401) {
				setServerError("Invalid email or password");
			} else if (error instanceof ApiError) {
				setServerError(error.messages.join(" "));
			} else {
				setServerError("Something went wrong. Please try again.");
			}
		}
	};

	return (
		<div className="mx-auto mt-16 max-w-sm px-4">
			<h1 className="mb-6 text-2xl font-bold">Log in</h1>

			<form
				onSubmit={handleSubmit(onSubmit)}
				noValidate
				className="space-y-4"
			>
				{serverError && (
					<p
						role="alert"
						className="rounded-md bg-red-50 p-3 text-sm text-red-700"
					>
						{serverError}
					</p>
				)}

				<div>
					<label
						htmlFor="email"
						className="mb-1 block text-sm font-medium"
					>
						Email
					</label>
					<input
						id="email"
						type="email"
						autoComplete="email"
						aria-invalid={errors.email ? "true" : "false"}
						aria-describedby={
							errors.email ? "email-error" : undefined
						}
						className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 aria-invalid:border-red-500"
						{...register("email")}
					/>
					{errors.email && (
						<p
							id="email-error"
							className="mt-1 text-sm text-red-600"
						>
							{errors.email.message}
						</p>
					)}
				</div>

				<div>
					<label
						htmlFor="password"
						className="mb-1 block text-sm font-medium"
					>
						Password
					</label>
					<input
						id="password"
						type="password"
						autoComplete="current-password"
						aria-invalid={errors.password ? "true" : "false"}
						aria-describedby={
							errors.password ? "password-error" : undefined
						}
						className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 aria-invalid:border-red-500"
						{...register("password")}
					/>
					{errors.password && (
						<p
							id="password-error"
							className="mt-1 text-sm text-red-600"
						>
							{errors.password.message}
						</p>
					)}
				</div>

				<button
					type="submit"
					disabled={isSubmitting}
					className="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
				>
					{isSubmitting ? "Logging in…" : "Log in"}
				</button>
			</form>
		</div>
	);
}
