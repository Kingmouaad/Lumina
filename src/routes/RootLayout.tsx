import Header from "../components/ui/Header";
import Footer from "../components/ui/Footer";
import {
  Outlet,
  useLoaderData,
  type LoaderFunctionArgs,
  type MiddlewareFunction,
} from "react-router";
import { getUser } from "../data/auth";
import { getPosts } from "../data/posts";
import type { Post } from "../data/types";
import { userContext } from "../lib/user-context";

export async function PostLoaders({ context }: LoaderFunctionArgs) {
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

export default function RootLayout() {
  const { user } = useLoaderData<typeof PostLoaders>();

  return (
    <>
      <Header user={user} />
      <main className="px-[20%]">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
