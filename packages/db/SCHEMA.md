# The database schema

Postgres 16 on Neon in production. Drizzle for the typed schema and the queries.
Migrations are hand-written SQL, in pairs, in `packages/db/migrations/`.

This file is the reference for what is in the database and why. `ARCHITECTURE.md`
§4 is the design; this is the record of what was actually built, including the
places where the design and the shipped code disagreed.

## How a migration works

Each migration is two files with the same stem:

```
migrations/0001_init.up.sql
migrations/0001_init.down.sql
```

`loadMigrations` refuses to load a migration whose down file is missing. That is
deliberate: a forward-only migration is a migration nobody has thought about
reversing, and the reverse is where the missing `on delete` and the forgotten
index show up.

`migrateUp` applies every unapplied file in name order. Each one runs inside its
own transaction together with the insert into `_migrations`, so a failure leaves
the database exactly as it was rather than half-migrated. `migrateDown` runs the
matching down files newest-first, and refuses to roll back more than has been
applied — a rollback that quietly did less than asked is how a deploy script
ends up believing it reverted something it did not.

The down files exist so the migration can be **proven reversible on a fresh
database**. They are not a production rollback plan. Once a migration has run
against a database holding a parent's data, the way back is a new forward
migration, not `down`.

`create extension` is in the up file and deliberately absent from the down.
`citext` and `pg_trgm` are shared with anything else in the database; dropping
them would be a destructive act disguised as a rollback. What the down
guarantees is that no table of ours survives it.

## The tables

Twenty-five, in dependency order.

| Table                 | Holds                                                                                                   |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| `users`               | One row per person. Email is `citext`, so `A@B.com` and `a@b.COM` are the same account.                 |
| `households`          | The unit a subscription and a set of appointments belong to.                                            |
| `household_members`   | Who is in a household, and as what.                                                                     |
| `pregnancies`         | A due date, and whether it is still active.                                                             |
| `children`            | A birth date, and whether the age should be corrected for prematurity.                                  |
| `stage_packs`         | The published content. `payload` is the whole validated pack as JSON.                                   |
| `content_sources`     | Where each pack's claims come from, one row per source.                                                 |
| `link_catalogue`      | The 251 places we send people, with the domains they serve and when they were last checked.             |
| `stage_progress`      | Whether a parent has finished a week, and whether they said so or the steps did.                        |
| `item_state`          | Everything a parent did to one action: done, skipped, snoozed, pinned, noted, chosen.                   |
| `appointments`        | What a parent typed. The generated schedule is derived from the due date and never stored.              |
| `reminders`           | A time to send something, and whether it has been sent.                                                 |
| `device_tokens`       | One push address per install, scoped to the household, moved on sign-in and deleted on sign-out.        |
| `feedback`            | Beta notes a signed-in parent sends: an optional 1–5 rating, a message, and the stage label. Self-only. |
| `subscriptions`       | The Stripe ids and the plan.                                                                            |
| `feature_flags`       | A key, a boolean, and an optional payload.                                                              |
| `content_events`      | Append-only. What was shown, what was opened, what was skipped.                                         |
| `accounts`            | One row per OAuth identity. Google and Apple land here.                                                 |
| `sessions`            | One row per signed-in browser. Deleting the row signs that browser out.                                 |
| `verification_tokens` | A magic link that has been sent and not yet used. Holds a hash, never the token.                        |
| `auth_attempts`       | When each address last asked for a link. The rate limiter reads it.                                     |

## The indexes

The issue asked for three. There are more, because the queries exist.

