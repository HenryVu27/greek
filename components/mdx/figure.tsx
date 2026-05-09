export function Figure({
  caption,
  children,
  source,
}: {
  caption?: string;
  source?: string;
  children: React.ReactNode;
}) {
  return (
    <figure className="not-prose my-7 rounded-lg border border-border bg-background overflow-hidden">
      <div className="p-2 sm:p-4">{children}</div>
      {(caption || source) && (
        <figcaption className="border-t border-border bg-subtle/40 px-4 py-2.5 text-xs text-muted-foreground">
          {caption}
          {source && (
            <span className="ml-2 text-muted-foreground/70">— {source}</span>
          )}
        </figcaption>
      )}
    </figure>
  );
}
