-- Every booking has a registration number, shown on the ticket and in the studio.
alter table signups add column ticket_no bigint generated always as identity;
create unique index signups_ticket_no on signups (ticket_no);
