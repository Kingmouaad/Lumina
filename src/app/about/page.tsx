import type { Metadata } from "next";
import Link from "next/link";
import { TextPage } from "@/components/text-page";

export const metadata: Metadata = { title: "About" };

export default function About() {
  return (
    <TextPage title="About Lumina">
      <p>Lumina is a place to read and write stories about food, faith, places and everyday life, most of them from Algeria and its neighbours.</p>
      <p>The name means light. Each topic has the colour of the sky at one hour: Deen before dawn, Life in the morning, Food at noon, Ideas in the afternoon shade, Travel at dusk.</p>
      <p>Anyone can read. With an account you can write, like and comment. There are no adverts.</p>
      <p>Lumina is a personal project by Mouaad Benmalti, a student in Mostaganem.</p>
      <p><Link href="/write">Write a story</Link></p>
    </TextPage>
  );
}
