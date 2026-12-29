import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "src/prisma/schema.prisma",

  datasource: {
    // as migrations precisam da conexão direta do Neon; a API usa a do pooler (DATABASE_URL)
    url: process.env.DIRECT_URL || env("DATABASE_URL"),
  },
});