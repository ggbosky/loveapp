type PageHeaderProps = { eyebrow: string; title: string; description?: string };

export function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  return (
    <header className="animate-rise pt-5 pb-5">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="text-[2.125rem] leading-tight">{title}</h1>
      {description && <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-muted">{description}</p>}
    </header>
  );
}
