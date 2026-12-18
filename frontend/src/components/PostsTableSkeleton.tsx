import { Skeleton } from "@heroui/react";

export default function PostsTableSkeleton({ rows = 5 }: { rows?: number }) {
	return (
		<div className="divide-y divide-border" aria-busy="true" aria-label="Loading posts">
			{Array.from({ length: rows }, (_, i) => (
				<div key={i} className="flex items-center gap-3 px-4 py-3.5">
					<Skeleton className="size-8 shrink-0 rounded-md" />
					<div className="flex-1 space-y-2">
						<Skeleton className="h-3 w-2/5 rounded" />
						<Skeleton className="h-3 w-3/5 rounded" />
					</div>
					<Skeleton className="hidden h-5 w-14 rounded-full sm:block" />
					<Skeleton className="hidden h-3 w-20 rounded sm:block" />
				</div>
			))}
		</div>
	);
}
