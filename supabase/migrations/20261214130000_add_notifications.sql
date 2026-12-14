create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  conversation_id uuid references public.conversations(id) on delete cascade,
  title text not null,
  body text not null,
  link text not null default '/messages',
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_created_idx on public.notifications(user_id, created_at desc);
alter table public.notifications enable row level security;
grant select, update on public.notifications to authenticated;
create policy "Users read own notifications" on public.notifications for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users update own notifications" on public.notifications for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  subscription jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists push_subscriptions_user_idx on public.push_subscriptions(user_id);
alter table public.push_subscriptions enable row level security;
grant select, insert, delete on public.push_subscriptions to authenticated;
create policy "Users manage own push subscriptions" on public.push_subscriptions for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create or replace function public.create_message_notification() returns trigger language plpgsql security definer set search_path = '' as $$
declare recipient uuid; sender_label text;
begin
 select case when c.buyer_id=new.sender_id then c.seller_id else c.buyer_id end into recipient from public.conversations c where c.id=new.conversation_id and (c.buyer_id=new.sender_id or c.seller_id=new.sender_id);
 if recipient is null then return new; end if;
 select coalesce(nullif(p.display_name,''),nullif(p.username,''),'Un membre') into sender_label from public.profiles p where p.id=new.sender_id;
 insert into public.notifications(user_id,conversation_id,title,body,link) values(recipient,new.conversation_id,'Nouveau message de '||coalesce(sender_label,'Un membre'),left(new.body,180),'/messages');
 return new;
end; $$;
create trigger messages_create_notification after insert on public.messages for each row execute function public.create_message_notification();
do $$ begin if exists(select 1 from pg_publication where pubname='supabase_realtime') and not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='notifications') then alter publication supabase_realtime add table public.notifications; end if; end $$;
revoke all on function public.create_message_notification() from public, anon, authenticated;
