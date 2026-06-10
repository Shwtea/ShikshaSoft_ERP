# ShikshaSoft ERP — Setup Guide

## 3 steps mein app run karo

### Step 1 — Dependencies install karo
```bash
npm install
```

### Step 2 — Supabase setup karo
1. https://supabase.com pe free account banao
2. New project banao — naam: shikshasoft
3. Settings > API se URL aur anon key copy karo
4. `.env.local.example` ka naam badal ke `.env.local` karo
5. Usme apni URL aur key daalo

### Step 3 — Database tables banao
Supabase Dashboard > SQL Editor > New Query mein yeh SQL paste karo aur Run karo:

```sql
-- Institute table (ek baar demo ke liye row insert karo)
create table institutes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_name text,
  phone text,
  city text,
  created_at timestamptz default now()
);

-- Demo institute insert karo (id yaad rakhna)
insert into institutes (id, name, owner_name, city)
values ('00000000-0000-0000-0000-000000000001', 'Mera Coaching Center', 'Aapka Naam', 'Patna');

create table batches (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid references institutes(id),
  name text not null,
  subject text,
  timing text
);

create table students (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid references batches(id),
  name text not null,
  parent_phone text,
  roll_no text
);

create table tests (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid references batches(id),
  name text not null,
  max_marks int default 100,
  test_date date
);

create table marks (
  id uuid primary key default gen_random_uuid(),
  test_id uuid references tests(id),
  student_id uuid references students(id),
  marks_obtained int,
  unique(test_id, student_id)
);
```

### Step 4 — App run karo
```bash
npm run dev
```

Browser mein jaao: http://localhost:3000

---

## Pages
- `/dashboard` — Stats aur quick actions
- `/batches` — Batch banao (Class 10 Science, etc.)
- `/students` — Chhatra jodo, batch assign karo
- `/marks` — Test banao, marks daalo, grade auto-calculate hogi

## Order of use
1. Pehle Batches page pe batch banao
2. Students page pe chhatra jodo (batch assign karo)  
3. Marks page pe test banao aur marks daalo
