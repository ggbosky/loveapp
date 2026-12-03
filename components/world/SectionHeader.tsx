import Link from "next/link";
import { ArrowRightIcon } from "@/components/Icons";

type SectionHeaderProps = { eyebrow: string; title: string; href?: string; linkLabel?: string };

export function SectionHeader({ eyebrow, title, href, linkLabel = "Vše" }: SectionHeaderProps) {
  return (
    <div className="mb-3 flex items-end justify-between gap-4">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-1 text-[1.625rem] leading-tight">{title}</h2>
      </div>
      {href && (
        <Link
          href={href}
          className="-mr-2 inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-semibold text-burgundy"
        >
          {linkLabel}
          <ArrowRightIcon size={16} />
        </Link>
      )}
    </div>
  );
}
