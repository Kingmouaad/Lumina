import { redirect } from "next/navigation";
import { TOPICS } from "@/lib/topics";
import { getUser } from "@/server/session";
import { AuthForm } from "./auth-form";

/** The form on one side, the five skies of the day on the other. */
export async function AuthPage({ mode, next }: { mode: "sign-in" | "sign-up"; next: string | string[] | undefined }) {
  if (await getUser()) redirect("/");
  return (
    <div className="-mb-24 grid lg:min-h-[760px] lg:grid-cols-2">
      <div className="flex items-center px-5 py-12 md:px-10 lg:py-20 lg:ps-[max(40px,calc(50vw-640px))]">
        <AuthForm mode={mode} next={typeof next === "string" ? next : undefined} />
      </div>
      <div aria-hidden className="relative grid grid-rows-5 overflow-hidden max-lg:hidden">
        {TOPICS.map(({ slug }) => <span key={slug} data-topic={slug} className="field" />)}
        <span className="absolute bottom-0 left-0 aspect-square w-3/4 rounded-se-full bg-white" />
      </div>
    </div>
  );
}
