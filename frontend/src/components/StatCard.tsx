import { Card } from "@heroui/react";
import type { ComponentType, ReactNode, SVGProps } from "react";

type StatCardProps = {
	label: string;
	value: ReactNode;
	hint?: ReactNode;
	icon: ComponentType<SVGProps<SVGSVGElement>>;
};

export default function StatCard({ label, value, hint, icon: Icon }: StatCardProps) {
	return (
		<Card className="gap-3 p-4">
			<div className="flex items-center justify-between">
				<span className="text-sm text-muted">{label}</span>
				<span className="flex size-8 items-center justify-center rounded-md bg-accent-soft text-accent-soft-foreground">
					<Icon className="size-4" />
				</span>
			</div>
			<div>
				<p className="text-2xl font-semibold tabular-nums">{value}</p>
				{hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
			</div>
		</Card>
	);
}
