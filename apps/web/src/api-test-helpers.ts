import { getDb, resetDbForTests } from "@/lib/auth/db";

let seq = 0;

/** Wipes user data and forgets the cached database so each test file starts clean. */
export async function resetApiDb(): Promise<void> {
  resetDbForTests();
  const { sql } = await getDb();
  await sql.query("truncate table users, households, auth_attempts cascade");
}

/** A real user with a live bearer session, so the route runs its genuine auth path. */
export async function signInAs(email?: string): Promise<{
  token: string;
  userId: string;
  email: string;
  request: (url: string, init?: RequestInit) => Request;
}> {
  const address = email ?? `parent-${++seq}@example.com`;
  const { sql } = await getDb();
  const { rows } = await sql.query<{ id: string }>(
    "insert into users (email) values ($1) returning id",
    [address],
  );
  const userId = rows[0]!.id;
  const token = `session-${userId}-${seq}`;
  await sql.query(
    "insert into sessions (session_token, user_id, expires) values ($1, $2, now() + interval '1 hour')",
    [token, userId],
  );
  return {
    token,
    userId,
    email: address,
    request: (url, init = {}) =>
      new Request(`http://localhost${url}`, {
        ...init,
        headers: {
          authorization: `Bearer ${token}`,
          ...(init.body && !(init.body instanceof FormData)
            ? { "content-type": "application/json" }
            : {}),
          ...init.headers,
        },
      }),
  };
}

export function jsonRequest(url: string, init: RequestInit = {}): Request {
  return new Request(`http://localhost${url}`, init);
}
