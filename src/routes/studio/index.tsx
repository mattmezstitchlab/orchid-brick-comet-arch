import { createFileRoute } from "@tanstack/react-router";
import { Studio } from "@/components/wedding/studio";

export const Route = createFileRoute("/studio/")({ component: () => <Studio /> });
