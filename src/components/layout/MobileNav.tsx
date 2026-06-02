import { Link, useLocation } from "react-router-dom";
import { Home, Library, Store, Newspaper, User } from "lucide-react";
import { cn } from "../../lib/utils";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/library", label: "Library", icon: Library },
  { href: "/store", label: "Store", icon: Store },
  { href: "/community", label: "Feed", icon: Newspaper },
  { href: "/profile", label: "Profile", icon: User },
];

export function MobileNav() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex h-16 border-t border-[var(--color-border)] bg-[var(--color-card)] pb-safe md:hidden shadow-[0_-4px_10px_rgba(0,0,0,0.03)]">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.href || 
                         (item.href !== "/" && location.pathname.startsWith(item.href));

        return (
          <Link
            key={item.href}
            to={item.href}
            className="flex flex-1 flex-col items-center justify-center gap-1"
          >
            <div className={cn(
              "flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors",
              isActive ? "text-[var(--color-foreground)] font-bold" : "text-[var(--color-muted-foreground)] font-medium"
            )}>
              <div className={cn(
                "relative flex items-center justify-center p-1.5 rounded-full transition-all duration-200",
                isActive ? "bg-[var(--color-primary)] text-[var(--color-primary-foreground)] shadow-sm" : "bg-transparent text-current"
              )}>
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-[10px] leading-none">{item.label}</span>
            </div>
          </Link>
        );
      })}
    </nav>
  );
}
