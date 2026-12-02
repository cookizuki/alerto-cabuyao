-- ============================================================================
-- ALERTO-CABUYAO  |  004_analytics.sql
-- Dashboard numbers for the admin analytics page and the PDF report.
-- All three functions return rows only for admins. Merged duplicates
-- (Duplicate / Closed) are left out of every total so one hazard counts once.
-- p_from and p_to are optional. NULL means no limit on that side.
-- ============================================================================

create or replace function public.analytics_kpis(
  p_from timestamptz default null,
  p_to   timestamptz default null
)
returns table (
  total_reports    bigint,
  open_reports     bigint,
  resolved_reports bigint,
  duplicate_reports bigint,
  mttr_hours       numeric,
  median_hours     numeric,
  critical_open    bigint
)
language sql
stable
security invoker
set search_path = public
as $$
  select
    count(*) filter (where status <> 'Duplicate / Closed'),
    count(*) filter (where status in ('Reported', 'Verified', 'Crew Dispatched')),
    count(*) filter (where status = 'Resolved'),
    count(*) filter (where status = 'Duplicate / Closed'),
    round((avg(extract(epoch from (resolved_at - created_at)) / 3600.0)
           filter (where status = 'Resolved'))::numeric, 1),
    round((percentile_cont(0.5) within group
             (order by extract(epoch from (resolved_at - created_at)) / 3600.0)
           filter (where status = 'Resolved'))::numeric, 1),
    count(*) filter (where urgency = 'Critical'
                       and status in ('Reported', 'Verified', 'Crew Dispatched'))
  from public.hazard_reports
  where public.is_admin()
    and (p_from is null or created_at >= p_from)
    and (p_to is null or created_at < p_to);
$$;

create or replace function public.analytics_barangay_hotspots(
  p_from timestamptz default null,
  p_to   timestamptz default null
)
returns table (
  barangay_id      smallint,
  barangay_name    text,
  total_reports    bigint,
  open_reports     bigint,
  resolved_reports bigint,
  critical_reports bigint,
  mttr_hours       numeric
)
language sql
stable
security invoker
set search_path = public
as $$
  select
    b.id,
    b.name,
    count(r.id) filter (where r.status <> 'Duplicate / Closed'),
    count(r.id) filter (where r.status in ('Reported', 'Verified', 'Crew Dispatched')),
    count(r.id) filter (where r.status = 'Resolved'),
    count(r.id) filter (where r.urgency = 'Critical' and r.status <> 'Duplicate / Closed'),
    round((avg(extract(epoch from (r.resolved_at - r.created_at)) / 3600.0)
           filter (where r.status = 'Resolved'))::numeric, 1)
  from public.barangays b
  left join public.hazard_reports r
    on r.barangay_id = b.id
   and (p_from is null or r.created_at >= p_from)
   and (p_to is null or r.created_at < p_to)
  where public.is_admin()
  group by b.id, b.name
  order by 3 desc, b.name;
$$;

create or replace function public.analytics_breakdown(
  p_from timestamptz default null,
  p_to   timestamptz default null
)
returns table (
  kind  text,
  label text,
  total bigint
)
language sql
stable
security invoker
set search_path = public
as $$
  select 'category'::text as kind, r.category::text as label, count(*) as total
  from public.hazard_reports r
  where public.is_admin()
    and r.status <> 'Duplicate / Closed'
    and (p_from is null or r.created_at >= p_from)
    and (p_to is null or r.created_at < p_to)
  group by r.category
  union all
  select 'urgency'::text, r.urgency::text, count(*)
  from public.hazard_reports r
  where public.is_admin()
    and r.status <> 'Duplicate / Closed'
    and (p_from is null or r.created_at >= p_from)
    and (p_to is null or r.created_at < p_to)
  group by r.urgency
  order by kind, total desc;
$$;

revoke all on function public.analytics_kpis(timestamptz, timestamptz) from public, anon;
revoke all on function public.analytics_barangay_hotspots(timestamptz, timestamptz) from public, anon;
revoke all on function public.analytics_breakdown(timestamptz, timestamptz) from public, anon;
grant execute on function public.analytics_kpis(timestamptz, timestamptz) to authenticated;
grant execute on function public.analytics_barangay_hotspots(timestamptz, timestamptz) to authenticated;
grant execute on function public.analytics_breakdown(timestamptz, timestamptz) to authenticated;
