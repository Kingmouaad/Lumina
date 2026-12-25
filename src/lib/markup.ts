/**
 * Stories are plain text with a few marks, a small part of Markdown:
 *   ## Heading   ### Smaller heading   > Quote   - List   1. List
 *   **bold**   *italic*   [words](https://address)   ![what it shows](photo-key.webp "Caption")
 * The text becomes data here and React elements in components/story-body.tsx. It never becomes
 * an HTML string, so a story cannot put scripts in the page.
 */
export type Inline =
  | { type: "text"; text: string }
  | { type: "strong" | "em"; children: Inline[] }
  | { type: "link"; href: string; text: string };

export type Block =
  | { type: "p" | "h2" | "h3"; text: string }
  | { type: "quote"; text: string; by: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "photo"; key: string; alt: string; caption: string };

export const PHOTO_KEY = /^[0-9a-f-]{36}\.webp$/;
const PHOTO = /^!\[([^\]]*)\]\(([0-9a-f-]{36}\.webp)(?: "([^"]*)")?\)$/;
const BULLET = /^[-*] +/;
const NUMBER = /^\d{1,3}[.)] +/;

export function parseBlocks(source: string): Block[] {
  const lines = source.split(/\r?\n/).map((line) => line.trim());
  const blocks: Block[] = [];
  let i = 0;

  /** Takes lines for as long as they match, without the mark. */
  const take = (mark: RegExp) => {
    const taken: string[] = [];
    for (; i < lines.length && mark.test(lines[i]); i++) taken.push(lines[i].replace(mark, ""));
    return taken;
  };
  const startsBlock = (line: string) =>
    line === "" || /^#{2,3} +|^>/.test(line) || BULLET.test(line) || NUMBER.test(line) || PHOTO.test(line);

  while (i < lines.length) {
    const line = lines[i];
    const photo = PHOTO.exec(line);
    if (line === "") {
      i++;
    } else if (photo) {
      blocks.push({ type: "photo", key: photo[2], alt: photo[1], caption: photo[3] ?? "" });
      i++;
    } else if (/^#{2,3} +/.test(line)) {
      blocks.push({ type: line.startsWith("###") ? "h3" : "h2", text: line.replace(/^#+ +/, "") });
      i++;
    } else if (line.startsWith(">")) {
      const quote = take(/^> ?/);
      const by = quote.length > 1 && /^(—|--) */.test(quote.at(-1)!) ? quote.pop()!.replace(/^(—|--) */, "") : "";
      blocks.push({ type: "quote", text: quote.join("\n").trim(), by });
    } else if (BULLET.test(line)) {
      blocks.push({ type: "list", ordered: false, items: take(BULLET) });
    } else if (NUMBER.test(line)) {
      blocks.push({ type: "list", ordered: true, items: take(NUMBER) });
    } else {
      const text = [line];
      for (i++; i < lines.length && !startsBlock(lines[i]); i++) text.push(lines[i]);
      blocks.push({ type: "p", text: text.join("\n") });
    }
  }
  return blocks;
}

// The {1,n} limits keep a hostile text from making the search slow.
const INLINE = /\*\*(\S.{0,500}?)\*\*|\*(\S.{0,500}?)\*|\[([^\]\n]{1,300})\]\((https?:\/\/[^\s()]{1,500})\)/;

export function parseInline(text: string): Inline[] {
  const parts: Inline[] = [];
  let rest = text;
  for (let match = INLINE.exec(rest); match; match = INLINE.exec(rest)) {
    if (match.index > 0) parts.push({ type: "text", text: rest.slice(0, match.index) });
    const [whole, strong, em, label, href] = match;
    if (strong) parts.push({ type: "strong", children: parseInline(strong) });
    else if (em) parts.push({ type: "em", children: parseInline(em) });
    else parts.push({ type: "link", href, text: label });
    rest = rest.slice(match.index + whole.length);
  }
  if (rest) parts.push({ type: "text", text: rest });
  return parts;
}

const inlineText = (parts: Inline[]): string =>
  parts.map((part) => ("children" in part ? inlineText(part.children) : part.text)).join("");

/** The words a reader reads: no marks, no photos. */
export function plainText(source: string): string {
  return parseBlocks(source)
    .map((block) => {
      if (block.type === "photo") return "";
      return inlineText(parseInline(block.type === "list" ? block.items.join(" ") : block.text));
    })
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ");
}

export const photoKeysIn = (source: string): string[] =>
  parseBlocks(source).flatMap((block) => (block.type === "photo" ? [block.key] : []));

export const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
export const minutesToRead = (words: number) => Math.max(1, Math.round(words / 220));

/** A photo as one line of story text. Marks that would end the line early are taken out. */
export const photoLine = (key: string, alt: string, caption: string) =>
  `![${alt.replace(/[\][\n]/g, " ").trim()}](${key}${caption.trim() ? ` "${caption.replace(/["\n]/g, "'").trim()}"` : ""})`;
