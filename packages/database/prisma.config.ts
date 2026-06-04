import "dotenv/config";
import { defineConfig } from "prisma/config";

if(!process.env.DATABASE_URL) {
    throw Error("Invalid database url")
}
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DATABASE_URL,
  }
});

