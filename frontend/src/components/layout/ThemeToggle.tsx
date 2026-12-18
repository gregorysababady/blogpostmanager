import { Display, Moon, Sun } from "@gravity-ui/icons";
import { Button, Tooltip } from "@heroui/react";
import { useAppTheme } from "../../hooks/useAppTheme";

const order = ["light", "dark", "system"] as const;
const labels = { light: "Light", dark: "Dark", system: "System" };
const icons = { light: Sun, dark: Moon, system: Display };

export default function ThemeToggle() {
	const { theme, setTheme } = useAppTheme();
	const current = (order as readonly string[]).includes(theme)
		? (theme as (typeof order)[number])
		: "system";
	const next = order[(order.indexOf(current) + 1) % order.length];
	const Icon = icons[current];

	return (
		<Tooltip delay={300}>
			<Button
				isIconOnly
				size="sm"
				variant="ghost"
				aria-label={`Theme: ${labels[current]}. Switch to ${labels[next]}`}
				onPress={() => setTheme(next)}
			>
				<Icon className="size-4" />
			</Button>
			<Tooltip.Content>Theme: {labels[current]}</Tooltip.Content>
		</Tooltip>
	);
}
