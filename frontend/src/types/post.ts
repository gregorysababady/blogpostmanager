/** A blog post as returned by the API (GET /api/posts, GET /api/posts/:id). */
export type Post = {
	id: string;
	title: string;
	content: string;
	authorId: string;
	createdAt: string; // ISO date string
	updatedAt: string; // ISO date string
};

/** Body of POST /api/posts. */
export type CreatePostInput = {
	title: string;
	content: string;
};

/** Body of PATCH /api/posts/:id: every field is optional. */
export type UpdatePostInput = Partial<CreatePostInput>;
