-- Events can be archived: kept in the studio, hidden from the site.
alter table events drop constraint events_status_check;
alter table events add constraint events_status_check check (status in ('draft','published','cancelled','archived'));
-- So restoring a cancelled event does not bring it back as if it were still on.
alter table events add column archived_from text;
