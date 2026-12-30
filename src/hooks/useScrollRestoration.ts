import { useEffect, useRef } from "react";
import { useLocation, useSearch } from "wouter";
import {
  currentEntryKey,
  ensureEntryKey,
  isRestoring,
  loadEntryValue,
  saveEntryValue,
  startScrollRestore,
} from "../utils/scrollRestoration";
import { isSameProfileSection } from "../utils/navigation";

/** Back/Forward return to the saved scroll; any other navigation starts at the top. */
export function useScrollRestoration() {
  const [location] = useLocation();
  const search = useSearch();
  const lastHref = useRef<string | null>(null);
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    window.history.scrollRestoration = "manual";
    // The saved y is read here, before the new page renders and the browser clamps the scroll.
    const onPopState = () => {
      const y = loadEntryValue<number>("scroll");
      if (y) startScrollRestore(y);
    };
    // Saved synchronously: a deferred save could run after navigation and store the new page's scroll.
    const onScroll = () => {
      if (!isRestoring()) saveEntryValue("scroll", window.scrollY);
    };
    window.addEventListener("popstate", onPopState);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const href = location + search;
    if (lastHref.current === href) return;
    const isFirst = lastHref.current === null;
    const previousPath = lastPath.current;
    lastHref.current = href;
    lastPath.current = location;
    // An entry that already has a key was visited before: Back/Forward or a reload.
    const revisited = Boolean(currentEntryKey());
    ensureEntryKey();
    if (isFirst) {
      const y = revisited ? loadEntryValue<number>("scroll") : undefined;
      if (y) startScrollRestore(y);
      return;
    }
    // A sub-tab switch keeps the scroll: it is a tab change in the middle of the page.
    // So is picking another Oscar category, which only changes the query.
    const isSubTabSwitch =
      previousPath !== null &&
      (isSameProfileSection(previousPath, location) ||
        (previousPath === "/oscar" && location === "/oscar"));
    if (!isRestoring() && !window.location.hash && !isSubTabSwitch)
      window.scrollTo(0, 0);
  }, [location, search]);
}
