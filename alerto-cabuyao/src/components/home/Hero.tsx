import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";

export function Hero() {
  return (
    <section className="flex flex-col items-center justify-between gap-6 rounded-2xl bg-linear-to-br from-crimson to-crimson-dark p-5 text-white md:flex-row md:p-8">
      <div className="max-w-xl space-y-3">
        <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
          Citizen reporting portal
        </span>
        <h1 className="text-2xl font-extrabold leading-tight tracking-tight md:text-3xl">
          See an issue in Cabuyao? Report it in seconds.
        </h1>
        <p className="text-sm leading-relaxed text-white/90 md:text-base">
          Help keep all 18 barangays safe and well maintained. Pin the location, pick a category and
          follow the repair as it moves along.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <ButtonLink href="/report/new" variant="onCrimson" className="font-bold">
            File a report now
          </ButtonLink>
          <ButtonLink href="/hotlines" variant="glass">
            Emergency hotlines
          </ButtonLink>
        </div>
      </div>
      <div className="hidden shrink-0 rounded-2xl bg-white p-4 shadow-lg md:block">
        <Image
          src="/assets/logos/logo-stacked-transparent.png"
          alt="Alerto-Cabuyao"
          width={919}
          height={632}
          className="h-32 w-auto object-contain"
        />
      </div>
    </section>
  );
}
