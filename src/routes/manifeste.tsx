import { createFileRoute } from "@tanstack/react-router";
import { Manifesto } from "@/components/wedding/manifesto";

export const Route = createFileRoute("/manifeste")({ component: Manifesto });
