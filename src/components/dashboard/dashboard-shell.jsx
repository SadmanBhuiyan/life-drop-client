"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Droplet,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  PlusCircle,
  Settings,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { roleLabel } from "@/lib/roles";
import Logo from "@/components/logo";
import ThemeToggle from "@/components/theme-toggle";
import UserAvatar from "@/components/ui/user-avatar";

const navigation = {
  donor: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/my-donation-requests", label: "My Donation Requests", icon: Droplet },
    { href: "/dashboard/create-donation-request", label: "Create Donation Request", icon: PlusCircle },
    { href: "/dashboard/profile", label: "Profile", icon: Settings },
  ],
  volunteer: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/all-blood-donation-request", label: "All Donation Requests", icon: Droplet },
    { href: "/dashboard/create-donation-request", label: "Create Donation Request", icon: PlusCircle },
    { href: "/dashboard/profile", label: "Profile", icon: Settings },
  ],
  admin: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/all-users", label: "All Users", icon: Users },
    { href: "/dashboard/all-blood-donation-request", label: "All Donation Requests", icon: Droplet },
    { href: "/dashboard/create-donation-request", label: "Create Donation Request", icon: PlusCircle },
    { href: "/dashboard/profile", label: "Profile", icon: Settings },
  ],
};

function isActive(pathname, href) {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function DashboardShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const role = user?.role || "donor";

  useEffect(() => {
    if (isPending || signingOut) return;

    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    if (pathname.startsWith("/dashboard/all-users") && role !== "admin") {
      router.replace("/dashboard");
      return;
    }

    if (
      pathname.startsWith("/dashboard/all-blood-donation-request") &&
      !["admin", "volunteer"].includes(role)
    ) {
      router.replace("/dashboard");
      return;
    }

    if (pathname.startsWith("/dashboard/my-donation-requests") && role !== "donor") {
      router.replace("/dashboard");
    }
  }, [isPending, user, role, pathname, router, signingOut]);

  const handleSignOut = async () => {
    if (signingOut) return;

    setSigningOut(true);

    try {
      const { error } = await authClient.signOut();

      if (error) {
        setSigningOut(false);
        toast.error(error.message || "We could not sign you out. Please try again.");
        return;
      }

      toast.success("You have been logged out");
      setMobileOpen(false);
      // A full reload clears cached dashboard state and private pages.
      window.location.replace("/");
    } catch {
      setSigningOut(false);
      toast.error("We could not sign you out. Please try again.");
    }
  };

  const accessBlocked =
    Boolean(user) &&
    ((pathname.startsWith("/dashboard/all-users") && role !== "admin") ||
      (pathname.startsWith("/dashboard/all-blood-donation-request") &&
        !["admin", "volunteer"].includes(role)) ||
      (pathname.startsWith("/dashboard/my-donation-requests") && role !== "donor"));

  if (isPending || !user || accessBlocked) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-base-200/40">
        <Loader2 className="size-7 animate-spin text-primary" />
        <p className="text-sm font-medium text-base-content/60">
          Loading your dashboard...
        </p>
      </div>
    );
  }

  if (user.status === "blocked") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-base-200/40 px-6 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-error/15 text-error">
          <X className="size-8" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold">Account blocked</h1>
        <p className="mt-2 max-w-md text-sm text-base-content/65">
          Your Life Drop account has been blocked by an admin. Please contact
          the Life Drop team if you think this is a mistake.
        </p>
        <button
          type="button"
          className="btn btn-primary mt-6 rounded-full"
          onClick={handleSignOut}
          disabled={signingOut}
        >
          <LogOut className="size-4" />
          {signingOut ? "Logging out..." : "Logout"}
        </button>
      </div>
    );
  }

  const links = navigation[role] || navigation.donor;
  const closeMobileNav = () => setMobileOpen(false);

  const sidebar = (
    <div className="flex h-full flex-col bg-neutral text-neutral-content">
      <div className="flex h-16 items-center justify-between px-5">
        <Logo onClick={closeMobileNav} />
        <button
          type="button"
          className="btn btn-ghost btn-circle btn-sm text-neutral-content lg:hidden"
          onClick={closeMobileNav}
          aria-label="Close dashboard menu"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="mx-4 rounded-2xl bg-neutral-content/10 p-3">
        <div className="flex items-center gap-3">
          <UserAvatar
            name={user.name}
            image={user.image}
            className="size-10 text-sm"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-neutral-content/60">
              {roleLabel(role)}
            </p>
          </div>
        </div>
      </div>

      <nav className="mt-5 flex-1 space-y-1 overflow-y-auto px-3">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeMobileNav}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                isActive(pathname, link.href)
                  ? "bg-primary text-primary-content"
                  : "text-neutral-content/70 hover:bg-neutral-content/10 hover:text-neutral-content"
              }`}
            >
              <Icon className="size-4 shrink-0" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-neutral-content/10 p-3">
        <div className="flex items-center justify-between rounded-xl px-3 py-1.5 text-sm text-neutral-content/65">
          <span>Theme</span>
          <ThemeToggle />
        </div>
        <Link
          href="/"
          onClick={closeMobileNav}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-neutral-content/70 transition hover:bg-neutral-content/10 hover:text-neutral-content"
        >
          <ArrowLeft className="size-4" /> Back to website
        </Link>
        <button
          type="button"
          disabled={signingOut}
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-neutral-content/70 transition hover:bg-error/20 hover:text-error disabled:opacity-60"
        >
          <LogOut className="size-4" />
          {signingOut ? "Logging out..." : "Logout"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-base-200/40">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        {sidebar}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close dashboard menu"
            className="absolute inset-0 bg-black/50"
            onClick={closeMobileNav}
          />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw]">
            {sidebar}
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-base-300 bg-base-100/90 px-4 backdrop-blur lg:hidden">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="btn btn-ghost btn-circle btn-sm"
              aria-label="Open dashboard menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="size-5" />
            </button>
            <Logo compact />
            <span className="font-display text-lg font-semibold">
              {roleLabel(role)} Dashboard
            </span>
          </div>
          <UserAvatar name={user.name} image={user.image} className="size-9 text-xs" />
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
