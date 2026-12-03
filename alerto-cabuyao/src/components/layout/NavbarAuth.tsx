import Link from "next/link";
import { LogOut } from "lucide-react";
import { signOut } from "@/actions/auth";
import { getSessionProfile } from "@/lib/auth/session";
import { homeForRole } from "@/lib/auth/route-access";
import { buttonClass } from "@/components/ui/Button";

/** Sign in / Register for visitors, Open app / Sign out for signed-in users. */
export async function NavbarAuth() {
  const session = await getSessionProfile();

  if (session) {
    return (
      <div className="flex items-center gap-2">
        <Link href={homeForRole(session.profile.role)} className={buttonClass("soft")}>
          Open app
        </Link>
        <form action={signOut}>
          <button
            type="submit"
            aria-label="Sign out"
            className="flex size-11 items-center justify-center rounded-xl border border-line text-muted transition-colors hover:border-crimson-border hover:text-crimson"
          >
            <LogOut aria-hidden className="size-4" />
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <Link href="/login" className={buttonClass("ghost")}>
        Sign in
      </Link>
      <div className="hidden sm:block">
        <Link href="/register" className={buttonClass("soft")}>
          Register
        </Link>
      </div>
    </div>
  );
}
