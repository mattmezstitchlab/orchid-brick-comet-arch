import { createFileRoute } from "@tanstack/react-router";
import { InstrumentView } from "@/components/wedding/atelier";

export const Route = createFileRoute("/instrument/$kind/$id")({
  component: function Page() {
    const { kind, id } = Route.useParams();
    return <InstrumentView kind={kind} focus={id} />;
  },
});
