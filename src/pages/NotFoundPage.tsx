import { Link } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import { Button } from "../components/ui/button";

export function NotFoundPage() {
  return (
    <EmptyState
      title="Page not found"
      description="This workspace route does not exist. Return to the dashboard to continue."
      action={<Button asChild variant="accent"><Link to="/">Return to dashboard</Link></Button>}
    />
  );
}
