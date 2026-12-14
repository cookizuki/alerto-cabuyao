export function PanelShell({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4 rounded-2xl border border-line bg-surface p-4 shadow-card">
      <div className="space-y-1">
        <h2 className="text-base font-bold text-ink">{title}</h2>
        {description && <p className="text-sm text-muted">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export function PanelNotice({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-xl border border-line bg-subtle px-3 py-2 text-sm text-ink">
      {children}
    </p>
  );
}
