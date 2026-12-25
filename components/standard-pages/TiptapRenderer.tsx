// components/standard-pages/TiptapRenderer.tsx
import type { ReactNode } from "react";

/* ================= TYPES ================= */
type TiptapMark = { type: string; attrs?: Record<string, unknown> };
type TiptapNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: TiptapNode[];
  marks?: TiptapMark[];
  text?: string;
};

/* ================= HELPERS ================= */
function extractText(node: TiptapNode): string {
  if (!node) return "";
  if (node.type === "text") return node.text ?? "";
  if (Array.isArray(node.content))
    return node.content.map(extractText).join(" ");
  return "";
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Safely read a string attribute from `attrs`. */
function attrString(
  attrs: Record<string, unknown> | undefined,
  key: string,
  fallback = "",
): string {
  const v = attrs?.[key];
  return typeof v === "string" ? v : fallback;
}

/** Safely read a boolean attribute from `attrs`. */
function attrBool(
  attrs: Record<string, unknown> | undefined,
  key: string,
): boolean {
  return Boolean(attrs?.[key]);
}

/* ================= RENDERER ================= */
function RenderNode({ node }: { node: TiptapNode }): ReactNode {
  if (!node) return null;

  switch (node.type) {
    case "paragraph":
      return <p>{renderChildren(node.content)}</p>;

    case "heading": {
      const raw = node.attrs?.level;
      const level =
        typeof raw === "number"
          ? raw
          : typeof raw === "string"
            ? Number(raw)
            : 2;
      const clamped = Math.min(
        Math.max(Number.isFinite(level) ? level : 2, 1),
        4,
      );
      const Tag = `h${clamped}` as "h1" | "h2" | "h3" | "h4";
      const id = slugifyHeading(extractText(node));
      return <Tag id={id}>{renderChildren(node.content)}</Tag>;
    }

    case "bulletList":
      return (
        <ul>
          {(node.content ?? []).map((li, i) => (
            <li key={i}>{renderChildren(li.content)}</li>
          ))}
        </ul>
      );

    case "orderedList":
      return (
        <ol>
          {(node.content ?? []).map((li, i) => (
            <li key={i}>{renderChildren(li.content)}</li>
          ))}
        </ol>
      );

    case "taskList":
      return (
        <ul className="task-list">
          {(node.content ?? []).map((li, i) => (
            <li key={i} className="task-item">
              <input
                type="checkbox"
                checked={attrBool(li.attrs, "checked")}
                readOnly
                className="mr-2 align-middle"
              />
              {renderChildren(li.content)}
            </li>
          ))}
        </ul>
      );

    case "blockquote":
      return <blockquote>{renderChildren(node.content)}</blockquote>;

    case "codeBlock":
      return (
        <pre>
          <code>{extractText(node)}</code>
        </pre>
      );

    case "horizontalRule":
      return <hr />;

    case "image": {
      // Narrow to strings first — avoids `unknown` leaking into JSX.
      const src = attrString(node.attrs, "src");
      const alt = attrString(node.attrs, "alt");
      const title = attrString(node.attrs, "title");

      if (!src) return null;

      return (
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt} loading="lazy" decoding="async" />
          {title ? (
            <figcaption className="text-xs text-[#8892a3] text-center mt-2">
              {title}
            </figcaption>
          ) : null}
        </figure>
      );
    }

    default:
      // Unknown node — render its children so text isn't silently dropped
      if (node.content) return <>{renderChildren(node.content)}</>;
      return null;
  }
}

function renderChildren(children: TiptapNode[] | undefined): ReactNode {
  if (!Array.isArray(children)) return null;
  return children.map((child, i) => {
    if (child.type === "text") return <RenderText key={i} node={child} />;
    return <RenderNode key={i} node={child} />;
  });
}

function RenderText({ node }: { node: TiptapNode }): ReactNode {
  let el: ReactNode = node.text ?? "";
  for (const mark of node.marks ?? []) {
    switch (mark.type) {
      case "bold":
        el = <strong>{el}</strong>;
        break;
      case "italic":
        el = <em>{el}</em>;
        break;
      case "strike":
        el = <s>{el}</s>;
        break;
      case "code":
        el = <code>{el}</code>;
        break;
      case "underline":
        el = <u>{el}</u>;
        break;
      case "highlight": {
        const color = attrString(mark.attrs, "color");
        el = (
          <mark style={color ? { backgroundColor: color } : undefined}>
            {el}
          </mark>
        );
        break;
      }
      case "link": {
        const href = attrString(mark.attrs, "href", "#");
        const target = attrString(mark.attrs, "target", "_blank");
        el = (
          <a href={href} target={target} rel="noopener noreferrer">
            {el}
          </a>
        );
        break;
      }
    }
  }
  return <>{el}</>;
}

/* ================= PUBLIC API ================= */
export default function TiptapRenderer({
  content,
}: {
  content: TiptapNode | string | null | undefined;
}) {
  if (!content) return null;

  // Accept JSON object or stringified JSON
  let doc: TiptapNode;
  try {
    doc = typeof content === "string" ? JSON.parse(content) : content;
  } catch {
    return null;
  }
  if (!doc || !Array.isArray(doc.content)) return null;

  return (
    <div className="tiptap-content">
      {doc.content.map((node, i) => (
        <RenderNode key={i} node={node} />
      ))}
    </div>
  );
}
