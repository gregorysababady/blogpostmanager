import { Spinner as HeroSpinner } from "@heroui/react";

export default function Spinner({ label = "Loading" }: { label?: string }) {
	return (
		<div
			className="flex flex-col items-center justify-center gap-3 py-24 text-sm text-muted"
			aria-busy="true"
		>
			<HeroSpinner size="lg" aria-label={label} />
			<span>{label}…</span>
		</div>
	);
}
