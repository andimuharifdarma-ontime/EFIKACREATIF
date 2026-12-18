"use client";

import type { ReactNode } from "react";

/**
 * 100% XSS-safe pure-React renderer for Efika AI replies:
 * - Zero `dangerouslySetInnerHTML`, zero raw HTML execution
 * - Cleanly formats **bold**, *italic*, `inline code`, bullet lists, and numbered lists
 */
function renderInline(line: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${idx++}`} className="font-semibold text-[var(--pub-ink)]">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push(
        <em key={`${keyPrefix}-i-${idx++}`} className="italic text-[var(--pub-secondary)]">
          {token.slice(1, -1)}
        </em>,
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={`${keyPrefix}-c-${idx++}`}
          className="rounded bg-[var(--pub-surface)] px-1.5 py-0.5 text-[12.5px] font-medium text-[var(--pub-ink)] border border-[var(--pub-border)]"
        >
          {token.slice(1, -1)}
        </code>,
      );
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    nodes.push(line.slice(lastIndex));
  }

  return nodes;
}

type Block =
  | { type: "p"; lines: string[] }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] };

function parseBlocks(text: string): Block[] {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const bulletMatch = line.match(/^(?:[-*•])\s+(.+)$/);
    if (bulletMatch) {
      const prev = blocks[blocks.length - 1];
      if (prev && prev.type === "ul") {
        prev.items.push(bulletMatch[1]);
      } else {
        blocks.push({ type: "ul", items: [bulletMatch[1]] });
      }
      continue;
    }

    const numMatch = line.match(/^\d+[.)]\s+(.+)$/);
    if (numMatch) {
      const prev = blocks[blocks.length - 1];
      if (prev && prev.type === "ol") {
        prev.items.push(numMatch[1]);
      } else {
        blocks.push({ type: "ol", items: [numMatch[1]] });
      }
      continue;
    }

    const cleanHeading = line.replace(/^#{1,4}\s+/, "");
    const prev = blocks[blocks.length - 1];
    if (prev && prev.type === "p") {
      prev.lines.push(cleanHeading);
    } else {
      blocks.push({ type: "p", lines: [cleanHeading] });
    }
  }

  return blocks;
}

export function AiFormattedText({ text }: { text: string }) {
  const blocks = parseBlocks(text);

  return (
    <div className="space-y-2.5 text-[14px] leading-[1.6] text-[var(--pub-ink)]">
      {blocks.map((block, bIdx) => {
        if (block.type === "ul") {
          return (
            <ul key={`ul-${bIdx}`} className="space-y-1.5 pl-1">
              {block.items.map((item, iIdx) => (
                <li key={`uli-${bIdx}-${iIdx}`} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff4632]"
                  />
                  <span>{renderInline(item, `ul-${bIdx}-${iIdx}`)}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === "ol") {
          return (
            <ol key={`ol-${bIdx}`} className="space-y-1.5 pl-1">
              {block.items.map((item, iIdx) => (
                <li key={`oli-${bIdx}-${iIdx}`} className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--pub-coral-soft)] text-[11.5px] font-bold text-[#ff4632] tabular-nums">
                    {iIdx + 1}
                  </span>
                  <span>{renderInline(item, `ol-${bIdx}-${iIdx}`)}</span>
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={`p-${bIdx}`} className="space-y-1">
            {block.lines.map((line, lIdx) => (
              <span key={`pl-${bIdx}-${lIdx}`} className="block">
                {renderInline(line, `p-${bIdx}-${lIdx}`)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
