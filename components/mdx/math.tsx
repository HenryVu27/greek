import katex from 'katex';

export function Math({ children, display }: { children: string; display?: boolean }) {
  const html = katex.renderToString(String(children), {
    displayMode: !!display,
    throwOnError: false,
    strict: false,
  });
  if (display) {
    return <div className="katex-display" dangerouslySetInnerHTML={{ __html: html }} />;
  }
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}
