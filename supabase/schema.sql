-- Draft schema, matches src/lib/types.ts. Not applied yet.

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null,
  email text not null check (email ~* '\.edu$'),
  area text not null,
  accepted_safety_at timestamptz,
  created_at timestamptz default now()
);

-- Sensitive contact details isolated from public profile rows so browse views
-- never accidentally expose Venmo handles or phone numbers.
create table profile_contacts (
  user_id uuid primary key references profiles(id) on delete cascade,
  venmo text not null,
  phone text check (phone ~ '^[0-9]{10}$'),
  share_phone_by_default boolean not null default false,
  updated_at timestamptz default now()
);

create table carts (
  id uuid primary key default gen_random_uuid(),
  store_id text not null,
  host_id uuid not null references profiles(id),
  area text not null,
  pickup_spot text not null,
  deadline timestamptz not null,
  min_people int not null default 2 check (min_people between 2 and 6),
  status text not null default 'open' check (status in ('open','ordered','arrived','settled')),
  final_tax numeric(10,2),
  final_shipping numeric(10,2),
  order_ref text,
  created_at timestamptz default now()
);

create table cart_members (
  cart_id uuid references carts(id) on delete cascade,
  user_id uuid references profiles(id),
  items_total numeric(10,2) not null check (items_total > 0),
  items_note text,
  share_phone boolean not null default false,
  payment_state text not null default 'unpaid' check (payment_state in ('unpaid','sent','confirmed')),
  joined_at timestamptz default now(),
  primary key (cart_id, user_id)
);

create table cart_messages (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references carts(id) on delete cascade,
  user_id uuid not null references profiles(id),
  text text not null check (char_length(text) between 1 and 500),
  created_at timestamptz default now()
);

create table blocked_users (
  blocker_id uuid references profiles(id) on delete cascade,
  blocked_id uuid references profiles(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (blocker_id, blocked_id)
);

create table safety_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references profiles(id),
  target_user_id uuid not null references profiles(id),
  cart_id uuid references carts(id) on delete set null,
  reason text not null,
  details text,
  created_at timestamptz default now()
);

-- RLS plan:
-- 1. Signed-in (.edu verified) students can read open carts & public profile names/areas.
-- 2. profile_contacts.phone is only selectable by active members of a non-settled shared
--    cart where cart_members.share_phone = true and neither user blocked the other.
-- 3. profile_contacts.venmo (host only) is only selectable by active members of that cart
--    when carts.status in ('ordered', 'arrived').
-- 4. Members can update their own items_total, share_phone, and mark payment_state = 'sent'.
--    Only the host updates carts.status, final_tax, final_shipping, order_ref, removes members
--    while open, and flips payment_state to 'confirmed'.
-- 5. cart_messages are readable/insertable only by active non-blocked members of the cart.
-- 6. blocked_users and safety_reports are insertable by auth.uid() and never publicly listed.
alter table profiles enable row level security;
alter table profile_contacts enable row level security;
alter table carts enable row level security;
alter table cart_members enable row level security;
alter table cart_messages enable row level security;
alter table blocked_users enable row level security;
alter table safety_reports enable row level security;
-- TODO: policies
