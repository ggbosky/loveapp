type PageHeaderProps = { eyebrow: string; title: string; description?: string };

export function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  return (
    <header className="animate-rise pt-6 pb-6">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="mt-2 text-[2.375rem] leading-[1.05] text-ink">{title}</h1>
      {description && <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{description}</p>}
    </header>
  );
}
