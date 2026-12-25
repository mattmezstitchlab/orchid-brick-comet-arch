import { createFileRoute } from "@tanstack/react-router";
import { Transmit } from "@/components/wedding/transmit";

export const Route = createFileRoute("/transmettre")({ component: Transmit });
