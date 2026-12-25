import type { Metadata } from "next";
import { TextPage } from "@/components/text-page";

export const metadata: Metadata = { title: "Guidelines" };

export default function Guidelines() {
  return (
    <TextPage title="Guidelines">
      <h2>Write your own words</h2>
      <p>Publish work that is yours. When you use someone else’s idea or words, say whose they are and link to them.</p>
      <h2>Be kind in the comments</h2>
      <p>Disagree with the idea, not the person. Insults, hate and spam are not welcome here.</p>
      <h2>Use photos you may use</h2>
      <p>Take them yourself, or make sure their owner allows it. Name the photographer in the caption.</p>
    </TextPage>
  );
}