| Index                                                                                                                                  | Serves                                                        |
| -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `item_state_user_pack_idx` on `(user_id, stage_pack_id)`                                                                               | "what have I done in this week" — the week page's first query |
| `item_state_pinned_idx` on `(user_id, pinned_at desc) where pinned`                                                                    | the dashboard shelf, which only ever reads pinned rows        |
| `pregnancies_household_idx`, `children_household_idx`, `appointments_household_idx`, `subscriptions_household_idx` on `(household_id)` | every household-scoped read                                   |
| `reminders_remind_at_idx` on `(remind_at) where sent_at is null`                                                                       | the sender's only query: what is due and unsent               |
| `stage_progress_pack_idx` on `(stage_pack_id)`                                                                                         | "how many parents finished this week"                         |
| `content_sources_pack_idx` on `(stage_pack_id)`                                                                                        | rendering a pack's sources                                    |
| `stage_packs_stage_idx` on `(kind, stage_index)`                                                                                       | finding the pack for a stage                                  |
| `link_catalogue_domains_idx` (GIN) on `domains`                                                                                        | "what do we have for feeding"                                 |
| `link_catalogue_title_trgm_idx` (GIN, `gin_trgm_ops`) on `title`                                                                       | searching the catalogue by a misspelling                      |
| `appointments_due_idx` on `(household_id, due_at)`                                                                                     | the upcoming list                                             |
| `content_events_user_time_idx` on `(user_id, created_at desc)`                                                                         | a parent's recent history                                     |
| `household_members_user_idx` on `(user_id)`                                                                                            | "which households am I in" — the reverse of the primary key   |

`reminders_remind_at_idx` is partial rather than a plain index on `remind_at`.
The only query is "what is due and not yet sent", so a full index would be
larger and never used.

## Where this differs from `ARCHITECTURE.md`, and why

Three of these are corrections. The rest are columns the shipped app already
stores, which the design did not anticipate.

### 1. `stage_packs.kind` uses the content package's values

`ARCHITECTURE.md` said `('preconception','pregnancy','newborn','first-year','toddler','event')`.
The shipped content schema's `STAGE_KINDS` is `('pregnancy','postpartum','infant','toddler','event')`,
and all 85 packs use it. The design's values would have rejected every pack in
the product.

The database now matches the code. `preconception` is not a stage the product
has; `newborn` and `first-year` are one stage, `infant`, because the content is
monthly across both.

### 2. `item_state.skip_reason` uses the reasons the interface offers

`ARCHITECTURE.md` said `('not_relevant','already_done','too_expensive','too_much','other')`.
`ActionItem.tsx` offers `not-now`, `already-done`, `not-for-me`, plus "skip
without saying why", which is stored as no reason at all.

The interface wins, because it is what a parent can actually choose. A check
constraint that permits a value no screen can produce is a constraint that
documents a fiction. `too-expensive` and `too-much` are a real product question
— they are the two reasons worth counting — but they are a question for a later
issue, not a schema one.

### 3. `stage_packs` has no `unique (id, locale, country, version)`

`id` is the primary key, so that unique constraint could never be violated. It
also implied multi-version rows, which the primary key forbids. And
`content_sources.stage_pack_id references stage_packs(id)` requires `id` to stay
unique, so the primary key has to stay where it is. The redundant constraint is
gone.

### 4. `stage_packs` gained `stage_unit` and `subtitle`

The content schema has both. `subtitle` is the week page's `<h1>`; `stage_unit`
is what makes "Week 28" and "Month 4" different labels for the same table.

### 5. `content_sources` gained `kind`

`SOURCE_KINDS` is `clinical`, `government`, `charity`, `editorial`, `vendor`.
The content lint refuses a pack whose red flags have no clinical or government
source, so the kind has to be queryable rather than buried in the payload.

### 6. `link_catalogue` gained `platforms` and a constraint on `affiliate`

An `app` entry must declare its platforms, and the editorial rule is that
affiliate links are only legal on `commercial` entries. That rule was only in
Zod; it is now also a check constraint, so a bad row cannot be inserted by a
script that bypasses the content package.

### 7. `stage_progress` gained `forced`

A week is finished either because its steps are, or because a parent said so.
Those mean different things — only the second can be reopened — and the app
already records which happened.

### 8. `item_state` gained the snapshot columns

`title`, `pack_title`, `remind_on`, `snoozed_until`, `choice_option_id`,
`choice_label`, `chosen_at`.

A pin, a snooze and a choice are all snapshots, not pointers. Content is
versioned and an action can be renamed or retired between releases; a bare id
would let a rename silently rewrite a parent's history. The app already stores
these, and a schema that dropped them would make the first sync lossy.

