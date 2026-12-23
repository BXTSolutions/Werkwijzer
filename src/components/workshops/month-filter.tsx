"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Maandfilter als knoppenrij; de gekozen maand schuift zelf in beeld (handig op een telefoon). */
export function MonthFilter({
  months,
  active,
}: {
  months: { key: string; label: string }[];
  active: string | null;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>('[aria-current="true"]');
    el?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [active]);

  const chip = (on: boolean) =>
    cn(
      "shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors",
      on
        ? "border-primary bg-primary text-primary-foreground"
        : "bg-card text-muted-foreground hover:bg-accent hover:text-foreground"
    );

  return (
    <nav
      ref={ref}
      aria-label="Filter op maand"
      className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden"
    >
      <Link href="/workshops" scroll={false} aria-current={!active} className={chip(!active)}>
        Alle maanden
      </Link>
      {months.map((m) => (
        <Link
          key={m.key}
          href={`/workshops?maand=${m.key}`}
          scroll={false}
          aria-current={active === m.key}
          className={chip(active === m.key)}
        >
          {m.label}
        </Link>
      ))}
    </nav>
  );
}
