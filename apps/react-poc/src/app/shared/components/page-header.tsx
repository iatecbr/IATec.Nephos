const HEADER_STYLE = { marginBlockEnd: 'var(--nph-space-section)' } as const;
const TITLE_STYLE = {
  margin: 0,
  fontSize: 'var(--nph-text-heading-lg-font-size)',
  lineHeight: 'var(--nph-text-heading-lg-line-height)',
  fontWeight: 'var(--nph-text-heading-lg-font-weight)',
} as const;
const DESCRIPTION_STYLE = {
  margin: 'var(--nph-space-stack-tight) 0 0',
  color: 'var(--nph-color-muted-foreground)',
  fontSize: 'var(--nph-text-body-md-font-size)',
  lineHeight: 'var(--nph-text-body-md-line-height)',
} as const;

/** The title of a page and, optionally, a line that says what it is for. */
export function PageHeader({ heading, description }: { readonly heading: string; readonly description?: string }) {
  return (
    <header style={HEADER_STYLE}>
      <h1 style={TITLE_STYLE}>{heading}</h1>
      {description ? <p style={DESCRIPTION_STYLE}>{description}</p> : null}
    </header>
  );
}
