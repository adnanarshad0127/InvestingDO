import { Fragment, cloneElement, isValidElement, type CSSProperties, type ReactElement, type ReactNode } from "react";
import { Accent } from "@/components/fx-text";

type Counter = { n: number };

function wordCount(node: ReactNode): number {
  if (typeof node === "string" || typeof node === "number") return String(node).split(/\s+/).filter(Boolean).length;
  if (Array.isArray(node)) return node.reduce((sum: number, child: ReactNode) => sum + wordCount(child), 0);
  if (isValidElement(node)) return wordCount((node.props as { children?: ReactNode }).children);
  return 0;
}

/**
 * Cuts a heading's text into words so each can rise out of its own mask one after another, like the home hero lines (the
 * .fx-m and .fx-w rules in globals.css; the heading carries data-fx="words"). The text stays real text in the same order, with the same spaces, so wrapping, reading order,
 * search engines and screen readers are unchanged.
 *   - Plain text, fragments (<>...</>) and nested elements such as <span id="..."> are split word by word.
 *   - A highlighted phrase (<Accent>) is kept whole, because its gradient runs across the entire phrase. It fades and
 *     sharpens in on the same beat (.fx-ws), without moving.
 *   - Anything else (an unknown component) is left exactly as it is.
 */
export function splitWords(node: ReactNode, counter: Counter = { n: 0 }): ReactNode {
  if (typeof node === "string" || typeof node === "number") {
    return String(node)
      .split(/(\s+)/)
      .map((part, i) => {
        if (part === "") return null;
        if (/^\s+$/.test(part)) return part;
        return (
          <span key={i} className="fx-m" style={{ "--i": counter.n++ } as CSSProperties}>
            <span className="fx-w">{part}</span>
          </span>
        );
      });
  }
  if (Array.isArray(node)) {
    return node.map((child: ReactNode, i: number) => <Fragment key={i}>{splitWords(child, counter)}</Fragment>);
  }
  if (isValidElement(node)) {
    const el = node as ReactElement<{ children?: ReactNode; className?: string }>;
    const isAccent = el.type === Accent || (typeof el.props.className === "string" && el.props.className.includes("fx-accent"));
    if (isAccent) {
      const first = counter.n;
      counter.n += wordCount(el.props.children);
      return (
        <span className="fx-ws" style={{ "--i": first } as CSSProperties}>
          {el}
        </span>
      );
    }
    if (el.type === Fragment) return <Fragment>{splitWords(el.props.children, counter)}</Fragment>;
    if (typeof el.type === "string") return cloneElement(el, undefined, splitWords(el.props.children, counter));
    return el;
  }
  return node;
}
