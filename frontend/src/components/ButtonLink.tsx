import { buttonVariants } from "@heroui/styles";
import { Link, type LinkProps } from "react-router";

type ButtonLinkProps = LinkProps & {
	variant?: "primary" | "secondary" | "tertiary" | "outline" | "ghost" | "danger";
	size?: "sm" | "md" | "lg";
	isIconOnly?: boolean;
};

/** A React Router link styled as a HeroUI button. */
export default function ButtonLink({
	variant = "primary",
	size = "md",
	isIconOnly,
	className,
	...props
}: ButtonLinkProps) {
	return (
		<Link
			className={buttonVariants({
				variant,
				size,
				isIconOnly,
				className: className as string | undefined,
			})}
			{...props}
		/>
	);
}
