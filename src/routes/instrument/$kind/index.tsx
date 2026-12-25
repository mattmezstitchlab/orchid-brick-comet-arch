import { createFileRoute } from "@tanstack/react-router";
import { InstrumentView } from "@/components/wedding/atelier";

export const Route = createFileRoute("/instrument/$kind/")({
  component: function Page() {
    const { kind } = Route.useParams();
    return <InstrumentView kind={kind} />;
  },
});