`item_state.stage_pack_id` is `on delete set null` rather than `cascade`, for
the same reason: a pin has to survive the pack it came from. `stage_progress`
cascades, because progress is _about_ a pack and is meaningless without one.

### 9. `appointments` gained `who`

The design had `location` but not the person. A parent's own appointment is
"Dr Chen, Tuesday, the clinic" — three different fields.

### 10. `content_events` has no foreign keys on `stage_pack_id` or `item_id`

It is append-only. An event is a record of what happened, and it must not
disappear because the content it referred to was retired. `user_id` is
`on delete set null` for the same reason.

## The invariants the database enforces

These are product rules that were previously only in TypeScript. They are now
also in the database, so a script, a migration or a future service cannot
violate them.

- A skip reason can only exist on a skipped item.
- A snoozed item must have a date to come back on.
- A pinned item must have a time, because the shelf is ordered by it.
- An affiliate link must be commercial.
- A stage index cannot be negative, and a version cannot be below 1.
- A pregnancy's parity cannot be negative.

## How it is tested

`packages/db` runs against **PGlite** — Postgres compiled to WebAssembly, in the
test process, with no container. It is not an emulation: the same parser, the
same constraint checks, the same `information_schema`.

Two test files:

- `migrate.test.ts` — up on a fresh database creates all fifteen tables; up
  twice is idempotent; down leaves no table of ours; the round trip works twice;
  a migration that fails halfway leaves nothing behind; a down that fails leaves
  the table in place; rolling back more than was applied is an error; a
  migration whose file has vanished is an error.
- `schema.test.ts` — the drift guard. It compares the live database against the
  Drizzle schema column by column (name, type, nullability, whether a default
  exists), and compares the check constraints, foreign keys and indexes by name.
  A hand-written `create table` that drifts from `schema.ts` fails here rather
  than in production.

The type comparison is exhaustive on purpose: a column of a type nobody has
mapped fails the test rather than being skipped.

PGlite ships Postgres 18; Neon runs 16. Nothing in the schema is newer than 13,
and `gen_random_uuid()` has been built in since then, so no `pgcrypto` is
needed. That is an assumption about the production target, not a proof of it.

## Row-level security

`0002_rls` turns on row-level security for the eleven tables that hold
something about a person, and leaves the four that hold content alone.
`0010_device_tokens` adds a twelfth, on the same terms.

| Table                                                         | Policy                    | Who can see a row                                               |
| ------------------------------------------------------------- | ------------------------- | --------------------------------------------------------------- |
| `users`                                                       | `users_self`              | the person themselves                                           |
| `household_members`                                           | `household_members_self`  | the person themselves                                           |
| `households`                                                  | `households_member`       | anyone in the household                                         |
| `pregnancies`, `children`, `appointments`, `subscriptions`    | `*_household`             | anyone in the household                                         |
| `device_tokens`                                               | `device_tokens_household` | anyone in the household; only the person themselves can add one |
| `stage_progress`, `item_state`, `reminders`, `content_events` | `*_self`                  | the person themselves                                           |

`stage_packs`, `content_sources`, `link_catalogue` and `feature_flags` are
deliberately unprotected. They are the same for everybody, and a policy on them
would be a policy that says "yes" to every row.

The policies read two functions:

```sql
app_user_id()       -- nullif(current_setting('app.user_id', true), '')::uuid
app_household_ids() -- the households that user belongs to
```

`current_setting('app.user_id', true)` returns NULL when the setting was never
set, so the policy evaluates to NULL and the answer is no rows. It fails
closed. The `nullif(..., '')` is there because a setting that was explicitly
cleared comes back as the empty string, and `''::uuid` is an error rather than
a NULL — an error inside a policy is a 500, and a NULL is an empty page.

### The deployment requirement this creates

**Row-level security is only enforced for a role that is not a superuser and
does not own the table.** PGlite connects as `postgres`, which is a superuser,
and a superuser bypasses every policy even with `force row level security` set.
The first probe of this migration appeared to do nothing for exactly that
reason.

So the application must connect as an ordinary role — `app_user` in the tests —
that has been granted `usage` on the schema and the table privileges it needs.
If it connects as the owner, the policies are decorative and every query returns
everything. This is a runbook item, not a code item, and it is the one thing
about this migration that a test cannot prove for production.

