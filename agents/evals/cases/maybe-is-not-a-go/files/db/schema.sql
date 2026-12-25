create table bookings (
  id bigint generated always as identity primary key,
  room_id bigint not null,
  user_id bigint not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null
);
