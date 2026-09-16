import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";

/**
 * Shown next to a time selector (chart range, granularity, transactions date
 * filter) while the URL change it just made is still resolving on the server.
 * Styled with the app's own tokens rather than the shadcn default `primary`,
 * which is a neutral grey unrelated to the ww- palette used everywhere else.
 */
export function FetchingBadge() {
  return (
    <Badge
      variant="outline"
      className="border-ww-border bg-ww-subtle text-ww-muted-2"
    >
      <Spinner data-icon="inline-start" />
      Atualizando
    </Badge>
  );
}
