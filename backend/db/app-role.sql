-- A limited login for the deployed server. Run schema.sql first, and run this once.
-- Then set a password: alter role duemate_app with login password '...';

create role duemate_app nologin;
grant usage on schema duemate to duemate_app;
grant select, insert, update on duemate.users to duemate_app;
grant select, insert, update, delete on duemate.tasks to duemate_app;
create policy backend_access on duemate.users to duemate_app using (true) with check (true);
create policy backend_access on duemate.tasks to duemate_app using (true) with check (true);
