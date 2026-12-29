import { useEffect, type ReactNode } from "react";
import { useLocation } from "react-router-dom";

export function PageTransition({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    // Only reset scroll to top when navigating to a new page without a section hash
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [pathname, hash]);

  return (
    <div key={pathname} className="trance-page-transition">
      {children}
    </div>
  );
}

export default PageTransition;
