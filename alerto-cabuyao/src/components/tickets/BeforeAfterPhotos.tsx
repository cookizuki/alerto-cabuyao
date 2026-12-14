/* eslint-disable @next/next/no-img-element */
export function BeforeAfterPhotos({
  beforeUrl,
  afterUrl,
}: {
  beforeUrl: string;
  afterUrl: string | null;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <figure className="space-y-2">
        <img
          src={beforeUrl}
          alt="The hazard as first reported"
          className="aspect-[4/3] w-full rounded-lg border border-line object-cover"
        />
        <figcaption className="font-mono text-xs uppercase tracking-widest text-muted">
          Before
        </figcaption>
      </figure>

      <figure className="space-y-2">
        {afterUrl ? (
          <img
            src={afterUrl}
            alt="The same location after the repair"
            className="aspect-[4/3] w-full rounded-lg border border-line object-cover"
          />
        ) : (
          <div className="flex aspect-[4/3] w-full items-center justify-center rounded-lg border border-dashed border-line bg-subtle px-4 text-center text-sm text-muted">
            The after-repair photo appears here once the crew finishes the job.
          </div>
        )}
        <figcaption className="font-mono text-xs uppercase tracking-widest text-muted">
          After repair
        </figcaption>
      </figure>
    </div>
  );
}
