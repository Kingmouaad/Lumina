import { useRouteError, isRouteErrorResponse, Link } from "react-router";
import { ArrowLeft, AlertCircle, HelpCircle } from "lucide-react";

const ErrorPage = () => {
  const error = useRouteError();

  if (isRouteErrorResponse(error)) {
    return (
      <div className="min-h-screen bg-[#fcfaf6] flex items-center justify-center px-6">
        <div className="max-w-lg w-full text-center space-y-6">
          {/* Status code */}
          <p className="text-[120px] sm:text-[160px] font-serif font-bold leading-none text-[#d9a05b]/20 select-none">
            {error.status}
          </p>

          {/* Divider */}
          <div className="mx-auto w-12 h-[2px] bg-[#d9a05b] rounded-full" />

          {/* Status text */}
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-gray-900">
            {error.statusText || "Something went wrong"}
          </h1>

          {/* Detail */}
          {error.data && (
            <p className="text-gray-500 text-[15px] leading-relaxed max-w-sm mx-auto">
              {typeof error.data === "string"
                ? error.data
                : "The page you're looking for doesn't exist or has been moved."}
            </p>
          )}

          {/* Back home button */}
          <Link
            to="/"
            className="inline-flex items-center gap-2 mt-4 px-6 py-3 rounded-full bg-gray-900 text-white text-sm font-medium tracking-wide hover:bg-gray-800 transition-colors duration-200"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  if (error instanceof Error) {
    return (
      <div className="min-h-screen bg-[#fcfaf6] flex items-center justify-center px-6">
        <div className="max-w-lg w-full text-center space-y-6">
          {/* Icon */}
          <div className="mx-auto w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
            <AlertCircle size={28} className="text-red-500" />
          </div>

          {/* Divider */}
          <div className="mx-auto w-12 h-[2px] bg-[#d9a05b] rounded-full" />

          {/* Title */}
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-gray-900">
            Something broke
          </h1>

          {/* Error message */}
          <p className="text-gray-500 text-[15px] leading-relaxed max-w-sm mx-auto font-mono bg-gray-100 rounded-lg px-4 py-3">
            {error.message}
          </p>

          {/* Back home button */}
          <Link
            to="/"
            className="inline-flex items-center gap-2 mt-4 px-6 py-3 rounded-full bg-gray-900 text-white text-sm font-medium tracking-wide hover:bg-gray-800 transition-colors duration-200"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcfaf6] flex items-center justify-center px-6">
      <div className="max-w-lg w-full text-center space-y-6">
        {/* Icon */}
        <div className="mx-auto w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center">
          <HelpCircle size={28} className="text-[#d9a05b]" />
        </div>

        {/* Divider */}
        <div className="mx-auto w-12 h-[2px] bg-[#d9a05b] rounded-full" />

        {/* Title */}
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-gray-900">
          Unknown error
        </h1>

        <p className="text-gray-500 text-[15px] leading-relaxed max-w-sm mx-auto">
          An unexpected error occurred. Please try again later.
        </p>

        {/* Back home button */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 mt-4 px-6 py-3 rounded-full bg-gray-900 text-white text-sm font-medium tracking-wide hover:bg-gray-800 transition-colors duration-200"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default ErrorPage;