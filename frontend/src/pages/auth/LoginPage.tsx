import { Envelope, Key } from "@gravity-ui/icons";
import { zodResolver } from "@hookform/resolvers/zod";
import {
	Alert,
	Button,
	Card,
	FieldError,
	InputGroup,
	Label,
	Spinner,
	TextField,
} from "@heroui/react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Navigate, useLocation, useNavigate } from "react-router";
import { z } from "zod";
import { ApiError } from "../../api/client";
import Logo from "../../components/Logo";
import ThemeToggle from "../../components/layout/ThemeToggle";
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
		control,
		handleSubmit,
		formState: { isSubmitting },
	} = useForm<LoginFormValues>({
		resolver: zodResolver(loginSchema),
		defaultValues: { email: "", password: "" },
	});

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
		<div className="relative flex min-h-screen flex-col">
			{/* Subtle brand backdrop */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-linear-to-b from-accent/10 to-transparent"
			/>

			<header className="relative flex items-center justify-between px-6 py-4">
				<Logo className="h-7 w-[196px]" />
				<ThemeToggle />
			</header>

			<main className="relative flex flex-1 items-start justify-center px-4 pt-10 pb-16 sm:pt-20">
				<div className="w-full max-w-sm">
					<Card className="gap-0 p-0">
						<Card.Header className="px-6 pt-6 pb-2">
							<Card.Title className="text-xl">Log in</Card.Title>
							<Card.Description>
								Welcome back. Sign in to manage your posts.
							</Card.Description>
						</Card.Header>

						<Card.Content className="px-6 pt-4 pb-6">
							<form
								onSubmit={handleSubmit(onSubmit)}
								noValidate
								className="flex flex-col gap-4"
							>
								{serverError && (
									<Alert status="danger">
										<Alert.Indicator />
										<Alert.Content>
											<Alert.Title>{serverError}</Alert.Title>
										</Alert.Content>
									</Alert>
								)}

								<Controller
									name="email"
									control={control}
									render={({ field, fieldState }) => (
										<TextField
											fullWidth
											type="email"
											autoComplete="email"
											name={field.name}
											value={field.value}
											onChange={field.onChange}
											onBlur={field.onBlur}
											isInvalid={fieldState.invalid}
										>
											<Label>Email</Label>
											<InputGroup>
												<InputGroup.Prefix>
													<Envelope className="size-4 text-muted" />
												</InputGroup.Prefix>
												<InputGroup.Input
													ref={field.ref}
													placeholder="you@example.com"
												/>
											</InputGroup>
											<FieldError>{fieldState.error?.message}</FieldError>
										</TextField>
									)}
								/>

								<Controller
									name="password"
									control={control}
									render={({ field, fieldState }) => (
										<TextField
											fullWidth
											type="password"
											autoComplete="current-password"
											name={field.name}
											value={field.value}
											onChange={field.onChange}
											onBlur={field.onBlur}
											isInvalid={fieldState.invalid}
										>
											<Label>Password</Label>
											<InputGroup>
												<InputGroup.Prefix>
													<Key className="size-4 text-muted" />
												</InputGroup.Prefix>
												<InputGroup.Input ref={field.ref} placeholder="••••••••" />
											</InputGroup>
											<FieldError>{fieldState.error?.message}</FieldError>
										</TextField>
									)}
								/>

								<Button type="submit" fullWidth isPending={isSubmitting} className="mt-2">
									{({ isPending }) => (
										<>
											{isPending && <Spinner color="current" size="sm" />}
											{isPending ? "Logging in…" : "Log in"}
										</>
									)}
								</Button>
							</form>
						</Card.Content>
					</Card>

					<p className="mt-6 text-center text-xs text-muted">
						Accounts are created by an administrator.
					</p>
				</div>
			</main>
		</div>
	);
}
