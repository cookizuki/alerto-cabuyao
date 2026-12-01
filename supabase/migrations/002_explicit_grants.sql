-- ============================================================================
-- ALERTO-CABUYAO  |  002_explicit_grants.sql
-- New Supabase projects no longer grant table access to anon and authenticated
-- automatically. These grants give the roles the access they need. RLS policies
-- and the triggers in 001 still decide who can read or change which rows.
-- Safe to run more than once.
-- ============================================================================

grant usage on schema public to anon, authenticated;

-- Read access
grant select on public.barangays, public.hazard_reports,
                public.report_status_logs, public.duplicate_links
  to anon, authenticated;
grant select on public.profiles to authenticated;
grant select on public.dispatch_queue to authenticated;

-- Write access
grant update on public.profiles to authenticated;
grant insert, update on public.hazard_reports to authenticated;
grant insert, update, delete on public.barangays to authenticated;

-- Sequence used by the ticket_code default
grant usage on sequence public.hazard_ticket_seq to authenticated;

-- Functions called inside RLS policies and by the app
grant execute on function
  public.is_system_context(),
  public.current_user_role(),
  public.is_admin(),
  public.is_staff(),
  public.can_manage_barangay(smallint),
  public.detect_barangay(double precision, double precision)
  to anon, authenticated;

-- TRUNCATE ignores RLS, so client roles should never hold it.
revoke truncate, references, trigger on
  public.barangays, public.profiles, public.hazard_reports,
  public.report_status_logs, public.duplicate_links
  from anon, authenticated;
