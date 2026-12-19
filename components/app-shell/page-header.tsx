type PageHeaderProps = {
  title: string;
  description?: string;
  /** Extra content under the description, e.g. a help link. */
  children?: React.ReactNode;
};

export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <div className="mb-8 space-y-1.5">
      <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
      {description ? <p className="max-w-2xl text-muted-foreground">{description}</p> : null}
      {children ? <div className="pt-1">{children}</div> : null}
    </div>
  );
}
