"use client";

import { useState, useTransition } from "react";
import { updatePortrait, updateProfile } from "@/actions/profile";
import { authClient } from "@/lib/auth-client";
import { MAX_BIO, MAX_NAME } from "@/lib/limits";
import { photoForm } from "@/lib/shrink-photo";
import { Avatar } from "./avatar";
import { Dialog } from "./dialog";

type Message = { ok: boolean; text: string } | null;

const Status = ({ message }: { message: Message }) => (
  <p role="status" className={`mt-3 min-h-6 ${message?.ok === false ? "text-bad" : ""}`}>{message?.text}</p>
);

export function ProfileForm({ name, bio, image, email }: { name: string; bio: string; image: string | null; email: string }) {
  const [photoMessage, setPhotoMessage] = useState<Message>(null);
  const [message, setMessage] = useState<Message>(null);
  const [photoBusy, startPhoto] = useTransition();
  const [busy, startSave] = useTransition();
  const [deleting, setDeleting] = useState(false);

  const changePhoto = (file: File | null) =>
    startPhoto(async () => {
      try {
        const result = await updatePortrait(file ? await photoForm(file) : new FormData());
        setPhotoMessage(result.ok ? { ok: true, text: file ? "Photo saved." : "Photo removed." } : { ok: false, text: result.error });
      } catch (error) {
        setPhotoMessage({ ok: false, text: error instanceof Error && error.message ? error.message : "Could not save the photo." });
      }
    });

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startSave(async () => {
      const result = await updateProfile({ name: String(form.get("name")), bio: String(form.get("bio")) }).catch(() => null);
      setMessage(result?.ok ? { ok: true, text: "Saved." } : { ok: false, text: result?.error ?? "Could not save. Try again." });
    });
  }

  return (
    <div className="mt-12 grid gap-x-16 gap-y-12 lg:grid-cols-[260px_minmax(0,560px)]">
      <section aria-label="Photo">
        <Avatar name={name} image={image} size={168} />
        <div className="mt-5 flex flex-wrap gap-3">
          <label className="btn btn-line has-focus-visible:outline-3 has-focus-visible:outline-link">
            {photoBusy ? "Saving…" : image ? "Change photo" : "Add a photo"}
            <input
              type="file" accept="image/jpeg,image/png,image/webp" disabled={photoBusy} className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = ""; // choosing the same file again should work
                if (file) changePhoto(file);
              }}
            />
          </label>
          {image && <button type="button" disabled={photoBusy} onClick={() => changePhoto(null)} className="btn btn-line">Remove</button>}
        </div>
        <Status message={photoMessage} />
      </section>

      <div>
        <form onSubmit={save}>
          <label htmlFor="name" className="label">Name</label>
          <input id="name" name="name" dir="auto" required maxLength={MAX_NAME} defaultValue={name} autoComplete="name" className="input" />
          <label htmlFor="bio" className="label mt-6">About you</label>
          <textarea id="bio" name="bio" dir="auto" rows={4} maxLength={MAX_BIO} defaultValue={bio} aria-describedby="bio-hint" className="input" />
          <p id="bio-hint" className="hint">One or two sentences, up to {MAX_BIO} characters.</p>
          <p className="mt-6"><span className="label mb-0">Email</span>{email}</p>
          <p className="hint">Only you can see it. It cannot be changed yet.</p>
          <button disabled={busy} className="btn btn-main mt-7">{busy ? "Saving…" : "Save profile"}</button>
          <Status message={message} />
        </form>

        <section className="mt-12 border-t border-line pt-8">
          <h2 className="title text-[30px]">Delete your account</h2>
          <p className="mt-2">Your stories, photos, likes and comments are deleted with it. This cannot be undone.</p>
          <button type="button" onClick={() => setDeleting(true)} className="btn btn-line mt-5 text-bad">Delete my account</button>
        </section>
      </div>
      {deleting && <DeleteAccount onClose={() => setDeleting(false)} />}
    </div>
  );
}

function DeleteAccount({ onClose }: { onClose: () => void }) {
  const [error, setError] = useState("");
  const [busy, startTransition] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password"));
    startTransition(async () => {
      const result = await authClient.deleteUser({ password }).catch(() => null);
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load drops everything the account left in memory
      if (result && !result.error) return window.location.assign("/");
      setError(result?.error?.status === 429 ? "Too many tries. Wait a few minutes." : (result?.error?.message ?? "Could not delete the account. Try again."));
    });
  }

  return (
    <Dialog title="Delete your account?" onClose={onClose}>
      <form method="post" onSubmit={submit} className="mt-4">
        <label htmlFor="confirm-password" className="label">Enter your password to confirm</label>
        <input id="confirm-password" name="password" type="password" required autoComplete="current-password" className="input" />
        {error && <p role="alert" className="mt-3 text-bad">{error}</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="btn btn-line" onClick={onClose}>Keep my account</button>
          <button className="btn btn-bad" disabled={busy}>{busy ? "Deleting…" : "Delete everything"}</button>
        </div>
      </form>
    </Dialog>
  );
}
