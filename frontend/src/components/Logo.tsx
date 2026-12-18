import logoSvg from "../assets/the-green-writer-logo.svg?raw";

type LogoProps = {
	/** "full" = mark + wordmark, "mark" = square icon only */
	variant?: "full" | "mark";
	className?: string;
};

// Inline the SVG and swap its OS-based colour scheme for the theme variables,
// so the logo follows the app's light/dark toggle instead of the OS setting.
const themedSvg = logoSvg
	.replace(
		/<style>[\s\S]*?<\/style>/,
		"<style>.ink{fill:var(--foreground)}.leaf{fill:var(--accent)}</style>",
	)
	.replace(/\swidth="300" height="43"/, ' width="100%" height="100%"');

const markSvg = themedSvg.replace('viewBox="0 0 300 43"', 'viewBox="2 0 39 43"');

export default function Logo({ variant = "full", className }: LogoProps) {
	return (
		<span
			className={`inline-flex shrink-0 ${className ?? ""}`}
			// The SVG ships with the app (no user content), so inlining it is safe
			dangerouslySetInnerHTML={{
				__html: variant === "mark" ? markSvg : themedSvg,
			}}
		/>
	);
}
