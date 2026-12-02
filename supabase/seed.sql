-- ============================================================================
-- ALERTO-CABUYAO  |  seed.sql  (demo data for the defense)
-- Run in the Supabase SQL Editor AFTER migrations 001 to 004 and after you have
-- created the citizen, responder, and admin test accounts.
--
-- Loads 33 reports across all 18 barangays, with a mix of every status, backdated
-- timestamps, full status history, and two merged duplicates. Photo paths point at
-- demo/ folders in both storage buckets, so upload the sample photos first
-- (see the files in supabase/demo-photos).
--
-- Reporters are your first citizen account. Verifiers are your first responder
-- (or the admin if there is no responder). Dispatchers are your first admin.
-- To remove everything this script adds, run seed_cleanup.sql.
-- ============================================================================

begin;

do $$
begin
  if exists (select 1 from public.hazard_reports where before_photo_url like 'demo/%') then
    raise exception 'Demo data is already loaded. Run seed_cleanup.sql first.';
  end if;
  if (select count(*) from public.profiles where role = 'citizen' and is_active) = 0
     or (select count(*) from public.profiles where role = 'admin' and is_active) = 0 then
    raise exception 'Create an active citizen account and an active admin account first.';
  end if;
end;
$$;

-- The guard and log triggers would overwrite the backdated timestamps and write a
-- single history row. They are switched off for this load and back on at the end.
-- If this transaction fails, everything rolls back and the triggers stay enabled.
alter table public.hazard_reports disable trigger trg_hazard_reports_guard;
alter table public.hazard_reports disable trigger trg_hazard_reports_log;

create temp table seed_actors on commit drop as
select
  (select id from public.profiles where role = 'citizen' and is_active order by created_at limit 1) as citizen_id,
  (select id from public.profiles where role = 'admin' and is_active order by created_at limit 1) as admin_id,
  coalesce(
    (select id from public.profiles where role = 'responder' and is_active order by created_at limit 1),
    (select id from public.profiles where role = 'admin' and is_active order by created_at limit 1)
  ) as responder_id;

