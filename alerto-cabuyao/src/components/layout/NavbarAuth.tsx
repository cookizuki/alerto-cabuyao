import Link from "next/link";
import { getSessionProfile } from "@/lib/auth/session";
import type { Role } from "@/lib/auth/route-access";
import { buttonClass } from "@/components/ui/Button";
import { UserMenu } from "./UserMenu";

function menuLinksFor(role: Role): { href: string; label: string }[] {
  const links = [
    { href: "/my-reports", label: "My reports" },
    { href: "/profile", label: "Profile" },
  ];
  if (role === "responder" || role === "admin") links.push({ href: "/responder", label: "Field queue" });
  if (role === "admin") {
    links.push({ href: "/admin", label: "Overview" });
    links.push({ href: "/admin/dispatch", label: "Dispatch" });
    links.push({ href: "/admin/analytics", label: "Analytics" });
    links.push({ href: "/admin/users", label: "Users" });
  }
  return links;
}

/** Sign in and Register for visitors, the account menu for signed-in users. */
export async function NavbarAuth() {
  const session = await getSessionProfile();

  if (session) {
    const { profile, user } = session;
    return (
      <UserMenu
        fullName={profile.full_name}
        email={user.email ?? null}
        role={profile.role}
        links={menuLinksFor(profile.role)}
      />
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
