import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx --conditions=react-server prisma/seed.ts" },
  // Empty when there is no .env yet: `npm install` only generates code and needs no database.
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
