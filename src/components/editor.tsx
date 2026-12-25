"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { saveStory, uploadPhoto } from "@/actions/stories";
import { MAX_ALT, MAX_CAPTION, MAX_TITLE, SHORT } from "@/lib/limits";
import { countWords, minutesToRead, photoLine, plainText } from "@/lib/markup";
import type { StoryInput } from "@/lib/schemas";
import { photoForm } from "@/lib/shrink-photo";
import { TOPICS } from "@/lib/topics";
import { Dialog } from "./dialog";
import { StoryTitle } from "./story";
import { StoryBody, type PhotoSize } from "./story-body";

const AUTOSAVE_MS = 1500;
type SaveState = "new" | "saved" | "waiting" | "saving" | "error";

const PhotoInput = ({ disabled, onPick }: { disabled: boolean; onPick: (file: File | undefined) => void }) => (
  <input
    type="file" accept="image/jpeg,image/png,image/webp" disabled={disabled} className="sr-only"
    onChange={(event) => {
      onPick(event.target.files?.[0]);
      event.target.value = ""; // choosing the same file again should work
    }}
  />
);

export function Editor({ id: firstId, story: firstStory, published, photos: firstPhotos }: {
  id: string | null;
  story: StoryInput;
  published: boolean;
  photos: PhotoSize[];
}) {
  const router = useRouter();
  const [story, setStory] = useState(firstStory);
  const [photos, setPhotos] = useState(firstPhotos);
  const [state, setState] = useState<SaveState>(firstId ? "saved" : "new");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [placing, setPlacing] = useState<PhotoSize | null>(null);
  const text = useRef<HTMLTextAreaElement>(null);

  // Saves read these when they start, so a slow save never sends old words.
  const latest = useRef(firstStory);
  const id = useRef(firstId);
  const saved = useRef(firstStory);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const change = (part: Partial<StoryInput>) => {
    latest.current = { ...latest.current, ...part };
    setStory(latest.current);
    setState("waiting");
  };

  /** One save at a time. Two first saves at once would make two stories. */
  const save = useCallback((publish: boolean): Promise<boolean> => {
    const run = async () => {
      const sending = latest.current;
      if (!publish && sending === saved.current) return true;
      setState("saving");
      setError("");
      const result = await saveStory(id.current, sending, publish).catch(() => null);
      if (!result?.ok) {
        setState("error");
        setError(result?.error ?? "Could not save. Your words are still here. Check your connection.");
        return false;
      }
      saved.current = sending;
      if (!id.current) {
        id.current = result.data;
        window.history.replaceState(null, "", `/write/${result.data}`);
      }
      setState(latest.current === sending ? "saved" : "waiting");
      return true;
    };
    const next = queue.current.then(run, run);
    queue.current = next;
    return next;
  }, []);

  // Drafts save themselves. A published story changes only when its writer says so.
  useEffect(() => {
    if (published || state !== "waiting" || !(story.title.trim() || story.body.trim() || story.coverKey)) return;
    const timer = setTimeout(() => save(false), AUTOSAVE_MS);
    return () => clearTimeout(timer);
  }, [story, state, published, save]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (latest.current !== saved.current) event.preventDefault();
    };
    // Links inside the site do not reload the page, so the browser does not ask for them.
    const ask = (event: MouseEvent) => {
      if (!published || latest.current === saved.current || !(event.target as Element).closest("a:not([target])")) return;
      if (!window.confirm("Leave without updating the story? Your changes will be lost.")) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", ask, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", ask, true);
      // Leaving before the timer ran: save the last words of a draft.
      const { title, body, coverKey } = latest.current;
      if (!published && (id.current || title.trim() || body.trim() || coverKey)) save(false);
    };
  }, [published, save]);

  async function publish() {
    setLeaving(true);
    if (await save(true)) router.push(`/post/${id.current}`);
    else setLeaving(false);
  }

  async function upload(file: File | undefined, then: (photo: PhotoSize) => void) {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const result = await uploadPhoto(await photoForm(file));
      if (!result.ok) throw new Error(result.error);
      setPhotos((all) => [...all, result.data]);
      then(result.data);
    } catch (error) {
      setError(error instanceof Error && error.message ? error.message : "Could not upload the photo.");
    } finally {
      setUploading(false);
    }
  }

  // execCommand is old, but it is the only way to type into a field and keep Ctrl+Z working.
  const type = (words: string) => {
    text.current!.focus();
    document.execCommand("insertText", false, words);
  };
  const around = (before: string, after: string, example: string) => {
    const { value, selectionStart, selectionEnd } = text.current!;
    const words = value.slice(selectionStart, selectionEnd) || example;
    type(before + words + after);
    const start = selectionStart + before.length;
    text.current!.setSelectionRange(start, start + words.length);
  };
  const lines = (mark: string) => {
    const field = text.current!;
    const start = field.value.lastIndexOf("\n", field.selectionStart - 1) + 1;
    field.setSelectionRange(start, field.selectionEnd);
    type(field.value.slice(start, field.selectionEnd).split("\n").map((line) => mark + line).join("\n"));
  };
  const placePhoto = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const line = photoLine(placing!.key, String(form.get("alt")), String(form.get("caption")));
    setPlacing(null);
    // After the dialog has closed and given the focus back.
    setTimeout(() => {
      const { value, selectionStart } = text.current!;
      const before = value.slice(0, selectionStart);
      type(`${before === "" || before.endsWith("\n\n") ? "" : "\n\n"}${line}\n\n`);
    });
  };

  const words = countWords(plainText(story.body));
  const tool = "min-h-11 px-1.5 text-[15px] sm:px-2.5 hover:text-link hover:underline hover:underline-offset-4 disabled:opacity-50";
  const cover = photos.find((photo) => photo.key === story.coverKey);
  const status = uploading ? "Uploading the photo…"
    : state === "saving" ? "Saving…"
      : state === "waiting" ? (published ? "Changes are not online yet" : "Not saved yet")
        : state === "error" ? "Not saved" : state === "new" ? "New story" : "Saved";
  const setCover = (photo: PhotoSize) => change({ coverKey: photo.key, coverAlt: "", coverCaption: "" });

  return (
    <div data-topic={story.topic}>
      <h1 className="sr-only">Write a story</h1>
      {/* The page already has the sky of the chosen topic, as readers will see it. */}
      <div className="field pb-10 md:pb-14">
        <div className="wrap pt-6">
          <fieldset className="flex flex-wrap items-center gap-x-1 gap-y-1 max-sm:-mx-2 sm:gap-x-2">
            <legend className="sr-only">Topic</legend>
            {TOPICS.map(({ slug, name }) => (
              <label key={slug} className="flex min-h-11 items-center px-2 text-[15px] underline-offset-4 sm:px-3 hover:underline has-checked:bg-on-field has-checked:font-medium has-checked:text-field has-focus-visible:outline-3">
                <input type="radio" name="topic" checked={story.topic === slug} onChange={() => change({ topic: slug })} className="sr-only" />
                {name}
              </label>
            ))}
          </fieldset>
          <div className="mt-8 md:mt-12">
            {preview ? (
              <p dir="auto" className="title max-w-[17ch] text-[clamp(40px,7vw,104px)]"><StoryTitle title={story.title || "Untitled"} /></p>
            ) : (
              <textarea
                aria-label="Title" dir="auto" rows={1} maxLength={MAX_TITLE} value={story.title} placeholder="Title"
                onChange={(event) => change({ title: event.target.value.replace(/\n/g, " ") })}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                  event.preventDefault();
                  text.current?.focus();
                }}
                className="title field-sizing-content block w-full resize-none bg-transparent text-[clamp(40px,7vw,104px)] placeholder:text-current placeholder:opacity-60"
              />
            )}
          </div>
        </div>
      </div>

      <div className="sticky top-0 z-20 border-b border-line bg-white">
        <div className="wrap flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5">
          <p role="status" className="me-auto text-[15px]">{status}</p>
          <button type="button" aria-pressed={preview} onClick={() => setPreview(!preview)} className="btn btn-line">{preview ? "Edit" : "Preview"}</button>
          <button type="button" disabled={leaving || uploading} onClick={publish} className="btn btn-main">
            {leaving ? "Publishing…" : published ? "Update story" : "Publish"}
          </button>
          {error && <p role="alert" className="w-full pb-1 text-bad">{error}</p>}
        </div>
      </div>

      <div className="wrap pt-8 md:pt-12">
        <div className="mx-auto max-w-[690px]">
          {cover ? (
            <figure className="mb-10">
              <div className="photo aspect-[16/9]">
                <Image src={`/media/${cover.key}`} alt={story.coverAlt} fill sizes="690px" className="object-cover" />
              </div>
              {preview ? story.coverCaption && <figcaption dir="auto" className="mt-3 text-[15px] text-soft">{story.coverCaption}</figcaption> : (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cover-alt" className="label">What the photo shows</label>
                    <input id="cover-alt" dir="auto" maxLength={MAX_ALT} value={story.coverAlt} onChange={(event) => change({ coverAlt: event.target.value })} aria-describedby="cover-alt-hint" className="input" />
                    <p id="cover-alt-hint" className="hint">For readers who cannot see it.</p>
                  </div>
                  <div>
                    <label htmlFor="cover-caption" className="label">Caption (optional)</label>
                    <input id="cover-caption" dir="auto" maxLength={MAX_CAPTION} value={story.coverCaption} onChange={(event) => change({ coverCaption: event.target.value })} className="input" />
                  </div>
                  <div className="flex gap-3 sm:col-span-2">
                    <label className="btn btn-line has-focus-visible:outline-3 has-focus-visible:outline-link">Change photo<PhotoInput disabled={uploading} onPick={(file) => upload(file, setCover)} /></label>
                    <button type="button" onClick={() => change({ coverKey: null, coverAlt: "", coverCaption: "" })} className="btn btn-line">Remove</button>
                  </div>
                </div>
              )}
            </figure>
          ) : !preview && (
            <label
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                upload(event.dataTransfer.files[0], setCover);
              }}
              className="photo photo-small mb-8 flex min-h-28 flex-col justify-center px-6 py-5 hover:text-link has-focus-visible:outline-3 has-focus-visible:outline-link"
            >
              <span className="text-[17px] font-medium">Add a cover photo</span>
              <span className="text-[15px] text-soft">Choose one or drop it here. JPEG, PNG or WebP.</span>
              <PhotoInput disabled={uploading} onPick={(file) => upload(file, setCover)} />
            </label>
          )}

          {preview ? (
            story.body.trim() ? <StoryBody body={story.body} photos={photos} short={words < SHORT} /> : <p className="text-soft">Nothing written yet.</p>
          ) : (
            <>
              <div role="toolbar" aria-label="Formatting" className="-mx-1.5 mb-3 sm:-mx-2.5 flex flex-wrap border-b border-line pb-1">
                <button type="button" className={tool} onClick={() => lines("## ")}>Heading</button>
                <button type="button" className={tool} onClick={() => lines("> ")}>Quote</button>
                <button type="button" className={tool} onClick={() => lines("- ")}>List</button>
                <button type="button" className={`${tool} font-semibold`} onClick={() => around("**", "**", "bold words")}>Bold</button>
                <button type="button" className={`${tool} font-read italic`} onClick={() => around("*", "*", "italic words")}>Italic</button>
                <button type="button" className={tool} onClick={() => around("[", "](https://)", "link words")}>Link</button>
                <label className={`${tool} flex items-center has-focus-visible:outline-3 has-focus-visible:outline-link`}>Photo<PhotoInput disabled={uploading} onPick={(file) => upload(file, setPlacing)} /></label>
              </div>
              <textarea
                ref={text} aria-label="Story" dir="auto" value={story.body} placeholder="Write your story. Leave an empty line between paragraphs."
                onChange={(event) => change({ body: event.target.value })}
                onKeyDown={(event) => {
                  const mark = { b: "**", i: "*" }[event.key.toLowerCase()];
                  if (!mark || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
                  event.preventDefault();
                  around(mark, mark, "words");
                }}
                className="field-sizing-content block min-h-[45vh] w-full resize-none font-read text-[19px] font-normal leading-[1.72] outline-none placeholder:text-soft md:text-[21px]"
              />
            </>
          )}
          <p className="mt-6 border-t border-line pt-4 text-[15px] text-soft">
            {words.toLocaleString("en")} words{words > 0 && `, ${minutesToRead(words)} min read`}. <Link href="/help" target="_blank" className="link">How to format a story</Link>
          </p>
        </div>
      </div>

      {placing && (
        <Dialog title="Add this photo" onClose={() => setPlacing(null)}>
          <form onSubmit={placePhoto} className="mt-4">
            <Image src={`/media/${placing.key}`} alt="" width={placing.width} height={placing.height} sizes="460px" className="mb-5 max-h-60 w-full object-contain" />
            <label htmlFor="photo-alt" className="label">What the photo shows</label>
            <input id="photo-alt" name="alt" dir="auto" maxLength={MAX_ALT} aria-describedby="photo-alt-hint" className="input" />
            <p id="photo-alt-hint" className="hint">For readers who cannot see it.</p>
            <label htmlFor="photo-caption" className="label mt-5">Caption (optional)</label>
            <input id="photo-caption" name="caption" dir="auto" maxLength={MAX_CAPTION} className="input" />
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className="btn btn-line" onClick={() => setPlacing(null)}>Cancel</button>
              <button className="btn btn-main">Add to story</button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
}