The tests do prove it for a real Postgres: `repo.test.ts` creates `app_user`,
switches to it with `set local role`, and then runs `select ... from pregnancies`
with **no `where` clause at all**. It gets back one row, not two.

### Why both RLS and a `where` clause

The repository layer in `src/repo.ts` also filters by `scope.userId` or
`scope.householdId` in every query. That is belt and braces, and it is
deliberate. A query that relies only on RLS is a query that silently returns
everything the day someone connects as the owner, or runs a migration, or adds
a table and forgets the policy. A query that relies only on its `where` clause
is one typo away from a cross-household read. Neither alone is enough.

## Seeding

`pnpm db:seed` fills a local database with fixtures: three households, five people, two pregnancies, two children, forty item states, fourteen settled weeks, five appointments, two reminders, three subscriptions and all 85 stage packs. It reads `DATABASE_URL` and refuses any host that is not `localhost`, `127.0.0.1`, `[::1]` or empty unless `--force` is passed, because it deletes the personal tables before it inserts.

Every id is fixed — `00000000-0000-4000-8000-<n>` — so the seed is idempotent and a test can assert against a literal. The stage packs are upserted rather than cleared, because they are content and deleting them would cascade to `stage_progress` and null out `item_state.stage_pack_id`. `--no-packs` skips them when they are already there.

The fixtures are shaped around the screens rather than the tables. Maya is at week 28 with two pins, a settled week and a forced week; Priya is at week 6 with almost nothing done; Ingrid is four months postpartum. That spread is what makes the cross-household tests meaningful — `listItemState` for two people returns different rows, and the test asserts it.

## Auth

Four tables, added by `0003_auth`. They are the shape `@auth/drizzle-adapter` expects, with two deliberate differences.

**`sessions` is a table, not a JWT.** A JWT session cannot be revoked, so a stolen laptop stays signed in until the token expires and "sign out everywhere" is a lie. A row can be deleted. The cost is a read on every request that needs the session, which is a primary-key lookup.

**`verification_tokens` holds a hash, never the token that was sent.** Auth.js sends the raw token in the URL and stores `sha256(token + secret)`. That is what stops a copy of the database from being a set of working sign-in links. The primary key is `(identifier, token)`, and the adapter consumes a token with a `delete … returning`, so a link works once and the row is gone.

**`auth_attempts` is ours, not Auth.js's.** Auth.js has no hook between "someone asked for a link" and "an email is sent", so the rate limit sits in front of the route handler and needs somewhere to count. The key is the email address, because the harm being prevented is filling one person's inbox. `checkRateLimit` only reads; `recordAttempt` writes. Keeping them apart is what stops a refused request from extending its own lockout.

**`users.email_verified` and `users.image` were added here** because the adapter writes them. `email_verified` is a timestamp rather than a boolean, which is what the adapter's `AdapterUser` type expects and what lets a future screen say when it was confirmed.

**`users.email` stays `citext`.** The adapter's `DefaultPostgresColumn` type does not accept a `customType`, so the table map is cast once in `apps/web/src/lib/auth/config.ts`. Rewriting a merged migration to suit a library's type would have been the wrong trade: case-insensitive email is a property of the product, not of the library.

## Households

`0004_household` adds the policies that make a household a shared thing rather
than a label on one person's row.

| Policy                       | Table               | Effect                                                        |
| ---------------------------- | ------------------- | ------------------------------------------------------------- |
| `household_members_cohorted` | `household_members` | a member can read the other memberships in their household    |
| `users_cohorted`             | `users`             | a member can read the name and address of their co-members    |
| `households_insert`          | `households`        | anyone can insert a household; the membership is checked next |

All three are permissive and are OR'd with the existing policies, so writes stay
exactly as they were: `household_members_self` and `users_self` are `for all`
and still require `user_id = app_user_id()`.

