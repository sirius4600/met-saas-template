export function SidebarSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-4 bg-muted rounded animate-pulse" />
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-3 bg-muted rounded animate-pulse" />
        ))}
      </div>
    </div>
  );
}