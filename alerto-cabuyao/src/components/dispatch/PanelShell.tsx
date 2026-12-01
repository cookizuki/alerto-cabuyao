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
    <section className="space-y-4 rounded-lg border border-zinc-700 bg-zinc-900/60 p-4">
      <div className="space-y-1">
        <h2 className="text-base font-medium text-zinc-50">{title}</h2>
        {description && <p className="text-sm text-zinc-400">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export function PanelNotice({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-300">
      {children}
    </p>
  );
}
