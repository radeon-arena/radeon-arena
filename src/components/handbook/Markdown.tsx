"use client";

// Markdown for answers: GFM (tables, lists), code blocks with a copy button, and the reference
// markers [n] the model writes, shown as small buttons that open the matching source.
// Raw HTML in an answer is not rendered (react-markdown default), links open in a new tab.
import { useState, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Lang } from "@/lib/i18n";
import { IconCheck, IconCopy } from "./icons";

type HastNode = { type?: string; value?: string; tagName?: string; properties?: Record<string, unknown>; children?: HastNode[] };

function textOf(node: HastNode | undefined): string {
  if (!node) return "";
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(textOf).join("");
}

function CodeBlock({ code, language, lang, children }: { code: string; language: string; lang: Lang; children: ReactNode }) {
  const [copied, setCopied] = useState(false);
  const zh = lang === "zh";
  return (
    <div className="hb-code">
      <div className="hb-code-bar">
        <span>{language || (zh ? "代码" : "code")}</span>
        <button
          type="button"
          onClick={() =>
            navigator.clipboard?.writeText(code.replace(/\n$/, "")).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            })
          }
          className="hb-code-copy"
          aria-label={zh ? "复制代码" : "Copy code"}
        >
          {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
          <span>{copied ? (zh ? "已复制" : "Copied") : zh ? "复制" : "Copy"}</span>
        </button>
      </div>
      <pre className="thin-scroll">{children}</pre>
    </div>
  );
}

export function Markdown({ text, lang, onCite, streaming = false }: { text: string; lang: Lang; onCite: (n: number) => void; streaming?: boolean }) {
  const zh = lang === "zh";
  const components: Components = {
    a({ href, children }) {
      if (href?.startsWith("#ref-")) {
        const n = Number(href.slice(5));
        return (
          <button
            type="button"
            className="hb-cite"
            onClick={() => onCite(n)}
            aria-label={zh ? `查看资料 ${n}` : `Show source ${n}`}
          >
            {n}
          </button>
        );
      }
      return (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      );
    },
    pre({ node, children }) {
      const code = (node?.children?.[0] ?? undefined) as HastNode | undefined;
      const classes = (code?.properties?.className as string[] | undefined) ?? [];
      const language = classes.find((c) => c.startsWith("language-"))?.slice(9) ?? "";
      return (
        <CodeBlock code={textOf(code)} language={language} lang={lang}>
          {children}
        </CodeBlock>
      );
    },
    table({ children }) {
      return (
        <div className="hb-table thin-scroll">
          <table>{children}</table>
        </div>
      );
    },
  };
  return (
    <div className={streaming ? "hb-prose hb-streaming" : "hb-prose"}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {text}
      </ReactMarkdown>
    </div>
  );
}

/**
 * The answer as shown: the closing "参考：[1][3]" / "References: [1]" line is taken out (the sources
 * are listed under the answer instead) and the [n] markers outside code become #ref-n links.
 * Returns the text and the reference numbers the answer cites.
 */
export function prepareAnswer(content: string, refCount: number): { text: string; cited: number[] } {
  const cited = new Set<number>();
  const kept: string[] = [];
  for (const line of content.split("\n")) {
    const m = line.match(/^\s*(?:\*\*)?(参考资料|参考|References?|Sources?)(?:\*\*)?\s*[:：]\s*(.*)$/i);
    if (m && /\[\s*\d+/.test(m[2])) {
      for (const x of m[2].matchAll(/\d+/g)) cited.add(Number(x[0]));
      continue;
    }
    kept.push(line);
  }
  let text = kept.join("\n").trimEnd();
  // Leave code alone: split on fenced blocks (an unclosed fence runs to the end) and inline code.
  const parts = text.split(/(```[\s\S]*?(?:```|$)|`[^`\n]*`)/g);
  text = parts
    .map((part, i) =>
      i % 2 === 1
        ? part
        : part.replace(/\[(\d{1,2})\](?!\()/g, (all, n: string) => {
            const k = Number(n);
            if (k < 1 || k > refCount) return all;
            cited.add(k);
            return `[${k}](#ref-${k})`;
          }),
    )
    .join("");
  return { text, cited: [...cited].filter((k) => k >= 1 && k <= refCount).sort((a, b) => a - b) };
}
