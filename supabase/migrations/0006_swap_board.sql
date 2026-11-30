-- 𖹭 Step 6: the public swap board on /swap (who's booked which month, and how far each swap got).
-- Run once: Supabase dashboard → SQL Editor → New query → paste this whole file → Run. Safe to run again.
-- It only ever shows pen name, book title, month and progress. Never emails, links or notes.

create or replace function public.swap_board(from_month text, months int default 3)
returns table (month text, author_name text, book_title text, state text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select s.month, s.author_name, s.book_title,
         case when s.status = 'sent' and s.reciprocal_sent then 'swapped'      -- both letters went out
              when s.status = 'sent' then 'sent'                               -- Mae featured them, waiting on theirs
              when s.status in ('approved', 'scheduled') then 'booked'         -- spot confirmed
              else 'requested' end,                                            -- waiting for Mae to look
         s.created_at
  from public.swaps s
  where s.status <> 'declined'
    and from_month ~ '^\d{4}-(0[1-9]|1[0-2])$'
    and s.month >= from_month
    and s.month < to_char((from_month || '-01')::date + make_interval(months => least(greatest(months, 1), 12)), 'YYYY-MM')
  order by s.month, case s.status when 'new' then 1 else 0 end, s.created_at
  limit 200
$$;
revoke all on function public.swap_board(text, int) from public;
grant execute on function public.swap_board(text, int) to anon, authenticated, service_role;
