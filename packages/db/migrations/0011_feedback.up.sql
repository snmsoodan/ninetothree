-- One row per message a signed-in parent sends from /feedback.
--
-- Beta feedback is the one thing the beta needs that the local-only store
-- cannot carry: the owner has to be able to read it. It is self-only by
-- policy, so a partner cannot read what someone wrote, and it cascades with
-- the account so deleting the account deletes the feedback.

create table feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  rating integer,
  message text not null,
  stage_label text,
  created_at timestamptz not null default now(),
  constraint feedback_rating_check check (rating is null or rating between 1 and 5),
  constraint feedback_message_check check (char_length(message) between 1 and 4000),
  constraint feedback_stage_check check (
    stage_label is null or char_length(stage_label) <= 80
  )
);

create index feedback_user_time_idx on feedback (user_id, created_at desc);

alter table feedback enable row level security;
alter table feedback force row level security;

create policy feedback_self on feedback
  for all
  using (user_id = app_user_id ())
  with check (user_id = app_user_id ());
