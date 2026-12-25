import Image from "next/image";
import { parseBlocks, parseInline, type Block, type Inline } from "@/lib/markup";
import { langOf } from "./story";

export type PhotoSize = { key: string; width: number; height: number };

const inline = (parts: Inline[]): React.ReactNode =>
  parts.map((part, i) => {
    if (part.type === "text") return part.text;
    if (part.type === "link") return <a key={i} href={part.href} rel="nofollow ugc">{part.text}</a>;
    const Tag = part.type;
    return <Tag key={i}>{inline(part.children)}</Tag>;
  });

/** Each block finds its own direction, so Arabic and Latin paragraphs can follow each other. */
function StoryBlock({ block, photos }: { block: Block; photos: PhotoSize[] }) {
  if (block.type === "photo") {
    const photo = photos.find((photo) => photo.key === block.key);
    if (!photo) return null;
    return (
      <figure>
        <div className="photo">
          <Image src={`/media/${photo.key}`} alt={block.alt} width={photo.width} height={photo.height} sizes="(min-width: 1024px) 800px, 100vw" className="w-full" />
        </div>
        {block.caption && <figcaption dir="auto">{block.caption}</figcaption>}
      </figure>
    );
  }
  if (block.type === "list") {
    const List = block.ordered ? "ol" : "ul";
    return (
      <List dir="auto" lang={langOf(block.items[0])}>
        {block.items.map((item, i) => <li key={i}>{inline(parseInline(item))}</li>)}
      </List>
    );
  }
  const text = inline(parseInline(block.text));
  const lang = langOf(block.text);
  if (block.type === "quote") {
    return <blockquote dir="auto" lang={lang}>{text}{block.by && <footer>{block.by}</footer>}</blockquote>;
  }
  const Tag = block.type;
  return <Tag dir="auto" lang={lang}>{text}</Tag>;
}

export function StoryBody({ body, photos, short }: { body: string; photos: PhotoSize[]; short: boolean }) {
  return (
    <div className={`story ${short ? "story-short" : ""}`}>
      {parseBlocks(body).map((block, i) => <StoryBlock key={i} block={block} photos={photos} />)}
    </div>
  );
}
