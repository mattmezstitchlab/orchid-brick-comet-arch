import { createFileRoute } from "@tanstack/react-router";
import { Referentiel } from "@/components/wedding/referentiel";

export const Route = createFileRoute("/referentiel")({ component: Referentiel });
