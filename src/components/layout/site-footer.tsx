import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { FOOTER_NAV } from "@/lib/constants";
import { cn } from "@/lib/utils";

const itemClassName = cn(buttonVariants({ variant: "ghost" }), "h-14 w-full flex-col gap-0.5 text-xs");

export function SiteFooter() {
  return (
    <footer className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)]">
      <nav className="mx-auto max-w-3xl px-4 py-1">
        <ul className="grid grid-cols-3 gap-2">
          {FOOTER_NAV.map((item) => {
            const content = (
              <>
                <span className="text-lg leading-none" aria-hidden>
                  {item.emoji}
                </span>
                {item.label}
              </>
            );
            return (
              <li key={item.id}>
                {item.href ? (
                  <Link href={item.href} className={itemClassName}>
                    {content}
                  </Link>
                ) : (
                  <button type="button" className={itemClassName}>
                    {content}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </footer>
  );
}