create temp table seed_rows on commit drop as
select gen_random_uuid() as id, v.*
from (values
  ('k01','Banay-banay','Busted Streetlights','High','Resolved',
   'Streetlight out at the Katapatan Mutual Homes entrance',
   'Two lamp posts at the main gate have been dark for several days. Residents walking home from the jeepney stop use their phone lights.',
   'Katapatan Mutual Homes main gate',41,5,20,52,'Electrical Maintenance Crew',
   'Replaced two lamp heads and tested the circuit at night.',0.0004,-0.0006,8,''),
  ('k02','Banay-banay','Open Drainage / Manholes','Critical','Resolved',
   'Missing manhole cover on the inner road of Katapatan Mutual Homes',
   'The cover is gone and the opening is about the size of a tricycle wheel. Children play on this street in the afternoon.',
   'Katapatan Mutual Homes inner road',33,2,6,20,'Drainage Maintenance Crew',
   'Installed a new cover and sealed the frame with concrete.',-0.0005,0.0007,11,''),
  ('k03','Banay-banay','Road Potholes','Moderate','Crew Dispatched',
   'Pothole cluster near the Katapatan Mutual Homes entrance',
   'Three potholes within a few meters. Motorcycles swerve into the opposite lane to avoid them.',
   'Katapatan Mutual Homes entrance',9,6,30,0,'City Engineering Crew A','',0.0007,0.0003,9,''),
  ('k33','Banay-banay','Road Potholes','Moderate','Duplicate / Closed',
   'Potholes by the village gate',
   'Same stretch of road as the earlier report, filed from the other side of the gate.',
   'Katapatan Mutual Homes entrance',8,0,0,0,'','',0.0008,0.0004,15,'k03'),
  ('k04','Poblacion Uno','Obstructed Sidewalks','Moderate','Resolved',
   'Stalls blocking the walkway beside Cabuyao Poblacion Plaza',
   'Pedestrians have to walk on the road because the sidewalk is full of display tables and crates.',
   'Cabuyao Poblacion Plaza',27,9,24,30,'City Engineering Crew B',
   'Walkway cleared with the barangay and edge marking repainted.',0.0003,0.0005,7,''),
  ('k05','Poblacion Uno','Damaged Public Property','Low','Verified',
   'Broken bench at Cabuyao Poblacion Plaza',
   'Two slats are missing and a screw is sticking out of the seat.',
   'Cabuyao Poblacion Plaza',6,20,0,0,'','',-0.0004,0.0002,6,''),
  ('k06','Poblacion Uno','Busted Streetlights','Moderate','Reported',
   'Flickering lamp posts around the plaza',
   'Three lamp posts flicker at night and go dark for minutes at a time.',
   'Cabuyao Poblacion Plaza',1,0,0,0,'','',0.0006,-0.0003,10,''),
  ('k07','Mamatid','Road Potholes','High','Resolved',
   'Deep potholes on the Mamatid National Highway shoulder',
   'Trucks and tricycles use this shoulder. A motorcycle rider fell here last week.',
   'Mamatid National Highway',48,4,18,70,'City Engineering Crew A',
   'Patched with cold mix asphalt and compacted.',0.0005,0.0004,12,''),
  ('k08','Mamatid','Road Potholes','High','Duplicate / Closed',
   'Pothole on the highway shoulder in Mamatid',
   'Large pothole that keeps growing after rain.',
   'Mamatid National Highway',46,0,0,0,'','',0.0006,0.0005,18,'k07'),
  ('k09','Mamatid','Fallen Utility Wires','Critical','Crew Dispatched',
   'Low hanging cable across the service road',
   'A cable sags to about head height across the service road and touches a tricycle roof when it passes.',
   'Mamatid National Highway service road',4,1,3,0,'Electrical Maintenance Crew','',-0.0006,0.0007,9,''),
  ('k10','Marinig','Open Drainage / Manholes','High','Resolved',
   'Uncovered canal beside the barangay road',
   'About two meters of the roadside canal has no slab. It fills with water during rain and cannot be seen.',
   'Beside the barangay road',22,3,10,34,'Drainage Maintenance Crew',
   'Poured a concrete slab over the open section.',0.0004,0.0003,10,''),
  ('k11','Marinig','Road Potholes','Moderate','Reported',
   'Potholes at the corner near the elementary school',
   'Several small potholes at the turn. Parents on motorcycles slow down sharply here.',
   'Near the elementary school',2,0,0,0,'','',-0.0003,-0.0005,14,''),
  ('k12','Pittland','Busted Streetlights','Low','Resolved',
   'Dark stretch along the Pittland subdivision road',
   'Four lamp posts in a row are not working.',
   'Pittland subdivision road',35,14,30,60,'Electrical Maintenance Crew',
   'Replaced the photocell controller serving the four posts.',0.0005,-0.0004,8,''),
  ('k13','Pittland','Obstructed Sidewalks','Low','Verified',
   'Parked vehicles on the sidewalk',
   'Cars are parked fully on the sidewalk every evening, forcing walkers onto the road.',
   'Pittland main road',8,18,0,0,'','',-0.0004,0.0006,13,''),
  ('k14','Gulod','Open Drainage / Manholes','Moderate','Resolved',
   'Sunken drainage grate on the Gulod road',
   'The grate dropped below the road surface and tricycle wheels get stuck.',
   'Gulod barangay road',55,12,40,96,'Drainage Maintenance Crew',
   'Reset the grate and rebuilt the concrete frame.',0.0003,0.0006,9,''),
  ('k15','Gulod','Damaged Public Property','Moderate','Crew Dispatched',
   'Broken waiting shed roof near the barangay hall',
   'Part of the roof sheet fell off and the frame is bent.',
   'Near the barangay hall',11,8,30,0,'City Engineering Crew B','',-0.0005,-0.0002,7,''),
  ('k16','Bigaa','Road Potholes','High','Resolved',
   'Wide pothole on the Bigaa main road',
   'The pothole spans most of a lane and fills with water, so drivers cannot judge the depth.',
   'Bigaa main road',30,4,12,44,'City Engineering Crew A',
   'Cut the edges, filled and compacted the lane.',0.0006,0.0002,11,''),
  ('k17','Bigaa','Fallen Utility Wires','High','Verified',
   'Leaning pole with loose wires',
   'The pole leans toward the road after the last storm and the wires hang loose.',
   'Bigaa roadside',3,10,0,0,'','',-0.0004,0.0005,10,''),
  ('k18','Sala','Busted Streetlights','Moderate','Resolved',
   'Streetlights out on the Sala road',
   'Lamp posts near the covered court are dark. People coming home late use the middle of the road.',
   'Near the covered court',44,10,36,80,'Electrical Maintenance Crew',
   'Repaired a broken line and replaced two lamp heads.',0.0003,-0.0006,9,''),
  ('k19','Sala','Obstructed Sidewalks','Low','Reported',
   'Construction materials left on the sidewalk',
   'Sand and hollow blocks have been piled on the sidewalk for over a week.',
   'Sala main road',1,0,0,0,'','',-0.0004,0.0004,12,''),
  ('k20','San Isidro','Open Drainage / Manholes','Critical','Resolved',
   'Open manhole in the middle of the road',
   'The cover is missing and nothing marks the hole. It is at a blind curve.',
   'San Isidro road curve',18,1,4,16,'Drainage Maintenance Crew',
   'Installed a new cover and placed a reflective marker.',0.0004,0.0004,8,''),
  ('k21','San Isidro','Damaged Public Property','Low','Resolved',
   'Faded and bent road sign',
   'The slow down sign near the school is bent and cannot be read from a distance.',
   'San Isidro near the school',52,26,48,110,'City Engineering Crew B',
   'Straightened and replaced the sign face.',-0.0003,-0.0004,6,''),
  ('k22','Niugan','Road Potholes','Moderate','Resolved',
   'Cracked and sunken road section',
   'The concrete road is cracked and sunk on one side, which makes jeepneys tilt.',
   'Niugan barangay road',26,7,22,48,'City Engineering Crew A',
   'Replaced the broken concrete panel.',0.0005,0.0003,10,''),
  ('k23','Niugan','Busted Streetlights','High','Reported',
   'Dark intersection',
   'Both lamp posts at the intersection are out. Several near-misses between tricycles at night.',
   'Niugan intersection',2,0,0,0,'','',-0.0005,0.0006,13,''),
  ('k24','Pulo','Obstructed Sidewalks','Moderate','Resolved',
   'Fallen tree branch on the walkway',
   'A large branch is blocking the walkway after the storm, and walkers use the lane.',
   'Pulo main road',37,11,28,66,'City Engineering Crew B',
   'Branch cut and hauled away.',0.0003,-0.0003,8,''),
  ('k25','Pulo','Open Drainage / Manholes','High','Verified',
   'Clogged drainage flooding the road',
   'The drain is blocked by garbage and the road floods after a short rain.',
   'Pulo roadside',5,14,0,0,'','',-0.0004,0.0003,12,''),
  ('k26','Butong','Road Potholes','Low','Resolved',
   'Small potholes on the Butong side street',
   'A line of small potholes along the side street, mostly a nuisance for bicycles.',
   'Butong side street',58,30,60,130,'City Engineering Crew A',
   'Filled the potholes during the scheduled patching round.',0.0004,-0.0004,9,''),
  ('k27','Diezmo','Fallen Utility Wires','Critical','Resolved',
   'Fallen wire over the road after strong winds',
   'A wire is lying across half the road and people are walking around it.',
   'Diezmo road',15,1,3,12,'Electrical Maintenance Crew',
   'Coordinated with the utility, secured and restrung the line.',-0.0003,0.0005,7,''),
  ('k28','Casile','Damaged Public Property','Moderate','Reported',
   'Bent guardrail at the road curve',
   'The guardrail at the curve was hit by a vehicle and now leans outward.',
   'Casile road curve',4,0,0,0,'','',0.0004,0.0003,16,''),
  ('k29','Baclaran','Busted Streetlights','Moderate','Resolved',
   'Lamp posts out near the barangay court',
   'Three lamp posts have not worked for weeks.',
   'Baclaran covered court',29,8,20,50,'Electrical Maintenance Crew',
   'Replaced the failed lamp heads.',0.0005,0.0002,9,''),
  ('k30','Banlic','Road Potholes','High','Verified',
   'Large pothole on the Banlic road',
   'Deep pothole near the corner. Motorcycles swerve into the opposite lane.',
   'Banlic main road',7,26,0,0,'','',0.0004,0.0004,12,''),
  ('k31','Poblacion Dos','Obstructed Sidewalks','Moderate','Resolved',
   'Sidewalk blocked by broken tiles',
   'Tiles are lifted and broken. Elderly pedestrians trip, and wheelchairs cannot pass.',
   'Poblacion Dos main street',20,6,14,40,'City Engineering Crew B',
   'Replaced the broken tiles and leveled the walkway.',0.0003,-0.0003,8,''),
  ('k32','Poblacion Tres','Open Drainage / Manholes','Moderate','Reported',
   'Overflowing manhole near the street corner',
   'Water and waste come out of the manhole after rain.',
   'Poblacion Tres corner',1,0,0,0,'','',-0.0004,0.0003,11,'')
) as v(key, barangay, category, urgency, status, title, description, landmark,
       days_ago, hv, hd, hr, crew, notes, dlat, dlng, acc, dup_of);

