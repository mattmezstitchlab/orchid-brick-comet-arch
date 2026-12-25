import { createFileRoute } from "@tanstack/react-router";
import { Studio } from "@/components/wedding/studio";

export const Route = createFileRoute("/studio/$support")({
  component: function Page() {
    const { support } = Route.useParams();
    return <Studio initial={support} />;
  },
});
