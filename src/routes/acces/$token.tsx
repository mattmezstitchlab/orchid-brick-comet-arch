import { createFileRoute } from "@tanstack/react-router";
import { AccessView } from "@/components/wedding/transmit";

export const Route = createFileRoute("/acces/$token")({
  component: function Page() {
    const { token } = Route.useParams();
    return <AccessView token={token} />;
  },
});
