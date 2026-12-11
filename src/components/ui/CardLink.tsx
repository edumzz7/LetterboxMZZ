import type { ReactNode } from "react";
import { Link } from "wouter";

/** Poster-sized link for cards; renders its children as-is when there is no URL yet. */
export default function CardLink({
  href,
  children,
}: {
  href: string | null;
  children: ReactNode;
}) {
  return href ? (
    <Link href={href} className="block h-full w-full">
      {children}
    </Link>
  ) : (
    children
  );
}
