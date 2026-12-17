"use client";

import { usePathname } from "next/navigation";

/**
 * Main layout wrapper that removes external bottom padding on admin routes
 * so the admin sidebar and workspace sit flush against the footer.
 */
export function SiteMain({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  return (
    <main
      className={
        isAdmin
          ? "flex min-w-0 flex-1 flex-col pb-0"
          : "min-w-0 flex-1 pb-24 sm:pb-20"
      }
    >
      {children}
    </main>
  );
}
