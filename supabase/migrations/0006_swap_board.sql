-- 𖹭 Step 6: the public swap board on /swap (every swap and how far it got: waiting, booked, half swapped, swapped).
-- Run once: Supabase dashboard → SQL Editor → New query → paste this whole file → Run. Safe to run again
-- (it also replaces any earlier version of the board, so run it again after an update).
-- It only ever shows pen name, book title, cover and progress. Never emails, buy links, months or notes.

drop function if exists public.swap_board(text, int);
drop function if exists public.swap_board();

create or replace function public.swap_board()
returns table (author_name text, book_title text, cover_url text, state text)
language sql stable security definer set search_path = '' as $$
  select s.author_name, s.book_title,
         case when s.cover_url ~ '^https://[^\s"''<>()]+$' then s.cover_url end,  -- only clean https links
         case when s.status = 'sent' and s.reciprocal_sent then 'swapped'      -- both letters went out
              when s.status = 'sent' then 'sent'                               -- Mae featured them, waiting on theirs
              when s.status in ('approved', 'scheduled') then 'booked'         -- confirmed, going into a letter
              else 'requested' end                                             -- waiting for Mae to look
  from public.swaps s
  where s.status <> 'declined'
  order by (s.status = 'sent' and s.reciprocal_sent),                         -- swaps still moving first, finished ones after
           s.created_at desc
  limit 200
$$;
revoke all on function public.swap_board() from public;
grant execute on function public.swap_board() to anon, authenticated, service_role;
