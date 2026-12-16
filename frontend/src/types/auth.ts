/** The logged-in user (GET /api/auth/me). */
export type AuthUser = {
	id: string;
	email: string;
};

/** Response of POST /api/auth/register. */
export type RegisteredUser = AuthUser & {
	createdAt: string;
};

/** Body of POST /api/auth/login. */
export type LoginInput = {
	email: string;
	password: string;
};

/** Body of POST /api/auth/register. */
export type RegisterInput = LoginInput;

/** Response of POST /api/auth/login. */
export type LoginResponse = {
	accessToken: string;
};
