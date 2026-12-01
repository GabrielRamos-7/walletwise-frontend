import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * The assistant's replies. The system prompt asks for Markdown - tables for
 * lists of records, bold headline figures - and the design's `.md` block styles
 * every element, so only the pieces that need wrappers are mapped here. Raw
 * HTML is never rendered: react-markdown escapes it by default.
 */
const COMPONENTS: Components = {
  h1: ({ children }) => <h3>{children}</h3>,
  h2: ({ children }) => <h3>{children}</h3>,
  h4: ({ children }) => <h3>{children}</h3>,
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="link"
    >
      {children}
    </a>
  ),
  // Wide tables scroll inside the thread instead of widening it.
  table: ({ children }) => (
    <div className="tw">
      <table>{children}</table>
    </div>
  ),
};

export function Markdown({ children }: { children: string }) {
  return (
    <div className="md">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={COMPONENTS}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
