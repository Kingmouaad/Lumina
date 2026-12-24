import { Suspense, type ReactNode } from "react";
import Header from "../components/ui/Header";
import Footer from "../components/ui/Footer";
import { CardSkeleton } from "../components/ui/CardSkeleton";
import { FeaturedCardSkeleton } from "../components/ui/FeaturedCardSkeleton";
import {
  Outlet,
  useLoaderData,
  useLocation,
  useNavigation,
  type LoaderFunctionArgs,
  type MiddlewareFunction,
} from "react-router";
import type { User } from "@supabase/supabase-js";
import { getUser } from "../data/auth";
import { getPosts } from "../data/posts";
import { userContext } from "../lib/user-context";

export async function initialLoader({ context }: LoaderFunctionArgs) {
  return {
    // Not awaited on purpose: pages that need the posts read them with use(),
    // so the layout never waits for this query.
    posts: getPosts(),
    user: context.get(userContext),
  };
}

export const authMiddleware: MiddlewareFunction = async ({ context }, next) => {
  const user = await getUser();
  context.set(userContext, user);
  return next();
};

/** Skeleton for the Home page — featured card + cards grid */
function HomeSkeleton() {
  return (
    <div className="py-10 space-y-20">
      {/* Featured skeleton */}
      <section>
        <div className="flex items-center gap-2 mb-6">
          <div className="skeleton w-2 h-2 rounded-full" />
          <div className="skeleton h-3 w-20 rounded" />
        </div>
        <FeaturedCardSkeleton />
      </section>

      {/* Cards grid skeleton */}
      <section>
        <div className="mb-8 flex items-baseline gap-3">
          <div className="skeleton h-7 w-40 rounded" />
          <div className="skeleton h-4 w-44 rounded" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </section>
    </div>
  );
}

/** Skeleton for Category / other pages — cards grid only */
function CardGridSkeleton() {
  return (
    <div className="py-10">
      <section>
        <div className="mb-8 flex items-baseline gap-3">
          <div className="skeleton h-7 w-40 rounded" />
          <div className="skeleton h-4 w-44 rounded" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </section>
    </div>
  );
}

function PageSkeleton({ pathname }: { pathname: string }) {
  return pathname === "/" ? <HomeSkeleton /> : <CardGridSkeleton />;
}

function Shell({ user, children }: { user: User | null; children: ReactNode }) {
  return (
    <>
      <Header user={user} />
      <main className="px-5 lg:px-[20%] py-[30px]">{children}</main>
      <Footer />
    </>
  );
}

/** Shown on a first visit while the matched route loaders are still running */
export function RootFallback() {
  const { pathname } = useLocation();
  return (
    <Shell user={null}>
      <PageSkeleton pathname={pathname} />
    </Shell>
  );
}

export default function RootLayout() {
  const { user } = useLoaderData<typeof initialLoader>();
  const navigation = useNavigation();
  const { pathname } = useLocation();

  return (
    <Shell user={user}>
      {navigation.state === "loading" ? (
        <PageSkeleton pathname={navigation.location.pathname} />
      ) : (
        // key: a new page shows its skeleton instead of keeping the old page up
        <Suspense key={pathname} fallback={<PageSkeleton pathname={pathname} />}>
          <Outlet />
        </Suspense>
      )}
    </Shell>
  );
}


