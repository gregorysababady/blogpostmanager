import { zodResolver } from "@hookform/resolvers/zod";
import {
	Button,
	Card,
	Description,
	FieldError,
	Input,
	Label,
	Spinner,
	TextArea,
	TextField,
} from "@heroui/react";
import { FloppyDisk } from "@gravity-ui/icons";
import { Controller, useForm, useWatch } from "react-hook-form";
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

function countWords(text: string) {
	return text.trim() ? text.trim().split(/\s+/).length : 0;
}

export default function PostForm({
	defaultValues = { title: "", content: "" },
	submitLabel,
	isSubmitting,
	error,
	onSubmit,
	onCancel,
}: PostFormProps) {
	const { control, handleSubmit } = useForm<PostFormValues>({
		resolver: zodResolver(postSchema),
		defaultValues,
	});

	const [title, content] = useWatch({ control, name: ["title", "content"] });
	const titleLength = title?.length ?? 0;
	const words = countWords(content ?? "");

	return (
		<form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
			<ErrorAlert error={error} title="Could not save the post" />

			<Card className="gap-0 p-0">
				<Card.Header className="border-b border-border px-5 py-4">
					<Card.Title>Post details</Card.Title>
					<Card.Description>
						The title appears in lists; the content is shown as plain text.
					</Card.Description>
				</Card.Header>

				<Card.Content className="gap-6 px-5 py-5">
					<Controller
						name="title"
						control={control}
						render={({ field, fieldState }) => (
							<TextField
								fullWidth
								isRequired
								name={field.name}
								value={field.value}
								onChange={field.onChange}
								onBlur={field.onBlur}
								isInvalid={fieldState.invalid}
							>
								<Label>Title</Label>
								<Input ref={field.ref} placeholder="A catchy title" />
								{fieldState.error ? (
									<FieldError>{fieldState.error.message}</FieldError>
								) : (
									<Description>
										<span
											className={
												titleLength > TITLE_MAX_LENGTH ? "text-danger" : ""
											}
										>
											{titleLength}/{TITLE_MAX_LENGTH} characters
										</span>
									</Description>
								)}
							</TextField>
						)}
					/>

					<Controller
						name="content"
						control={control}
						render={({ field, fieldState }) => (
							<TextField
								fullWidth
								isRequired
								name={field.name}
								value={field.value}
								onChange={field.onChange}
								onBlur={field.onBlur}
								isInvalid={fieldState.invalid}
							>
								<Label>Content</Label>
								<TextArea
									ref={field.ref}
									rows={14}
									placeholder="Write your post…"
									className="resize-y leading-relaxed"
								/>
								{fieldState.error ? (
									<FieldError>{fieldState.error.message}</FieldError>
								) : (
									<Description>
										{words} {words === 1 ? "word" : "words"} · about{" "}
										{Math.max(1, Math.round(words / 200))} min read
									</Description>
								)}
							</TextField>
						)}
					/>
				</Card.Content>

				<Card.Footer className="justify-end gap-2 border-t border-border bg-surface-secondary/50 px-5 py-3">
					<Button variant="tertiary" onPress={onCancel}>
						Cancel
					</Button>
					<Button type="submit" isPending={isSubmitting}>
						{({ isPending }) => (
							<>
								{isPending ? (
									<Spinner color="current" size="sm" />
								) : (
									<FloppyDisk className="size-4" />
								)}
								{isPending ? "Saving…" : submitLabel}
							</>
						)}
					</Button>
				</Card.Footer>
			</Card>
		</form>
	);
}
