import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/components/wedding/home";

export const Route = createFileRoute("/")({ component: Home });
