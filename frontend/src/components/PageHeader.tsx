import type { ReactNode } from "react";

type PageHeaderProps = {
	title: ReactNode;
	description?: ReactNode;
	actions?: ReactNode;
	/** Small line above the title (e.g. a back link) */
	eyebrow?: ReactNode;
};

export default function PageHeader({
	title,
	description,
	actions,
	eyebrow,
}: PageHeaderProps) {
	return (
		<div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
			<div className="min-w-0">
				{eyebrow && <div className="mb-2">{eyebrow}</div>}
				<h1 className="text-2xl font-semibold tracking-tight break-words">
					{title}
				</h1>
				{description && (
					<p className="mt-1 text-sm text-muted">{description}</p>
				)}
			</div>
			{actions && (
				<div className="flex shrink-0 flex-wrap items-center gap-2">
					{actions}
				</div>
			)}
		</div>
	);
}
