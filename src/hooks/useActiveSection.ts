import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

const SECTION_IDS = ["hero", "about", "services", "upcoming-events", "values", "contact"] as const;

export function useActiveSection() {
  const { pathname, hash } = useLocation();
  const [activeKey, setActiveKey] = useState<string>("home");

  useEffect(() => {
    if (pathname.startsWith("/services")) {
      setActiveKey("services");
      return;
    }
    if (pathname.startsWith("/contact")) {
      setActiveKey("contact");
      return;
    }

    const updateActive = () => {
      const navOffset = 150;
      const doc = document.documentElement;
      const nearBottom = window.scrollY + window.innerHeight >= doc.scrollHeight - 80;

      if (nearBottom && document.getElementById("contact")) {
        setActiveKey("contact");
        return;
      }

      let current: string = "home";
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= navOffset) {
          current = id === "hero" ? "home" : id;
        }
      }
      setActiveKey(current);
    };

    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive, { passive: true });
    window.addEventListener("hashchange", updateActive);
    return () => {
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
      window.removeEventListener("hashchange", updateActive);
    };
  }, [pathname, hash]);

  return activeKey;
}
