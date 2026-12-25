import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError } from "better-auth/api";
import { MIN_PASSWORD } from "@/lib/limits";
import { firstError, nameSchema } from "@/lib/schemas";
import { db } from "./db";
import { removeAllPhotosOf } from "./photos";

export const auth = betterAuth({
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: { enabled: true, minPasswordLength: MIN_PASSWORD },
  user: {
    // The profile page asks for the password again before it calls this.
    deleteUser: { enabled: true, beforeDelete: async (user) => removeAllPhotosOf(user.id) },
  },
  // Profiles are edited through our own validated action, so close Better Auth's route.
  disabledPaths: ["/update-user"],
  // On in production only. Kept in the database, because every server on Vercel has its own memory.
  rateLimit: {
    storage: "database",
    customRules: {
      "/sign-in/email": { window: 300, max: 10 },
      "/sign-up/email": { window: 3600, max: 10 },
      "/delete-user": { window: 300, max: 5 },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Runs for every sign-up, also for one sent straight to /api/auth without our form.
        before: async (user) => {
          const name = nameSchema.safeParse(user.name);
          if (!name.success) throw new APIError("BAD_REQUEST", { message: firstError(name.error) });
          // A profile photo can only come from our own upload.
          return { data: { ...user, name: name.data, image: null } };
        },
      },
    },
  },
});
