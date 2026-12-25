import type { Metadata } from "next";
import { TextPage } from "@/components/text-page";

export const metadata: Metadata = { title: "Privacy" };

export default function Privacy() {
  return (
    <TextPage title="Privacy">
      <h2>What Lumina keeps</h2>
      <p>Your name, your email address and a scrambled form of your password. The stories, photos, comments and likes you add. For each sign-in, the network address and the browser it came from.</p>
      <p>Lumina also keeps network addresses for a short time to count views once and to stop people who try too many passwords.</p>
      <h2>Who can see it</h2>
      <p>Everyone can see your name, photo, bio, published stories, comments and the number of likes. Only you can see your email address and your drafts.</p>
      <h2>Photos</h2>
      <p>Hidden details inside a photo file, such as the place where it was taken, are removed when you upload it.</p>
      <h2>Cookies</h2>
      <p>One cookie, to keep you signed in. There are no adverts and nobody follows you to other sites.</p>
      <h2>Deleting</h2>
      <p>You can delete a story, a comment or your whole account yourself. It is removed at once. A copy of a photo can stay on a delivery server for up to a day.</p>
    </TextPage>
  );
}
