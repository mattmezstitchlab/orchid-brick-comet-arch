import { createFileRoute } from "@tanstack/react-router";
import { DesignSystem } from "@/components/wedding/design-system";

export const Route = createFileRoute("/design-system")({ component: DesignSystem });
