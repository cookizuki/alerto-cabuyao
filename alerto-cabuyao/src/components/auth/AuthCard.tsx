import Image from "next/image";
import type { ReactNode } from "react";

export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-md py-2 md:py-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
        <div className="flex flex-col items-center text-center">
          <span className="flex size-16 items-center justify-center rounded-2xl border border-[#FECDD6] bg-[#FFF1F3]">
            <Image
              src="/assets/logos/logo-icon-only-transparent.png"
              alt="Alerto-Cabuyao"
              width={478}
              height={478}
              className="size-11 object-contain"
              priority
            />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
        </div>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
