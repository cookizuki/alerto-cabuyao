-- Removes everything loaded by seed.sql. Status history and duplicate links
-- are deleted with the reports. Real reports are not touched.
begin;

delete from public.hazard_reports
where before_photo_url like 'demo/%' and duplicate_of is not null;

delete from public.hazard_reports
where before_photo_url like 'demo/%';

commit;