**`users_cohorted` is a deliberate privacy decision.** A household is a trust
boundary: the people in it are raising the same child, and a partner who cannot
see the other parent's name cannot be shown a member list at all. So co-members
can read each other's `name`, `email` and `image`. They cannot read each other's
`item_state`, `stage_progress`, `reminders` or `content_events` — those stay
self-only, which is what makes "your own notes stay yours" true rather than
aspirational. If a future feature needs a private field on `users`, it needs a
column-level grant or a separate table, not a wider policy.

### `app_household_ids()` is `security definer`

The co-member policy on `household_members` calls `app_household_ids()`, and
that function reads `household_members`. Postgres refuses the cycle with
`infinite recursion detected in policy for relation "household_members"`.
`security definer` breaks it by reading the table as the function's owner.

That creates an escalation surface, so the function pins its search path:

```sql
create or replace function app_household_ids()
returns setof uuid
language sql
security definer
set search_path = public, pg_temp
stable
as $$ ... $$;
```

Without the pinned `search_path`, a caller could create a `household_members`
table in a schema earlier on the path and the function would read it with the
owner's privileges.

**The owner matters in production, and no test here can prove it.** In PGlite
the owner is `postgres`, a superuser, which bypasses RLS — so the function
works for the wrong reason. In production the migration role must own the
function and must not itself be subject to `force row level security` on
`household_members`, or the recursion returns. This is a runbook item.

### Creating and leaving

`createHousehold` is one CTE — the household insert and the first parent's
membership cannot come apart — and it is idempotent, returning the existing
household with `created: false`. It is called from `events.createUser` at
sign-up and from `ensureScope` when a signed-in user has none, so the invariant
is that every signed-in user has a household.

`leaveHousehold` deletes the household when the last member leaves, because a
household with no members is unreachable by every policy and every query.
Access is revoked by the delete itself: `app_household_ids()` reads
`household_members`, so the next transaction sees nothing. There is no cache and
no token to expire.

`ensureScope` catches `NoHouseholdError`, creates a household, and re-reads, so
leaving your last household gives you a fresh one of your own rather than a 500.

`removeMember` has no "last parent" guard because reaching it means a parent is
removing somebody else, which implies at least two parents. `setMemberRole`
does have one, because a parent can demote themselves.

## Invites

`household_invites` is the one table whose rows are created by a member and
consumed by a stranger.

| Column         | Why                                                                              |
| -------------- | -------------------------------------------------------------------------------- |
| `id`           | The handle the settings page revokes by.                                         |
| `household_id` | `on delete cascade`. A household that goes takes its invites.                    |
| `role`         | Checked against the same four values as `household_members.role`.                |
| `token_hash`   | `unique`. The SHA-256 of the token, never the token.                             |
| `created_by`   | `on delete set null`, so removing a parent does not remove the invite they made. |
| `expires_at`   | Seven days.                                                                      |
| `used_at`      | Set by the accept function, in the same transaction that reads it.               |
| `revoked_at`   | Set by a parent. Checked by the accept function.                                 |

Two indexes: `household_id` for the settings list, and `expires_at` for pruning.

### The policy

`household_invites_household` is `for all` scoped to `app_household_ids()`. That
means a member can see and revoke their household's invites, and nobody can read
an invite by its token through this policy — holding the link is not the same as
being in the household. The two functions below are how a stranger gets in.

### `preview_household_invite(p_token_hash)`

`security definer`, `stable`, returns `(household_name, inviter_name, role)` and
no row at all for an invite that is expired, used or revoked. `inviter_name` is
`coalesce(u.name, u.email)`, because a name is optional and "Someone invited you"
is worse than an address.

### `accept_household_invite(p_token_hash, p_user_id)`

`security definer` plpgsql. It selects the invite `for update` — so two people
racing the same link cannot both win — sets `used_at`, deletes the caller's other
memberships and any household left empty, then inserts the new membership with
`on conflict (household_id, user_id) do update set role`. It returns the
household id, or NULL for a dead link.

Joining means leaving because a person is in one household at a time:
`scopeFor` picks the oldest membership, so a second one would silently do
nothing.

Both functions pin `set search_path = public, pg_temp` for the same reason
`app_household_ids()` does. The owner requirement in "The deployment requirement
this creates" applies to these two as well.

### Why the hash has no secret

