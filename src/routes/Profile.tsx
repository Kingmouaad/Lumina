import React, { useState, useEffect } from "react";
import { useRouteLoaderData, useNavigate } from "react-router";
import type { User } from "@supabase/supabase-js";
import {
  getUser,
  getUserProfile,
  updateUserProfile,
  deleteUserAccount,
} from "../data/auth";
import {
  User as UserIcon,
  Mail,
  Image as ImageIcon,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  Shield,
  ArrowLeft,
  Loader2,
} from "lucide-react";

export const Profile = () => {
  const navigate = useNavigate();
  const rootData = useRouteLoaderData("root") as {
    user?: User | null;
  } | undefined;

  const [currentUser, setCurrentUser] = useState<User | null>(
    rootData?.user || null
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);

  // Form fields
  const [name, setName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [imageUrl, setImageUrl] = useState<string>("");
  const [role, setRole] = useState<string>("reader");

  // Notifications
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 1. Fetch user session & profile
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        let authUser = currentUser;
        if (!authUser) {
          authUser = await getUser();
          if (authUser) setCurrentUser(authUser);
        }

        if (!authUser) {
          navigate("/auth/Login");
          return;
        }

        const userProfile = await getUserProfile(authUser.id);
        if (userProfile) {
          setName(userProfile.name || authUser.user_metadata?.name || "");
          setDescription(userProfile.description || "");
          setImageUrl(userProfile.image || authUser.user_metadata?.image || "");
          setRole(userProfile.type || "reader");
        } else {
          setName(authUser.user_metadata?.name || authUser.email?.split("@")[0] || "");
        }
      } catch (err) {
        console.error("Error loading user profile:", err);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, [navigate]);

  // Handle Save
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setIsSaving(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      await updateUserProfile(currentUser.id, {
        name: name.trim(),
        description: description.trim(),
        image: imageUrl.trim() || undefined,
        type: role,
      });

      setSuccessMessage("Your profile has been updated successfully.");
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      console.error("Failed to update profile:", err);
      setErrorMessage(err?.message || "Failed to update profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Delete Account
  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteUserAccount();
      window.location.href = "/";
    } catch (err: any) {
      console.error("Failed to delete account:", err);
      setErrorMessage(err?.message || "Failed to delete account. Please try again.");
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const initials = (name || currentUser?.email?.split("@")[0] || "User")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  if (isLoading) {
    return (
      <div className="py-24 max-w-3xl mx-auto flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#d9a05b] animate-spin mb-4" />
        <p className="text-gray-500 text-sm font-medium">Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-gray-900 mb-8 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back
      </button>

      {/* Page Header */}
      <div className="mb-10">
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-gray-900 mb-2">
          Account Settings
        </h1>
        <p className="text-gray-500 text-sm md:text-base">
          Update your public profile, bio, and account preferences.
        </p>
      </div>

      {/* Success Banner */}
      {successMessage && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-3 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <p className="font-medium">{successMessage}</p>
        </div>
      )}

      {/* Error Banner */}
      {errorMessage && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-3 animate-in fade-in">
          <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />
          <p className="font-medium">{errorMessage}</p>
        </div>
      )}

      {/* Profile Form Card */}
      <div className="bg-white rounded-3xl border border-gray-200 p-6 md:p-10 shadow-xs mb-12">
        <form onSubmit={handleSaveProfile} className="space-y-8">
          {/* Avatar Section */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-4">
              Profile Photo
            </label>
            <div className="flex items-center gap-6">
              {/* Avatar Preview */}
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#825bc5] to-[#d67b58] text-white text-xl font-bold flex items-center justify-center overflow-hidden border-2 border-white shadow-md flex-shrink-0">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={name || "Avatar"}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = "none";
                    }}
                  />
                ) : (
                  <span>{initials}</span>
                )}
              </div>

              {/* Image URL Input */}
              <div className="flex-1">
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <ImageIcon className="w-4 h-4" />
                  </span>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Paste image URL (e.g. https://images.unsplash.com/...)"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#d9a05b]/30 focus:border-[#d9a05b] transition-all"
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1.5">
                  Paste a direct link to any public image (JPG, PNG, or WebP).
                </p>
              </div>
            </div>
          </div>

          {/* Name Field */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
              Display Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <UserIcon className="w-4 h-4" />
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#d9a05b]/30 focus:border-[#d9a05b] transition-all"
              />
            </div>
          </div>

          {/* Email (Read only) */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                disabled
                value={currentUser?.email || ""}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-sm text-gray-500 cursor-not-allowed"
              />
            </div>
            <p className="text-[11px] text-gray-400 mt-1">
              Your email is linked to your authentication account.
            </p>
          </div>

          {/* Account Role / Type */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
              Account Role
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <Shield className="w-4 h-4" />
              </span>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#d9a05b]/30 focus:border-[#d9a05b] transition-all cursor-pointer"
              >
                <option value="reader">Reader — Read and interact with stories</option>
                <option value="author">Author — Publish and manage stories</option>
              </select>
            </div>
          </div>

          {/* Bio / Description */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
              Bio / About You
            </label>
            <div className="relative">
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell the community a little about yourself, what you write, or what inspires you..."
                className="w-full p-4 rounded-xl border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#d9a05b]/30 focus:border-[#d9a05b] transition-all resize-none leading-relaxed"
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="px-7 py-3 rounded-full bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md cursor-pointer flex items-center gap-2"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>
      </div>

      {/* ═══════════════════════════════════════
          Danger Zone Section (Delete Account)
          ═══════════════════════════════════════ */}
      <div className="rounded-3xl border border-rose-200 bg-rose-50/40 p-6 md:p-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h3 className="text-lg font-serif font-bold text-rose-900 mb-1 flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-rose-600" />
              Delete Account
            </h3>
            <p className="text-rose-700 text-xs md:text-sm leading-relaxed max-w-lg">
              Permanently delete your account, published stories, comments, and
              all associated data. This action is irreversible.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            className="px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold uppercase tracking-wider transition-colors shadow-xs cursor-pointer flex-shrink-0"
          >
            Delete Account
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl border border-gray-100 animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h3 className="text-xl font-serif font-bold text-gray-900 mb-2">
              Delete Account?
            </h3>
            <p className="text-gray-500 text-sm leading-relaxed mb-6">
              Are you sure you want to delete your account? All your articles,
              comments, and preferences will be permanently wiped from the database.
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                disabled={isDeleting}
                className="px-5 py-2.5 rounded-full border border-gray-200 text-gray-700 hover:bg-gray-50 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-2"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Deleting...
                  </>
                ) : (
                  "Yes, Delete Forever"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
