import type { Metadata } from "next";
import { TextPage } from "@/components/text-page";

export const metadata: Metadata = { title: "Help" };

const MARKS = [
  ["## Heading", "A heading"],
  ["### Heading", "A smaller heading"],
  ["> Words", "A quote. Start its last line with > — and a name to say who said it"],
  ["- Words", "A list"],
  ["1. Words", "A list with numbers"],
  ["**words**", "Bold"],
  ["*words*", "Italic"],
  ["[words](https://…)", "A link"],
];

export default function Help() {
  return (
    <TextPage title="Help">
      <h2>Writing a story</h2>
      <p>Press Write, give the story a title and choose a topic. Lumina saves a draft as you type, and only you can see it until you press Publish.</p>
      <p>You can change a published story at any time. Readers see the changes when you press Update story.</p>
      <h2>Formatting</h2>
      <p>The buttons above the text add these marks for you. You can also type them at the start of a line, or around words.</p>
      <table className="mb-8 w-full text-start font-sans text-base font-light">
        <thead className="sr-only"><tr><th>What you type</th><th>What readers see</th></tr></thead>
        <tbody>
          {MARKS.map(([mark, meaning]) => (
            <tr key={mark} className="border-b border-line align-top">
              <td className="py-3 pe-5"><code className="font-mono text-[15px]">{mark}</code></td>
              <td className="py-3">{meaning}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>Arabic text goes from right to left by itself. You can mix it with other languages, one paragraph after the other.</p>
      <h2>Taking a story down</h2>
      <p>Open Your stories from the menu under your picture. Unpublish turns a story back into a draft. Delete removes it for good, with its photos and comments.</p>
      <h2>Your account</h2>
      <p>Change your name, photo and bio in Your profile. You can delete your account there too.</p>
      <p>Lumina sends no email yet, so a lost password cannot be reset. Keep it somewhere safe.</p>
    </TextPage>
  );
}
