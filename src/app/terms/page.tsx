import type { Metadata } from "next";
import { TextPage } from "@/components/text-page";

export const metadata: Metadata = { title: "Terms" };

export default function Terms() {
  return (
    <TextPage title="Terms">
      <h2>Your stories stay yours</h2>
      <p>You own what you write. By publishing it here you let Lumina show it to readers. That ends when you delete it.</p>
      <h2>What you may not publish</h2>
      <p>Work you have no right to use, harmful software, and anything that attacks or threatens people.</p>
      <h2>No promises</h2>
      <p>Lumina is a student project. It can change or stop, so keep a copy of what matters to you.</p>
    </TextPage>
  );
}