create temp table seed_calc on commit drop as
select
  s.*,
  b.id as barangay_id,
  ST_SetSRID(
    ST_MakePoint(ST_X(b.center::geometry) + s.dlng, ST_Y(b.center::geometry) + s.dlat),
    4326
  )::geography as location,
  now() - make_interval(days => s.days_ago) - make_interval(hours => abs(hashtext(s.key)) % 12) as created_at,
  case s.category
    when 'Busted Streetlights' then 'streetlight'
    when 'Open Drainage / Manholes' then 'drainage'
    when 'Road Potholes' then 'pothole'
    when 'Fallen Utility Wires' then 'wires'
    when 'Obstructed Sidewalks' then 'sidewalk'
    else 'property'
  end as photo
from seed_rows s
join public.barangays b on b.name = s.barangay;

alter table seed_calc add column v_at timestamptz;
alter table seed_calc add column d_at timestamptz;
alter table seed_calc add column r_at timestamptz;
alter table seed_calc add column c_at timestamptz;

update seed_calc
set v_at = case when status in ('Verified', 'Crew Dispatched', 'Resolved')
                then created_at + make_interval(hours => hv) end;
update seed_calc
set d_at = case when status in ('Crew Dispatched', 'Resolved')
                then v_at + make_interval(hours => hd) end;