`hashInviteToken` is a plain SHA-256, unlike the sign-in token, which is hashed
with `AUTH_SECRET`. A sign-in token is derived from an email address and a
timestamp, so a secret is what makes its hash unguessable. An invite token is 256
random bits, so there is nothing to guess, and mixing in a secret would only mean
that rotating it invalidates every outstanding invite.

## Shared pins

`shared_items` is what one person in a household has chosen to show the others.

| Column          | Type        | Notes                         |
| --------------- | ----------- | ----------------------------- |
| `household_id`  | uuid        | → `households`, cascade       |
| `item_id`       | text        | the action's id from the pack |
| `stage_pack_id` | text        | → `stage_packs`, **set null** |
| `title`         | text        | the only content that travels |
| `pack_title`    | text        | "Week 28", for context        |
| `shared_by`     | uuid        | → `users`, cascade            |
| `created_at`    | timestamptz |                               |

Primary key `(household_id, item_id)`, so re-sharing updates the title rather
than duplicating the row. One index on `household_id`.

### There is no `note` column, and that is the design

The obvious way to share a pin is a `shared` boolean on `item_state`. It is the
wrong way. `item_state` is self-only by policy, so a partner cannot read another
person's row — and that is exactly what keeps a note private. A flag would have
meant widening the policy so a partner could read the row, and then the note is
one forgotten `select` away from being visible.

Sharing is therefore a **copy** into a table that has nowhere to put a note. "A
partner cannot see your notes" is true because there is nowhere for a note to be,
not because a query filters it. A test asserts the column list, so a migration
that adds a `note` column fails a test rather than quietly widening what a
partner can read.

### The policy

`shared_items_household` is `for all`:

```sql
using (household_id in (select app_household_ids()))
with check (household_id in (select app_household_ids()) and shared_by = app_user_id())
```

The `with check` stops a partner forging `shared_by` and attributing a pin to
somebody else. The `using` deliberately lets them delete a pin they did not
share: it is a shared surface, and an owner-only unshare would leave a pin stuck
on a partner's page forever.

### `stage_packs` is synced by the app

`shared_items.stage_pack_id` references `stage_packs`, and so do `item_state` and
`stage_progress`. The table is not a cache — a pack that is not in it cannot be
referenced — so the app calls `syncPacks(sql, PACKS)` from `getDb()` after the
migrations run. Before that, `stage_packs` was empty in dev and in e2e and every
share returned 500 on the foreign key. `syncPacks` takes the pack list as an
argument rather than importing it, because `@ninetothree/content` is only a
devDependency of this package; the seed calls the same function.

## Assigned jobs

`jobs` is one person in a household handing one action to another. It is not a
shared pin with an owner: a shared pin says "this matters to us", a job says "you
are doing this one", and it has a status that moves.

| Column          | Type        | Notes                                       |
| --------------- | ----------- | ------------------------------------------- |
| `id`            | uuid        | pk, `gen_random_uuid()`                     |
| `household_id`  | uuid        | → `households`, cascade                     |
| `item_id`       | text        | the action's id from the pack               |
| `stage_pack_id` | text        | → `stage_packs`, **set null**               |
| `title`         | text        | the only content that travels               |
| `pack_title`    | text        | "Week 28", for context                      |
| `assigned_to`   | uuid        | → `users`, cascade                          |
| `assigned_by`   | uuid        | → `users`, cascade                          |
| `status`        | text        | `open` / `done` / `dropped`, default `open` |
| `done_at`       | timestamptz | set exactly when `status = 'done'`          |
| `created_at`    | timestamptz |                                             |

Two indexes: `jobs_household_idx` on `household_id`, and `jobs_assigned_to_idx`
on `(assigned_to, status)` — the dashboard asks "what is open and mine" on every
load.

### `status` is a check, not a boolean

A boolean would collapse "I did it" and "we decided not to" into the same value,
and a job somebody took back should not look like a job somebody is ignoring.
`dropped` is the honest third state.

`jobs_done_needs_time` enforces the pairing in the database:

```sql
check ((status = 'done') = (done_at is not null))
```

