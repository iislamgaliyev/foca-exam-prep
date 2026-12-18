// Prisma CLI configuration. With a config file Prisma no longer loads `.env`
// by itself, so load it here (Next.js loads it for the app on its own).
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
});