update seed_calc
set r_at = case when status = 'Resolved' then d_at + make_interval(hours => hr) end,
    c_at = case when status = 'Duplicate / Closed' then created_at + interval '3 hours' end;

insert into public.hazard_reports (
  id, reporter_id, barangay_id, category, urgency, status, title, description, landmark,
  location, gps_accuracy_m, before_photo_url, after_photo_url, assigned_crew, resolution_notes,
  duplicate_of, verified_by, verified_at, dispatched_by, dispatched_at, resolved_by, resolved_at,
  created_at, updated_at
)
select
  s.id,
  a.citizen_id,
  s.barangay_id,
  s.category::public.hazard_category,
  s.urgency::public.urgency_level,
  s.status::public.report_status,
  s.title,
  s.description,
  s.landmark,
  s.location,
  s.acc,
  'demo/' || s.photo || '.jpg',
  case when s.status = 'Resolved' then 'demo/' || s.photo || '.jpg' end,
  nullif(s.crew, ''),
  nullif(s.notes, ''),
  (select p.id from seed_rows p where p.key = nullif(s.dup_of, '')),
  case when s.v_at is not null then a.responder_id end,
  s.v_at,
  case when s.d_at is not null then a.admin_id end,
  s.d_at,
  case when s.r_at is not null then a.admin_id end,
  s.r_at,
  s.created_at,
  coalesce(s.r_at, s.c_at, s.d_at, s.v_at, s.created_at)
from seed_calc s
cross join seed_actors a;

insert into public.report_status_logs (report_id, from_status, to_status, changed_by, note, created_at)
select s.id, null::public.report_status, 'Reported'::public.report_status,
       a.citizen_id, 'Report submitted', s.created_at
from seed_calc s cross join seed_actors a
union all
select s.id, 'Reported'::public.report_status, 'Verified'::public.report_status,
       a.responder_id, 'Hazard confirmed on site', s.v_at
from seed_calc s cross join seed_actors a where s.v_at is not null
union all
select s.id, 'Verified'::public.report_status, 'Crew Dispatched'::public.report_status,
       a.admin_id, 'Crew assigned: ' || s.crew, s.d_at
from seed_calc s cross join seed_actors a where s.d_at is not null
union all
select s.id, 'Crew Dispatched'::public.report_status, 'Resolved'::public.report_status,
       a.admin_id, coalesce(nullif(s.notes, ''), 'Repair completed and verified with photo'), s.r_at
from seed_calc s cross join seed_actors a where s.r_at is not null
union all
select s.id, 'Reported'::public.report_status, 'Duplicate / Closed'::public.report_status,
       a.responder_id,
       'Merged into ' || (select h.ticket_code from public.hazard_reports h
                           where h.id = (select p.id from seed_rows p where p.key = s.dup_of)),
       s.c_at
from seed_calc s cross join seed_actors a where s.c_at is not null;

insert into public.duplicate_links (primary_report_id, duplicate_report_id, linked_by, distance_m, note, created_at)
select p.id,
       s.id,
       a.responder_id,
       round(ST_Distance(p.location, s.location)::numeric, 2),
       'Same hazard, reported twice',
       s.c_at
from seed_calc s
join seed_calc p on p.key = s.dup_of
cross join seed_actors a
where s.c_at is not null;

alter table public.hazard_reports enable trigger trg_hazard_reports_guard;
alter table public.hazard_reports enable trigger trg_hazard_reports_log;

commit;

-- Quick check: expect 33 rows, 17 Resolved, 3 Crew Dispatched, 5 Verified, 6 Reported, 2 Duplicate / Closed.
select status, count(*) from public.hazard_reports
where before_photo_url like 'demo/%'
group by status
order by count(*) desc;
