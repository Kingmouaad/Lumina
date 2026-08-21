import React, { useState } from "react";
import { Link, useNavigate } from "react-router";
import { signup, signInWithGoogle } from "../../data/auth";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await signup(name, email, password);
      navigate("/", { replace: true });
    } catch (err: any) {
      setError(err?.message || "Failed to create account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setError(err?.message || "Failed to sign in with Google.");
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfaf6] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[420px] bg-white rounded-[32px] p-8 sm:p-10 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.07)] border border-black/[0.03]">
        {/* Top Icon Badge */}
        <div className="flex justify-center">
          <div className="w-14 h-14 rounded-full bg-[#fae8d2] flex items-center justify-center p-1.5 shadow-inner">
            <div className="w-full h-full rounded-full bg-gradient-to-br from-[#e4a867] to-[#bf7e36] shadow-sm" />
          </div>
        </div>

        {/* Heading & Subtitle */}
        <div className="text-center mt-5 mb-7">
          <h1 className="font-serif font-bold text-[28px] text-[#1e1711] tracking-tight">
            Create your account
          </h1>
          <p className="text-gray-500 text-[13.5px] mt-1.5 font-normal">
            Join a calm home for long-form writing.
          </p>
        </div>

        {/* Google Sign In */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          className="w-full py-3 px-4 bg-white border border-gray-200 hover:border-gray-300 hover:bg-gray-50/50 rounded-2xl flex items-center justify-center gap-2.5 transition-all text-sm font-medium text-[#2c221a] shadow-xs active:scale-[0.99] cursor-pointer"
        >
          <span className="font-serif font-bold text-[#8c572a] text-lg leading-none">
            G
          </span>
          <span>Continue with Google</span>
        </button>

        {/* Divider */}
        <div className="relative my-6 flex items-center justify-center">
          <div className="w-full border-t border-gray-200/70" />
          <span className="absolute bg-white px-3 text-xs text-gray-400 font-normal">
            or
          </span>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-xs leading-relaxed">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="name"
              className="text-[13px] font-semibold text-gray-700 block mb-1.5"
            >
              Name
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full px-4 py-3 bg-[#f8f6f2] hover:bg-[#f5f2ec] focus:bg-white border border-transparent focus:border-[#d9a05b] rounded-xl text-sm text-gray-900 placeholder:text-gray-400 transition-all outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="text-[13px] font-semibold text-gray-700 block mb-1.5"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 bg-[#f8f6f2] hover:bg-[#f5f2ec] focus:bg-white border border-transparent focus:border-[#d9a05b] rounded-xl text-sm text-gray-900 placeholder:text-gray-400 transition-all outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="text-[13px] font-semibold text-gray-700 block mb-1.5"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-[#f8f6f2] hover:bg-[#f5f2ec] focus:bg-white border border-transparent focus:border-[#d9a05b] rounded-xl text-sm text-gray-900 placeholder:text-gray-400 transition-all outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 bg-[#d9a05b] hover:bg-[#cb924c] active:scale-[0.99] disabled:opacity-70 text-[#2b1b0d] font-semibold text-[14.5px] rounded-xl transition-all shadow-sm mt-6 flex items-center justify-center cursor-pointer"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-[#2b1b0d] border-t-transparent rounded-full animate-spin" />
            ) : (
              "Create your account"
            )}
          </button>
        </form>

        {/* Bottom Link */}
        <div className="mt-6 text-center text-xs text-gray-500">
          Already have an account?{" "}
          <Link
            to="/auth/Login"
            className="text-[#a66a32] font-semibold hover:underline"
          >
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Signup;
