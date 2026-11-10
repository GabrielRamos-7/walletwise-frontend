import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

const HEADING = "my-0 text-[15px] font-extrabold text-ww-text [&+*]:mt-2";

/**
 * The assistant's replies. The system prompt asks for Markdown - tables for
 * lists of records, bold headline figures - so each element is mapped onto
 * the design's reply type (15px/1.7, text-2) rather than browser defaults.
 * Raw HTML is never rendered: react-markdown escapes it by default.
 */
const COMPONENTS: Components = {
  p: ({ children }) => <p className="my-0 [&+*]:mt-3">{children}</p>,
  strong: ({ children }) => (
    <strong className="font-bold text-ww-text">{children}</strong>
  ),
  em: ({ children }) => <em className="italic">{children}</em>,
  h1: ({ children }) => <h3 className={HEADING}>{children}</h3>,
  h2: ({ children }) => <h3 className={HEADING}>{children}</h3>,
  h3: ({ children }) => <h3 className={HEADING}>{children}</h3>,
  h4: ({ children }) => <h3 className={HEADING}>{children}</h3>,
  ul: ({ children }) => (
    <ul className="my-0 flex list-disc flex-col gap-1 pl-5 [&+*]:mt-3 marker:text-ww-muted">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="my-0 flex list-decimal flex-col gap-1 pl-5 [&+*]:mt-3 marker:text-ww-muted">
      {children}
    </ol>
  ),
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="font-semibold text-ww-link underline-offset-2 hover:text-ww-link-hover hover:underline"
    >
      {children}
    </a>
  ),
  code: ({ children }) => (
    <code className="rounded-[6px] bg-ww-subtle px-1.5 py-0.5 text-[13px] text-ww-text">
      {children}
    </code>
  ),
  hr: () => <hr className="my-4 border-ww-border" />,
  // Wide tables scroll inside the thread instead of widening it.
  table: ({ children }) => (
    <div className="my-1 overflow-x-auto rounded-[12px] border border-ww-border [&+*]:mt-3">
      <table className="w-full border-collapse text-[13px] leading-normal">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-ww-subtle">{children}</thead>,
  tr: ({ children }) => (
    <tr className="border-b border-ww-border last:border-b-0">{children}</tr>
  ),
  // The last column is the amount in every table the prompt asks for, so it
  // lines up on the right like the app's own tables.
  th: ({ children }) => (
    <th className="px-3 py-2 text-left font-bold whitespace-nowrap text-ww-muted last:text-right">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-3 py-2 text-ww-text-2 last:text-right last:whitespace-nowrap last:tabular-nums">
      {children}
    </td>
  ),
};

export function Markdown({ children }: { children: string }) {
  return (
    <div className="text-[15px] leading-[1.7] text-ww-text-2 text-pretty">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={COMPONENTS}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
