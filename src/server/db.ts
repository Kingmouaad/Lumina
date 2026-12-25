import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const createClient = () =>
  new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

// `next dev` reloads modules on every edit. Keeping the client on globalThis stops
// each reload from opening a new pool of connections.
const store = globalThis as unknown as { prisma?: ReturnType<typeof createClient> };
export const db = (store.prisma ??= createClient());

/** Inside `db.$transaction(async (tx) => ...)`. */
export type Tx = Parameters<Parameters<typeof db.$transaction>[0]>[0];
