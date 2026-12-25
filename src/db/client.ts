import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

export type AppDatabase = ReturnType<typeof createDatabase>;

function createDatabase(connectionString: string) {
  return drizzle(neon(connectionString), { schema });
}

let database: AppDatabase | undefined;

export function getDatabase() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return undefined;

  database ??= createDatabase(connectionString);
  return database;
}