A done job always has a time and an open or dropped one never does, so no code
path can produce a done job with no completion time. `setJobStatus` satisfies it
with `done_at = case when $3 = 'done' then now() else null end`, which also means
moving a job back to `open` clears the time rather than leaving a stale one.

### The partial unique index is the upsert mechanism

```sql
create unique index jobs_one_open_per_item_idx
  on jobs (household_id, item_id) where status = 'open';
```

Assigning the same action twice replaces the open job rather than stacking a
second identical row, and `assignJob` gets that for free:

```sql
on conflict (household_id, item_id) where status = 'open' do update set …
```

Postgres requires the index predicate to be repeated in the conflict target for a
partial index. A finished job is not covered by the index, so re-assigning
something already done starts a new job instead of reopening the old one.

### The policy

`jobs_household` is `for all`:

```sql
using (household_id in (select app_household_ids()))
with check (household_id in (select app_household_ids()) and assigned_by = app_user_id())
```

Everyone in the household sees every job, because an assignment nobody else can
see is a private note with extra steps. The `with check` stops a partner forging
`assigned_by` and attributing a job to somebody else.

Anyone in the household can move a job's status, not just the person it was
handed to. The person who asked is often the one who knows it is finished — they
were there for the appointment, or they saw the bag get packed.

## Deletion requests

Deleting an account is a request, not an event. The row records when it was asked for, when it will happen, and whether it was taken back.

| Column         | Type          | Notes                                    |
| -------------- | ------------- | ---------------------------------------- |
| `id`           | `uuid`        | `default gen_random_uuid()`              |
| `user_id`      | `uuid`        | `references users(id) on delete cascade` |
| `requested_at` | `timestamptz` | `default now()`                          |
| `purge_after`  | `timestamptz` | not null; thirty days after the request  |
| `cancelled_at` | `timestamptz` | null while the request is live           |

`deletion_requests_grace` is `check (purge_after > requested_at)`, so a request can never be due before it was made. `deletion_requests_due_idx` is a partial index on `(purge_after) where cancelled_at is null` — the purge job only ever asks for live requests that are due, and the index is exactly that question.

### The policy

```sql
create policy deletion_requests_self on deletion_requests
  for all using (user_id = app_user_id())
  with check (user_id = app_user_id());
```

A person can see and cancel their own request and nobody else's. The purge job does not go through this policy: `purgeDeleted` is unscoped, runs as the owner, and is the one place in `packages/db` that deletes a `users` row.

### `users.deleted_at` is set on request, not on purge

The account is marked the moment somebody asks, so it is visibly on its way out. Signing in again clears the mark and sets `cancelled_at` in the same transaction. Nothing is removed until the grace period ends.

### Purging has to clean up households, not just users

`appointments.household_id` references `households`, not `users`. So `delete from users` cascades the memberships, item state, progress, reminders, sessions, accounts and deletion requests — and leaves the household and its appointments behind. `purgeDeleted` therefore runs the user delete and this cleanup in one transaction:

```sql
delete from households h
 where not exists (select 1 from household_members m where m.household_id = h.id)
```

There is no legitimate memberless household in this app, because `createHousehold` inserts the household and its first parent in a single statement. The rule is the same one `leaveHousehold` uses. A household that still has somebody in it is left alone, appointments and all.

### The check constraint exists in two places

`deletion_requests_grace` is declared in `0008_deletion.up.sql` and again on the Drizzle table in `src/schema.ts`. `schema.test.ts` compares the live database against the Drizzle definitions and fails on drift, which is the only thing that keeps two descriptions of one schema honest.

## Subscriptions and entitlements

One row per household, written by the Stripe webhook and read by the billing route.

| Column                   | Type          | Notes                                                        |
| ------------------------ | ------------- | ------------------------------------------------------------ |
| `id`                     | `uuid`        | primary key, `gen_random_uuid()`                             |
| `household_id`           | `uuid`        | references `households`, cascade. **Unique** — see below     |
| `stripe_customer_id`     | `text`        | unique, nullable until a checkout completes                  |
| `stripe_subscription_id` | `text`        | unique, nullable                                             |
| `plan`                   | `text`        | check `('free','plus','family','b2b')`                       |
| `status`                 | `text`        | Stripe's own status string, not a check — Stripe adds values |
| `current_period_end`     | `timestamptz` | nullable                                                     |
| `created_at`             | `timestamptz` | default `now()`                                              |

