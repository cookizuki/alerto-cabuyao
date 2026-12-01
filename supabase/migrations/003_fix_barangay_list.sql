-- ============================================================================
-- ALERTO-CABUYAO  |  003_fix_barangay_list.sql
-- The seed in 001 listed Uwisan, which is not a barangay of Cabuyao, and left out
-- Banlic. This renames that row in place, so the count stays at 18 and any report
-- pointing at id 18 keeps a valid foreign key.
--
-- The centre below is approximate. Replace it, or better, load the official
-- boundary polygon into barangays.boundary so detect_barangay() stops relying on
-- nearest-centre guesses.
-- ============================================================================

update public.barangays
set name   = 'Banlic',
    slug   = 'banlic',
    center = ST_SetSRID(ST_MakePoint(121.1215, 14.2420), 4326)::geography
where name = 'Uwisan';

-- Expect 18 rows, with Banlic present and Uwisan gone.
select count(*) as total,
       bool_or(name = 'Banlic') as has_banlic,
       bool_or(name = 'Uwisan') as has_uwisan
from public.barangays;
