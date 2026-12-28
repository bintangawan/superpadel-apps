-- Run in a disposable migrated database with psql -v ON_ERROR_STOP=1.
BEGIN;
DO $$
DECLARE
  venue uuid;
  other_venue uuid;
  court uuid;
  start_time timestamptz := '2027-01-01 10:00+07';
  hour interval := interval '1 hour';
BEGIN
  INSERT INTO app.venues(slug,name,status) VALUES(gen_random_uuid()::text,'A','active') RETURNING id INTO venue;
  INSERT INTO app.venues(slug,name,status) VALUES(gen_random_uuid()::text,'B','active') RETURNING id INTO other_venue;
  INSERT INTO app.courts(venue_id,name,base_rate_idr) VALUES(venue,'Court 1',100000) RETURNING id INTO court;
  INSERT INTO app.court_allocations(venue_id,court_id,kind,starts_at,ends_at) VALUES
    (venue,court,'block',start_time,start_time+hour),
    (venue,court,'block',start_time+hour,start_time+2*hour);
  BEGIN
    INSERT INTO app.court_allocations(venue_id,court_id,kind,starts_at,ends_at)
      VALUES(venue,court,'block',start_time+hour/2,start_time+2*hour);
    RAISE EXCEPTION 'overlap accepted';
  EXCEPTION WHEN exclusion_violation THEN NULL;
  END;
  BEGIN
    INSERT INTO app.court_allocations(venue_id,court_id,kind,starts_at,ends_at)
      VALUES(other_venue,court,'block',start_time+2*hour,start_time+3*hour);
    RAISE EXCEPTION 'cross-venue allocation accepted';
  EXCEPTION WHEN foreign_key_violation THEN NULL;
  END;
  UPDATE app.court_allocations SET released_at=now() WHERE court_id=court;
  INSERT INTO app.court_allocations(venue_id,court_id,kind,starts_at,ends_at)
    VALUES(venue,court,'block',start_time,start_time+2*hour);
  BEGIN
    INSERT INTO app.reminder_quota(venue_id,local_month,used) VALUES(venue,'2027-01',101);
    RAISE EXCEPTION 'quota exceeded';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
END $$;
ROLLBACK;