### A household has one subscription, so `household_id` is unique

`0009_billing` drops `subscriptions_household_idx` and adds `subscriptions_household_key unique (household_id)`. The reason is not tidiness. `applyStripeEvent` writes with `on conflict (household_id) do update`, and Postgres refuses that against a plain index with `there is no unique or exclusion constraint matching the ON CONFLICT specification`. Nothing had ever written a second row, so nothing had noticed — but a webhook is the first thing that writes here without a `Scope` in hand, and **Stripe retries deliveries**. Two concurrent `checkout.session.completed` events would have produced two rows, and `getSubscription` orders by `created_at desc limit 1`, so it would have picked one at random.

Cancelling and resubscribing updates the row rather than adding a second one. Stripe keeps the subscription history; there is no reason for a second copy of it here.

### `status` is not a check constraint

`plan` is checked because it is our vocabulary — four values, and an unrecognised one falls back to free in `entitlementsFor`. `status` is Stripe's vocabulary, and Stripe adds values to it. A check constraint here would turn a new Stripe status into a failed webhook, which is a worse outcome than storing a string we do not recognise and treating it as not entitled.

### Entitlements are computed, not stored

`entitlementsFor({ plan, status })` in `src/entitlements.ts` is a pure function of the row. It returns `{ plan, fullTimeline, pinLimit, partner, offline, print, safety }`. Nothing writes an entitlement to a column, so there is no way for a stored entitlement to disagree with the rules.

- `ENTITLED_STATUSES` is `active`, `trialing` and `past_due`. **`past_due` is entitled on purpose** — Stripe retries a failed card for about two weeks, and taking a parent's current week away because a card expired is not something this product should do. `unpaid` is the end of that road and is not entitled.
- `pinLimit` is `5` on free and `null` (no limit) on paid. `canPin(entitlements, pinnedCount)` is the only place the number is read.
- `safety` is typed `readonly safety: true` on every plan. It is not a field anybody can turn off, which is what makes "never gate red flags" checkable rather than aspirational.

### The webhook is unscoped, and that is the third exception

`applyStripeEvent` takes no `Scope`. A webhook arrives with no session, so there is no scope to give it; it runs as the owner, like `purgeDeleted` and `accept_household_invite`. It is the only writer to this table that does not go through `upsertSubscription`.

The route reads `await request.text()` and never `request.json()`, because the signature is HMAC-SHA256 over `${timestamp}.${rawBody}` and re-serialising a parsed object does not reproduce the bytes Stripe signed. A bad signature is a **400**, not a 401: Stripe retries a 5xx and gives up on a 4xx, and a forged delivery should not be retried.

## Beta feedback

`feedback` holds what a parent types into `/feedback` during the beta. It exists so the beta does not need analytics or a third-party inbox: a signed-in parent writes a note, and the owner reads it with `pnpm db:feedback`.

- `user_id` references `users` with `on delete cascade`, so a note goes when the account is purged.
- `rating` is nullable and, when present, between 1 and 5. `message` is required and between 1 and 4,000 characters. `stage_label` is optional and at most 80 characters, so a long message cannot smuggle a whole page of state into a label.
- The policy `feedback_self` uses `app_user_id()` on both `using` and `with check`, exactly like `item_state`: a parent can add their own note and read only their own notes. A partner cannot read them.
- `accountExport` includes the parent's notes as `feedback`, and the CSV download lists them under `Feedback`. The beta owner's `db:feedback` runs unscoped as the connection owner, the same exception as `purgeDeleted`; the app role itself cannot read across users.

## What is deliberately not here

- **Soft delete on anything but `users`.** `users.deleted_at` exists because
  account deletion is a legal obligation with a grace period. Nothing else is
  soft-deleted, because a soft-deleted row that every query has to remember to
  filter is a bug waiting to happen.
- **Partitioning.** `content_events` is the only table that grows without bound,
  and it will not be large enough to matter for years.
- **A `sessions` table.** It is here now — see below.
