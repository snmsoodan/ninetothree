import { Client } from "pg";

const NO_DATABASE_URL = `DATABASE_URL is not set.

This command reads the feedback table in the Postgres database the web app uses.
Put a connection string in .env.local at the repository root and run it again:

  DATABASE_URL=postgres://localhost:5432/ninetothree
`;

const USAGE = `usage: db:feedback [--json] [--limit N]

  --json      print one JSON array instead of readable lines
  --limit N   show at most N newest entries (default 100)

Reads DATABASE_URL. Lists beta feedback newest first. The connection role needs
to be able to read the table; the app's normal per-user role cannot, by design.`;

interface Row {
  id: string;
  email: string;
  rating: number | null;
  stage_label: string | null;
  message: string;
  created_at: Date;
}

async function main(argv: string[]): Promise<number> {
  let json = false;
  let limit = 100;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--json") {
      json = true;
    } else if (arg === "--limit") {
      const value = Number(argv[index + 1]);
      if (!Number.isInteger(value) || value < 1) {
        process.stderr.write(`invalid limit: ${argv[index + 1] ?? ""}\n${USAGE}\n`);
        return 1;
      }
      limit = value;
      index += 1;
    } else {
      process.stderr.write(`unknown argument: ${arg}\n${USAGE}\n`);
      return 1;
    }
  }

  const url = process.env.DATABASE_URL;
  if (!url) {
    process.stderr.write(NO_DATABASE_URL);
    return 1;
  }

  const client = new Client({ connectionString: url });
  await client.connect();
  try {
    const { rows } = await client.query<Row>(
      `select f.id, u.email, f.rating, f.stage_label, f.message, f.created_at
         from feedback f
         join users u on u.id = f.user_id
        order by f.created_at desc
        limit $1`,
      [limit],
    );
    if (json) {
      process.stdout.write(
        JSON.stringify(
          rows.map((row) => ({
            id: row.id,
            email: row.email,
            rating: row.rating,
            stageLabel: row.stage_label,
            message: row.message,
            createdAt: row.created_at.toISOString(),
          })),
          null,
          2,
        ) + "\n",
      );
      return 0;
    }
    if (rows.length === 0) {
      process.stdout.write("no feedback yet\n");
      return 0;
    }
    process.stdout.write(
      rows
        .map((row) => {
          const score = row.rating === null ? "no score" : `${row.rating}/5`;
          const stage = row.stage_label ? ` · ${row.stage_label}` : "";
          return `${row.created_at.toISOString()}  ${row.email}  ${score}${stage}\n${row.message}\n`;
        })
        .join("\n"),
    );
    return 0;
  } finally {
    await client.end();
  }
}

main(process.argv.slice(2)).then(
  (code) => process.exit(code),
  (error: unknown) => {
    process.stderr.write(`${error instanceof Error ? error.message : error}\n`);
    process.exit(1);
  },
);
