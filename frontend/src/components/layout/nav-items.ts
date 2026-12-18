import { FileText, House, SquarePlus } from "@gravity-ui/icons";
import type { ComponentType, SVGProps } from "react";

export type NavItem = {
	label: string;
	to: string;
	icon: ComponentType<SVGProps<SVGSVGElement>>;
	/** Only highlight on an exact URL match */
	end?: boolean;
};

export type NavSection = {
	title?: string;
	items: NavItem[];
};

export const navSections: NavSection[] = [
	{
		items: [{ label: "Overview", to: "/", icon: House, end: true }],
	},
	{
		title: "Content",
		items: [
			{ label: "Posts", to: "/posts", icon: FileText, end: true },
			{ label: "New post", to: "/posts/new", icon: SquarePlus, end: true },
		],
	},
];
