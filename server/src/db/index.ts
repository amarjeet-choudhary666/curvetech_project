import dotenv from "dotenv";
import { neon } from '@neondatabase/serverless';
dotenv.config();

const sql = neon(
    `${process.env.DATABASE_URL}`
);

export async function getPgVersion() {
    const result = await sql`SELECT version()`;
    console.log(`Connected to ${result[0].version}`);
}

