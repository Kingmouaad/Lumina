import type { Metadata } from "next";
import Link from "next/link";
import { TextPage } from "@/components/text-page";

export const metadata: Metadata = { title: "About" };

export default function About() {
  return (
    <TextPage title="About Lumina">
      <p>Lumina is a place to read and write stories about food, faith, places and everyday life, most of them from Algeria and its neighbours.</p>
      <p>In Latin, <em>lumina</em> means lights, and also windows. That is what a story is for, and it is what the logo shows: a window, and the light it throws on the floor.</p>
      <p>Anyone can read. With an account you can write, like and comment. There are no adverts.</p>
      <p>Lumina is a personal project by Mouaad Benmalti, a student in Mostaganem.</p>
      <p><Link href="/write">Write a story</Link></p>
    </TextPage>
  );
}
