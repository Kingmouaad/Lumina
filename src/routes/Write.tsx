import { useState, useEffect, useRef, useCallback } from "react";
import {
  useParams,
  useLoaderData,
  useNavigate,
  Link,
  redirect,
  type LoaderFunctionArgs,
} from "react-router";
import { getUser } from "../data/auth";
import {
  getPostById,
  getCategories,
  createPost,
  updatePost,
  deletePost,
} from "../data/posts";
import {
  ArrowLeft,
  Cloud,
  Eye,
  Globe,
  ImageIcon,
  Loader2,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

export async function writeLoader({ params }: LoaderFunctionArgs) {
  const user = await getUser();
  if (!user) {
    return redirect("/auth/Login");
  }

  const categories = await getCategories();

  if (!params.postId) {
    return { post: null, categories, user };
  }

  const post = await getPostById(params.postId);
  if (!post) {
    return redirect("/write");
  }

  return { post, categories, user };
}

export default function Write() {
  const { postId } = useParams(); // undefined on /write, defined on /write/:postId
  const { post, categories, user } = useLoaderData<typeof writeLoader>();
  const navigate = useNavigate();

  // Form State
  const [title, setTitle] = useState(post?.title || "");
  const [content, setContent] = useState(post?.content || "");
  const [category, setCategory] = useState(
    post?.category || categories[0]?.name || "Ideas"
  );
  const [image, setImage] = useState(post?.image || "");
  const [status, setStatus] = useState<"draft" | "published" | "archived">(
    post?.status || "draft"
  );

  // UI / Drag State
  const [saveStatus, setSaveStatus] = useState<
    "saved" | "saving" | "unsaved" | "error"
  >("saved");
  const [isDragging, setIsDragging] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Keep track of latest values for debounced autosave
  const latestValues = useRef({ title, content, category, image, status });
  latestValues.current = { title, content, category, image, status };

  const currentPostId = useRef(postId);
  currentPostId.current = postId;

  // Sync state if loader data changes
  useEffect(() => {
    if (post) {
      setTitle(post.title || "");
      setContent(post.content || "");
      if (post.category) setCategory(post.category);
      if (post.image) setImage(post.image);
      if (post.status) setStatus(post.status);
      setSaveStatus("saved");
    }
  }, [post?.id]);

  // Client-side image compression to avoid payload bloat
  const compressImageFile = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          let { width, height } = img;
          const maxDim = 1400;

          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL("image/jpeg", 0.85));
          } else {
            resolve(e.target?.result as string);
          }
        };
        img.onerror = () => resolve(e.target?.result as string);
        img.src = e.target?.result as string;
      };
      reader.onerror = () => resolve("");
      reader.readAsDataURL(file);
    });
  };

  const processImageFile = async (file: File) => {
    if (status === "archived") return;
    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file (PNG, JPEG, WEBP, etc.)");
      return;
    }
    const compressed = await compressImageFile(file);
    if (compressed) {
      setImage(compressed);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (status === "archived") return;
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (status === "archived") return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  // Core save function
  const performSave = useCallback(
    async (overrideStatus?: "draft" | "published" | "archived") => {
      const activeStatus = overrideStatus || latestValues.current.status;
      if (activeStatus === "archived" && !overrideStatus) return;

      const activeTitle = latestValues.current.title.trim();
      const activeContent = latestValues.current.content;
      const activeImage = latestValues.current.image;
      const activeCategory = latestValues.current.category;

      // Don't autosave completely blank create-mode posts
      if (!currentPostId.current && !activeTitle && !activeContent && !activeImage) {
        return;
      }

      setSaveStatus("saving");

      const selectedCat =
        categories.find((c) => c.name === activeCategory) || categories[0];

      try {
        if (currentPostId.current) {
          // ── EDIT MODE (UPDATE) ──
          await updatePost(currentPostId.current, {
            title: activeTitle || "Untitled story",
            content: activeContent,
            image: activeImage,
            status: activeStatus,
            categoryId: selectedCat?.id,
          });
          if (overrideStatus) setStatus(overrideStatus);
          setSaveStatus("saved");
        } else {
          // ── CREATE MODE (INSERT) ──
          const created = await createPost({
            title: activeTitle || "Untitled story",
            content: activeContent,
            image: activeImage,
            status: activeStatus,
            userId: user?.id,
            categoryId: selectedCat?.id,
          });

          if (overrideStatus) setStatus(overrideStatus);
          setSaveStatus("saved");

          // Promote URL to edit mode seamlessly
          navigate(`/write/${created.id}`, { replace: true });
        }
      } catch (err) {
        console.error("Save failed:", err);
        setSaveStatus("error");
      }
    },
    [user, categories, navigate]
  );

  // Debounced auto-save effect
  useEffect(() => {
    if (status === "archived") return;
    // Mark as unsaved whenever fields change
    setSaveStatus("unsaved");

    const timer = setTimeout(() => {
      // Only autosave if user has started adding content
      if (title.trim() || content.trim() || image) {
        performSave();
      }
    }, 1800);

    return () => clearTimeout(timer);
  }, [title, content, category, image, status, performSave]);

  // Manual actions
  const handlePublish = async () => {
    await performSave("published");
    if (currentPostId.current) {
      navigate(`/post/${currentPostId.current}`);
    }
  };

  const handleArchive = async () => {
    await performSave("archived");
  };

  const handleRestore = async () => {
    await performSave("draft");
  };

  const handleDelete = async () => {
    if (!postId) return;

    setIsDeleting(true);
    try {
      await deletePost(postId);
      navigate("/", { replace: true });
    } catch (err) {
      console.error("Delete failed:", err);
      setIsDeleting(false);
    }
  };

  // Metrics
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <div className="max-w-4xl mx-auto py-4">
      {/* ── Top Bar: Breadcrumb & Actions ── */}
      <header className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            className="p-2 -ml-2 rounded-xl text-gray-400 hover:text-gray-900 hover:bg-gray-100/70 transition-all"
            title="Back to dashboard"
          >
            <ArrowLeft size={18} />
          </Link>

          <div className="flex items-center gap-2">
            <span
              className={`text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                status === "published"
                  ? "bg-emerald-100 text-emerald-800"
                  : status === "archived"
                  ? "bg-gray-200 text-gray-700"
                  : "bg-amber-100 text-amber-900"
              }`}
            >
              {status === "published"
                ? "Published"
                : status === "archived"
                ? "Archived"
                : "Draft"}
            </span>

            {/* Autosave Status Indicator */}
            {status !== "archived" && (
              <div className="flex items-center gap-1.5 text-xs text-gray-400 pl-2">
                {saveStatus === "saving" && (
                  <>
                    <Loader2 size={13} className="animate-spin text-amber-600" />
                    <span>Saving changes...</span>
                  </>
                )}
                {saveStatus === "saved" && (
                  <>
                    <Cloud size={13} className="text-gray-400" />
                    <span>Saved</span>
                  </>
                )}
                {saveStatus === "unsaved" && (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                    <span>Unsaved changes</span>
                  </>
                )}
                {saveStatus === "error" && (
                  <span className="text-red-500 font-medium">Failed to save</span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5">
          {postId && status !== "archived" && (
            <Link
              to={`/post/${postId}`}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 rounded-xl text-xs font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all flex items-center gap-1.5"
              title="Preview story in new tab"
            >
              <Eye size={14} />
              <span>Preview</span>
            </Link>
          )}

          {status === "archived" ? (
            <button
              type="button"
              onClick={handleRestore}
              disabled={saveStatus === "saving"}
              className="px-4 py-2 bg-[#d9a05b] hover:bg-[#c9914d] text-[#2b1b0d] text-xs font-semibold rounded-xl shadow-xs transition-all cursor-pointer disabled:opacity-50"
            >
              Restore to draft
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => performSave("draft")}
                disabled={saveStatus === "saving"}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-semibold rounded-xl transition-all cursor-pointer disabled:opacity-50"
              >
                Save draft
              </button>

              {postId && (
                <button
                  type="button"
                  onClick={handleArchive}
                  disabled={saveStatus === "saving"}
                  className="px-3.5 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-semibold rounded-xl transition-all cursor-pointer disabled:opacity-50"
                >
                  Archive
                </button>
              )}

              <button
                type="button"
                onClick={handlePublish}
                disabled={saveStatus === "saving"}
                className="px-4 py-2 bg-[#d9a05b] hover:bg-[#c9914d] active:scale-[0.98] text-[#2b1b0d] text-xs font-semibold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Globe size={13} />
                <span>{status === "published" ? "Update story" : "Publish"}</span>
              </button>
            </>
          )}

          {postId && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all cursor-pointer ml-1"
              title="Delete story"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </header>

      {/* ── Archived Banner ── */}
      {status === "archived" && (
        <div className="mb-8 p-4 rounded-2xl bg-amber-50/80 border border-amber-200/70 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900">
          <div className="flex items-center gap-2">
            <span className="font-bold">This story is archived.</span>
            <span className="text-amber-800/90">
              It cannot be edited or autosaved until restored.
            </span>
          </div>
          <button
            type="button"
            onClick={handleRestore}
            className="px-3 py-1.5 bg-[#d9a05b] hover:bg-[#c9914d] text-[#2b1b0d] font-bold rounded-lg shadow-2xs transition-all cursor-pointer"
          >
            Restore story
          </button>
        </div>
      )}

      {/* ── Cover Image Drag & Drop / Click Placeholder ── */}
      <section className="mb-8">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {image ? (
          /* Cover Image Preview with Hover Controls */
          <div className="relative rounded-2xl overflow-hidden group aspect-[21/9] sm:aspect-[2.4/1] bg-gray-100 border border-black/5 shadow-xs transition-all">
            <img
              src={image}
              alt="Cover preview"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.01]"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-[2px]">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-white/90 hover:bg-white text-gray-900 rounded-xl text-xs font-semibold shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <ImageIcon size={14} />
                <span>Change cover</span>
              </button>
              <button
                type="button"
                onClick={() => setImage("")}
                className="px-4 py-2 bg-red-600/90 hover:bg-red-600 text-white rounded-xl text-xs font-semibold shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <X size={14} />
                <span>Remove</span>
              </button>
            </div>
          </div>
        ) : (
          /* Empty Drag & Drop Placeholder */
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`w-full py-12 px-6 rounded-2xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center gap-2.5 ${
              isDragging
                ? "border-[#d9a05b] bg-[#faf4ea] scale-[1.005]"
                : "border-gray-200/90 bg-[#faf8f5] hover:bg-[#f5f1eb] hover:border-gray-300"
            }`}
          >
            <div className="w-12 h-12 rounded-full bg-[#f0e8dc] flex items-center justify-center text-[#9b6e3b]">
              <UploadCloud size={22} className="stroke-[1.75]" />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-[#2c221a]">
                {isDragging ? "Drop your cover image here" : "Add a cover image"}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                Drag and drop, or <span className="text-[#a86e33] font-medium underline underline-offset-2">browse files</span>
              </p>
            </div>
          </div>
        )}
      </section>

      {/* ── Category Selector Pills (Directly on Bottom of Cover) ── */}
      <section className="mb-8 flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mr-1">
          Topic:
        </span>
        {categories.map((cat) => {
          const isSelected = category === cat.name;
          return (
            <button
              key={cat.id || cat.name}
              type="button"
              onClick={() => setCategory(cat.name)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                isSelected
                  ? "bg-[#d9a05b] text-[#2b1b0d] shadow-xs scale-[1.02]"
                  : "bg-[#f4efe6] hover:bg-[#ebe3d6] text-[#635548]"
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </section>

      {/* ── Writing Canvas ── */}
      <main className="space-y-6">
        {/* Title Input */}
        <div>
          <textarea
            value={title}
            readOnly={status === "archived"}
            onChange={(e) => {
              setTitle(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = `${e.target.scrollHeight}px`;
            }}
            placeholder="Title your story..."
            rows={1}
            className={`w-full font-serif font-bold text-3xl sm:text-4xl md:text-5xl text-[#1e1711] placeholder:text-gray-300 placeholder:font-serif outline-none resize-none overflow-hidden bg-transparent leading-tight border-none focus:ring-0 p-0 ${
              status === "archived" ? "cursor-not-allowed opacity-85" : ""
            }`}
          />
        </div>

        {/* Content Body */}
        <div>
          <textarea
            value={content}
            readOnly={status === "archived"}
            onChange={(e) => {
              setContent(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = `${Math.max(400, e.target.scrollHeight)}px`;
            }}
            placeholder="Tell your story... Write freely with calm reflection."
            style={{ minHeight: "450px" }}
            className={`w-full text-base sm:text-lg text-gray-800 placeholder:text-gray-300 outline-none resize-y bg-transparent leading-relaxed border-none focus:ring-0 p-0 font-normal ${
              status === "archived" ? "cursor-not-allowed opacity-85" : ""
            }`}
          />
        </div>
      </main>

      {/* ── Bottom Metrics Footer ── */}
      <footer className="mt-12 pt-6 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
        <div className="flex items-center gap-4">
          <span>{wordCount} words</span>
          <span>·</span>
          <span>{readingTime} min read</span>
        </div>

        <div className="flex items-center gap-1.5 text-gray-400">
          <Sparkles size={13} className="text-[#d9a05b]" />
          <span>Lumina Editorial</span>
        </div>
      </footer>
    </div>
  );
}
