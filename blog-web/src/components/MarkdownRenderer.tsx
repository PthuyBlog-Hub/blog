"use client";

import React, { useState } from "react";

// ponytail: lightweight zero-dep markdown renderer; upgrade to react-markdown + rehype-highlight when npm online
interface MarkdownProps {
  content: string;
}

export default function MarkdownRenderer({ content }: MarkdownProps) {
  if (!content) return null;

  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced Code Block
    if (line.trim().startsWith("```")) {
      const lang = line.trim().slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      elements.push(
        <CodeBlock key={elements.length} code={codeLines.join("\n")} lang={lang} />
      );
      continue;
    }

    // Headings
    if (line.startsWith("# ")) {
      elements.push(
        <h1 key={elements.length} className="text-2xl sm:text-3xl font-bold text-neutral-900 mt-8 mb-4 border-b border-neutral-200 pb-2">
          {renderInline(line.slice(2))}
        </h1>
      );
      i++;
      continue;
    }
    if (line.startsWith("## ")) {
      elements.push(
        <h2 key={elements.length} className="text-xl sm:text-2xl font-bold text-neutral-900 mt-6 mb-3">
          {renderInline(line.slice(3))}
        </h2>
      );
      i++;
      continue;
    }
    if (line.startsWith("### ")) {
      elements.push(
        <h3 key={elements.length} className="text-lg sm:text-xl font-semibold text-neutral-900 mt-5 mb-2">
          {renderInline(line.slice(4))}
        </h3>
      );
      i++;
      continue;
    }
    if (line.startsWith("#### ")) {
      elements.push(
        <h4 key={elements.length} className="text-base sm:text-lg font-semibold text-neutral-900 mt-4 mb-2">
          {renderInline(line.slice(5))}
        </h4>
      );
      i++;
      continue;
    }

    // Horizontal Rule
    if (/^(\-\-\-|\*\*\*|___)$/.test(line.trim())) {
      elements.push(<hr key={elements.length} className="my-8 border-neutral-200" />);
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith("> ")) {
        quoteLines.push(lines[i].slice(2));
        i++;
      }
      elements.push(
        <blockquote key={elements.length} className="border-l-4 border-blue-500 bg-blue-50/40 pl-4 py-2 my-4 italic text-neutral-700 rounded-r">
          {quoteLines.map((ql, idx) => (
            <p key={idx}>{renderInline(ql)}</p>
          ))}
        </blockquote>
      );
      continue;
    }

    // Unordered List
    if (/^[\*\-]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[\*\-]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^[\*\-]\s+/, ""));
        i++;
      }
      elements.push(
        <ul key={elements.length} className="list-disc list-inside space-y-1.5 my-4 text-neutral-700 pl-2">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">{renderInline(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered List
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ""));
        i++;
      }
      elements.push(
        <ol key={elements.length} className="list-decimal list-inside space-y-1.5 my-4 text-neutral-700 pl-2">
          {items.map((item, idx) => (
            <li key={idx} className="leading-relaxed">{renderInline(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Image: ![alt](url)
    const imgMatch = line.trim().match(/^!\[([^\]]*)\]\(([^\)]+)\)$/);
    if (imgMatch) {
      const [, alt, src] = imgMatch;
      elements.push(
        <figure key={elements.length} className="my-6">
          <img src={src} alt={alt} className="w-full rounded-xl border border-neutral-200 object-cover max-h-[500px]" />
          {alt && <figcaption className="text-center text-xs text-neutral-500 mt-2">{alt}</figcaption>}
        </figure>
      );
      i++;
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Paragraph
    const paragraphLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].startsWith("#") &&
      !lines[i].startsWith("> ") &&
      !/^[\*\-]\s+/.test(lines[i]) &&
      !/^\d+\.\s+/.test(lines[i]) &&
      !/^(\-\-\-|\*\*\*|___)$/.test(lines[i].trim()) &&
      !lines[i].trim().match(/^!\[([^\]]*)\]\(([^\)]+)\)$/)
    ) {
      paragraphLines.push(lines[i]);
      i++;
    }

    elements.push(
      <p key={elements.length} className="my-3 text-neutral-700 leading-relaxed">
        {renderInline(paragraphLines.join(" "))}
      </p>
    );
  }

  return <div className="markdown-body">{elements}</div>;
}

function CodeBlock({ code, lang }: { code: string; lang?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group my-4 rounded-xl overflow-hidden bg-neutral-900 border border-neutral-800">
      <div className="flex items-center justify-between px-4 py-2 bg-neutral-800/80 border-b border-neutral-700/60 text-xs text-neutral-400">
        <span className="font-mono uppercase font-semibold">{lang || "text"}</span>
        <button
          onClick={handleCopy}
          type="button"
          className="hover:text-white transition-colors cursor-pointer px-2 py-0.5 rounded bg-neutral-700/50 hover:bg-neutral-700"
        >
          {copied ? "Đã sao chép!" : "Sao chép"}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-sm text-neutral-100 font-mono leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderInline(text: string): React.ReactNode {
  // Regex to match code, link, bold, italic
  const parts: React.ReactNode[] = [];
  let remaining = text;
  let key = 0;

  while (remaining.length > 0) {
    // Inline code: `code`
    const codeMatch = remaining.match(/^(`([^`]+)`)/);
    if (codeMatch) {
      parts.push(
        <code key={key++} className="bg-neutral-100 text-rose-600 px-1.5 py-0.5 rounded text-xs font-mono border border-neutral-200">
          {codeMatch[2]}
        </code>
      );
      remaining = remaining.slice(codeMatch[1].length);
      continue;
    }

    // Link: [text](url)
    const linkMatch = remaining.match(/^(\[([^\]]+)\]\(([^\)]+)\))/);
    if (linkMatch) {
      parts.push(
        <a
          key={key++}
          href={linkMatch[3]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:text-blue-800 underline underline-offset-2"
        >
          {linkMatch[2]}
        </a>
      );
      remaining = remaining.slice(linkMatch[1].length);
      continue;
    }

    // Bold: **text**
    const boldMatch = remaining.match(/^(\*\*([^\*]+)\*\*)/);
    if (boldMatch) {
      parts.push(<strong key={key++} className="font-semibold text-neutral-900">{boldMatch[2]}</strong>);
      remaining = remaining.slice(boldMatch[1].length);
      continue;
    }

    // Italic: *text*
    const italicMatch = remaining.match(/^(\*([^\*]+)\*)/);
    if (italicMatch) {
      parts.push(<em key={key++} className="italic">{italicMatch[2]}</em>);
      remaining = remaining.slice(italicMatch[1].length);
      continue;
    }

    // Regular char
    const nextSpecial = remaining.search(/[`\[\*]/);
    if (nextSpecial === -1) {
      parts.push(remaining);
      break;
    } else if (nextSpecial === 0) {
      parts.push(remaining[0]);
      remaining = remaining.slice(1);
    } else {
      parts.push(remaining.slice(0, nextSpecial));
      remaining = remaining.slice(nextSpecial);
    }
  }

  return parts;
}
