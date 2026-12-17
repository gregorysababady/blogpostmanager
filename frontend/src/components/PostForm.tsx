import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import ErrorAlert from "./ErrorAlert";

const TITLE_MAX_LENGTH = 200;

const postSchema = z.object({
	title: z
		.string()
		.trim()
		.min(1, "Title is required")
		.max(
			TITLE_MAX_LENGTH,
			`Title must be at most ${TITLE_MAX_LENGTH} characters`,
		),
	content: z.string().trim().min(1, "Content is required"),
});

export type PostFormValues = z.infer<typeof postSchema>;

type PostFormProps = {
	defaultValues?: PostFormValues;
	submitLabel: string;
	isSubmitting: boolean;
	error?: unknown;
	onSubmit: (values: PostFormValues) => void;
	onCancel: () => void;
};

const inputClasses =
	"w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 aria-invalid:border-red-500";

export default function PostForm({
	defaultValues = { title: "", content: "" },
	submitLabel,
	isSubmitting,
	error,
	onSubmit,
	onCancel,
}: PostFormProps) {
	const {
		register,
		handleSubmit,
		watch,
		formState: { errors },
	} = useForm<PostFormValues>({
		resolver: zodResolver(postSchema),
		defaultValues,
	});

	const titleLength = watch("title")?.length ?? 0;

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			noValidate
			className="space-y-5"
		>
			<ErrorAlert error={error} />

			<div>
				<div className="mb-1 flex items-baseline justify-between">
					<label htmlFor="title" className="text-sm font-medium">
						Title
					</label>
					<span
						className={`text-xs ${titleLength > TITLE_MAX_LENGTH ? "text-red-600" : "text-gray-400"}`}
					>
						{titleLength}/{TITLE_MAX_LENGTH}
					</span>
				</div>
				<input
					id="title"
					type="text"
					aria-invalid={errors.title ? "true" : "false"}
					aria-describedby={errors.title ? "title-error" : undefined}
					className={inputClasses}
					{...register("title")}
				/>
				{errors.title && (
					<p id="title-error" className="mt-1 text-sm text-red-600">
						{errors.title.message}
					</p>
				)}
			</div>

			<div>
				<label
					htmlFor="content"
					className="mb-1 block text-sm font-medium"
				>
					Content
				</label>
				<textarea
					id="content"
					rows={12}
					aria-invalid={errors.content ? "true" : "false"}
					aria-describedby={
						errors.content ? "content-error" : undefined
					}
					className={`${inputClasses} resize-y`}
					{...register("content")}
				/>
				{errors.content && (
					<p id="content-error" className="mt-1 text-sm text-red-600">
						{errors.content.message}
					</p>
				)}
			</div>

			<div className="flex justify-end gap-3">
				<button
					type="button"
					onClick={onCancel}
					className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
				>
					Cancel
				</button>
				<button
					type="submit"
					disabled={isSubmitting}
					className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
				>
					{isSubmitting ? "Saving…" : submitLabel}
				</button>
			</div>
		</form>
	);
}
