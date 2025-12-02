export function AuthorSidebarSkeleton() {
  return (
    <div className="space-y-4 p-4 border rounded-lg">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-muted rounded-full animate-pulse" />
        <div className="space-y-1 flex-1">
          <div className="h-3 bg-muted rounded animate-pulse w-20" />
          <div className="h-2 bg-muted rounded animate-pulse w-16" />
        </div>
      </div>
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-3 bg-muted rounded animate-pulse" />
        ))}
      </div>
    </div>
  );
}