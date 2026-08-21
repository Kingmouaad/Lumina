import Header from "../components/ui/Header";
import Footer from "../components/ui/Footer";
import { CardSkeleton } from "../components/ui/CardSkeleton";
import { FeaturedCardSkeleton } from "../components/ui/FeaturedCardSkeleton";
import {
  Outlet,
  useLoaderData,
  useNavigation,
  type LoaderFunctionArgs,
  type MiddlewareFunction,
} from "react-router";
import { getUser } from "../data/auth";
import { getPosts } from "../data/posts";
import type { Post } from "../data/types";
import { userContext } from "../lib/user-context";

export async function initialLoader({ context }: LoaderFunctionArgs) {

  return {
    posts: (await getPosts()) as Post[],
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

export default function RootLayout() {
  const { user } = useLoaderData<typeof initialLoader>();
  const navigation = useNavigation();

  const isLoading = navigation.state === "loading";

  // Pick the right skeleton based on the destination route
  const targetPath = navigation.location?.pathname || "/";
  const isHomeRoute = targetPath === "/";

  return (
    <>
      <Header user={user} />
      <main className="px-[20%] py-[30px]">
        {isLoading
          ? (isHomeRoute ? <HomeSkeleton /> : <CardGridSkeleton />)
          : <Outlet />
        }
      </main>
      <Footer />
    </>
  );
}


