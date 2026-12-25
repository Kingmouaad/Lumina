import { redirect } from "next/navigation";
import { getUser } from "@/server/session";
import { AuthForm } from "./auth-form";
import { Mark } from "./logo";

/** The form on one side, the window on the other. */
export async function AuthPage({ mode, next }: { mode: "sign-in" | "sign-up"; next: string | string[] | undefined }) {
  if (await getUser()) redirect("/");
  return (
    <div className="-mb-28 md:-mb-40 grid lg:min-h-[760px] lg:grid-cols-2">
      <div className="flex items-center px-5 py-12 md:px-10 lg:py-20 md:px-8">
        <AuthForm mode={mode} next={typeof next === "string" ? next : undefined} />
      </div>
      <div aria-hidden className="night relative overflow-hidden max-lg:hidden">
        <Mark className="absolute bottom-0 left-[14%] h-[86%]" />
      </div>
    </div>
  );
}
