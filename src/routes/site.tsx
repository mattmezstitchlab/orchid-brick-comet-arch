import { createFileRoute } from "@tanstack/react-router";
import { CoupleSite } from "@/components/wedding/transmit";

export const Route = createFileRoute("/site")({ component: CoupleSite });
