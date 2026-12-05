// SPDX-License-Identifier: MIT

// A router over the History API: the site has four kinds of path, which need no library.

import { useEffect, useState, type AnchorHTMLAttributes, type MouseEvent } from "react";

export type Route =
  | { page: "gallery" }
  | { page: "theme"; id: string }
  | { page: "playground" }
  | { page: "shot"; id: string; scheme: "light" | "dark" }
  | { page: "not-found" };

export function parseRoute(pathname: string): Route {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 0) return { page: "gallery" };
  if (parts[0] === "themes" && parts.length === 2) return { page: "theme", id: parts[1]! };
  if (parts[0] === "playground" && parts.length === 1) return { page: "playground" };
  if (parts[0] === "shot" && parts.length === 3 && (parts[2] === "light" || parts[2] === "dark")) {
    return { page: "shot", id: parts[1]!, scheme: parts[2] };
  }
  return { page: "not-found" };
}

export function navigate(to: string) {
  history.pushState(null, "", to);
  window.dispatchEvent(new PopStateEvent("popstate"));
  window.scrollTo(0, 0);
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(location.pathname));
  useEffect(() => {
    const on = () => setRoute(parseRoute(location.pathname));
    window.addEventListener("popstate", on);
    return () => window.removeEventListener("popstate", on);
  }, []);
  return route;
}

/** A link that navigates without reloading, unless opened in a new tab. */
export function Link({ href, onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(href);
  };
  return <a href={href} onClick={click} {...props} />;
}
