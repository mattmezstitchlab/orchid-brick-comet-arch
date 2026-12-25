import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { AgenticExperience } from "@/agentic/AgenticExperience";

export const Route = createFileRoute("/application")({
  component: function Application() {
    return (
      <ClientOnly fallback={<p className="aw-kicker">Ouverture de l’application…</p>}>
        <AgenticExperience />
      </ClientOnly>
    );
  },
});
