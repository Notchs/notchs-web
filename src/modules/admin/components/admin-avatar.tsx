import { cn } from "@/shared/lib/cn";

/** "Asha Rao" -> "AR" */
const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => [...word][0] ?? "")
    .join("")
    .toUpperCase();

/** The admin's initials in a circle. Decoration: the name is always beside it. */
export function AdminAvatar({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-9 flex-none place-items-center rounded-full bg-foreground text-xs font-semibold text-background",
        className,
      )}
    >
      {initialsOf(name)}
    </span>
  );
}
