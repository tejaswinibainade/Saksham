-- ============================================================
-- SAKSHAM - INITIAL DATABASE SCHEMA
-- Target: Supabase PostgreSQL
-- Based on:
-- 1. Prisma contract.prisma
-- 2. SAKSHAM SDD Section 4 and Section 10
-- 3. SAKSHAM API Contract
--
-- Creates:
-- 17 ENUM TYPES
-- 16 TABLES
-- 12 INDEXES
--
-- IMPORTANT:
-- Run this script only once on an empty database.
-- This script does not configure Storage, Auth providers,
-- API permissions, or Row Level Security policies.
--
-- supabase_uid is unique but does not have a foreign key
-- to auth.users. The backend verifies the Supabase identity.
-- ============================================================


-- ============================================================
-- 1. ENUM TYPES
-- ============================================================

create type user_role as enum (
  'WORKER',
  'EMPLOYER',
  'ADMIN'
);

create type language_code as enum (
  'EN',
  'HI',
  'MR'
);

create type account_status as enum (
  'ACTIVE',
  'DISABLED'
);

create type availability_status as enum (
  'AVAILABLE',
  'BUSY',
  'UNAVAILABLE'
);

create type employer_type as enum (
  'HOUSEHOLD',
  'CONTRACTOR',
  'INDUSTRY'
);

create type trust_badge_status as enum (
  'PENDING',
  'VERIFIED',
  'REJECTED'
);

create type job_status as enum (
  'OPEN',
  'FILLED',
  'CLOSED',
  'COMPLETED',
  'CANCELLED'
);

create type application_status as enum (
  'APPLIED',
  'OFFERED',
  'DECLINED',
  'ACCEPTED',
  'REJECTED',
  'WITHDRAWN'
);

create type toli_status as enum (
  'ACTIVE',
  'INACTIVE'
);

create type membership_status as enum (
  'PENDING',
  'ACTIVE',
  'REMOVED'
);

create type group_request_status as enum (
  'PENDING',
  'ACCEPTED',
  'REJECTED'
);

create type attendance_status as enum (
  'PENDING',
  'CHECKED_IN',
  'COMPLETED'
);

create type payment_mode as enum (
  'UPI',
  'CASH'
);

create type payment_status as enum (
  'PENDING_CONFIRMATION',
  'CONFIRMED',
  'DISPUTED'
);

create type record_type as enum (
  'RATING',
  'DISPUTE'
);

create type resolution_status as enum (
  'OPEN',
  'UNDER_REVIEW',
  'RESOLVED',
  'REJECTED'
);

create type notification_channel as enum (
  'PUSH',
  'SMS'
);


-- ============================================================
-- 2. USERS
-- ============================================================

create table users (
  user_id uuid primary key default gen_random_uuid(),
  phone_number text not null unique,
  supabase_uid uuid not null unique,
  role user_role,
  preferred_lang language_code not null default 'EN',
  is_verified boolean not null default false,
  account_status account_status not null default 'ACTIVE',
  push_enabled boolean not null default false,
  sms_enabled boolean not null default false,
  created_at timestamp(3) without time zone not null default now()
);


-- ============================================================
-- 3. WORKER PROFILES
-- ============================================================

create table worker_profiles (
  worker_id uuid primary key references users(user_id),
  full_name text not null,
  primary_skill text not null,
  experience_years integer not null,
  daily_wage_rate numeric not null
    check (daily_wage_rate >= 1),
  photo_url text,
  latitude double precision not null,
  longitude double precision not null,
  upi_id text,
  qr_token text not null unique,
  avg_rating numeric not null default 0,
  availability_status availability_status not null default 'AVAILABLE',
  skill_tags text[] not null default '{}'
);


-- ============================================================
-- 4. EMPLOYER PROFILES
-- ============================================================

create table employer_profiles (
  employer_id uuid primary key references users(user_id),
  business_or_name text not null,
  employer_type employer_type not null,
  address text not null,
  id_proof_url text,
  business_proof_url text,
  trust_badge_status trust_badge_status not null default 'PENDING',
  rejection_reason text,
  avg_rating numeric not null default 0
);


-- ============================================================
-- 5. JOBS
-- ============================================================

create table jobs (
  job_id uuid primary key default gen_random_uuid(),
  employer_id uuid not null references employer_profiles(employer_id),
  title text not null,
  description text not null,
  skill_required text not null,
  wage_per_day numeric not null
    check (wage_per_day >= 1),
  workers_needed integer not null
    check (workers_needed >= 1),
  address text not null,
  latitude double precision not null,
  longitude double precision not null,
  work_date date not null,
  start_time time without time zone not null,
  status job_status not null default 'OPEN',
  created_at timestamp(3) without time zone not null default now()
);


-- ============================================================
-- 6. TOLIS
-- ============================================================

create table tolis (
  toli_id uuid primary key default gen_random_uuid(),
  toli_name text not null,
  leader_worker_id uuid not null references worker_profiles(worker_id),
  primary_skill text not null,
  description text,
  latitude double precision not null,
  longitude double precision not null,
  member_limit integer
    check (member_limit is null or member_limit >= 1),
  status toli_status not null default 'ACTIVE',
  created_at timestamp(3) without time zone not null default now(),
  area text
);


-- ============================================================
-- 7. TOLI MEMBERS
-- ============================================================

create table toli_members (
  toli_member_id uuid primary key default gen_random_uuid(),
  toli_id uuid not null references tolis(toli_id),
  worker_id uuid not null references worker_profiles(worker_id),
  membership_status membership_status not null default 'PENDING',
  joined_at timestamp(3) without time zone,

  constraint uq_toli_member
    unique (toli_id, worker_id)
);


-- ============================================================
-- 8. JOB APPLICATIONS
-- ============================================================

create table job_applications (
  application_id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(job_id),
  worker_id uuid not null references worker_profiles(worker_id),
  toli_id uuid references tolis(toli_id),
  status application_status not null default 'APPLIED',
  applied_at timestamp(3) without time zone not null default now(),

  constraint uq_job_worker_application
    unique (job_id, worker_id)
);


-- ============================================================
-- 9. GROUP HIRING REQUESTS
-- ============================================================

create table group_hiring_requests (
  group_request_id uuid primary key default gen_random_uuid(),
  toli_id uuid not null references tolis(toli_id),
  employer_id uuid not null references employer_profiles(employer_id),
  job_id uuid not null references jobs(job_id),
  workers_required integer not null
    check (workers_required >= 1),
  request_status group_request_status not null default 'PENDING',
  created_at timestamp(3) without time zone not null default now()
);


-- ============================================================
-- 10. ATTENDANCE LOGS
-- ============================================================

create table attendance_logs (
  attendance_id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(job_id),
  worker_id uuid not null references worker_profiles(worker_id),
  morning_otp_hash text,
  evening_otp_hash text,
  morning_otp_attempts integer not null default 0
    check (morning_otp_attempts between 0 and 3),
  evening_otp_attempts integer not null default 0
    check (evening_otp_attempts between 0 and 3),
  otp_expires_at timestamp(3) without time zone,
  check_in_time timestamp(3) without time zone,
  check_out_time timestamp(3) without time zone,
  status attendance_status not null default 'PENDING',

  constraint uq_attendance_job_worker
    unique (job_id, worker_id)
);


-- ============================================================
-- 11. WAGE PASSBOOK
-- One attendance can have multiple ledger records.
-- Corrections are stored as new rows linked to the original.
-- ============================================================

create table wage_passbook (
  ledger_id uuid primary key default gen_random_uuid(),
  attendance_id uuid not null references attendance_logs(attendance_id),
  worker_id uuid not null references worker_profiles(worker_id),
  employer_id uuid not null references employer_profiles(employer_id),
  amount_inr numeric not null
    check (amount_inr >= 1),
  payment_mode payment_mode not null,
  payment_status payment_status not null default 'PENDING_CONFIRMATION',
  upi_ref_no text,
  note text,
  corrects_ledger_id uuid references wage_passbook(ledger_id),
  recorded_at timestamp(3) without time zone not null default now()
);


-- ============================================================
-- 12. DISPUTES AND RATINGS
-- ============================================================

create table disputes_ratings (
  record_id uuid primary key default gen_random_uuid(),
  record_type record_type not null,
  job_id uuid not null references jobs(job_id),
  attendance_id uuid references attendance_logs(attendance_id),
  ledger_id uuid references wage_passbook(ledger_id),
  raised_by_id uuid not null references users(user_id),
  target_user_id uuid not null references users(user_id),
  rating_score integer
    check (rating_score between 1 and 5),
  rating_tags text[] not null default '{}',
  comment text,
  dispute_reason text,
  resolution_status resolution_status not null default 'OPEN',
  admin_notes text,
  created_at timestamp(3) without time zone not null default now(),

  constraint uq_job_rater_target_record
    unique (job_id, raised_by_id, target_user_id, record_type),

  constraint rating_or_dispute_fields check (
    (
      record_type = 'RATING'
      and rating_score is not null
    )
    or
    (
      record_type = 'DISPUTE'
      and dispute_reason is not null
    )
  )
);


-- ============================================================
-- 13. DISPUTE MESSAGES
-- At least one of message or photo_path is required.
-- ============================================================

create table dispute_messages (
  dispute_message_id uuid primary key default gen_random_uuid(),
  dispute_id uuid not null references disputes_ratings(record_id),
  sender_id uuid not null references users(user_id),
  message text,
  photo_path text,
  created_at timestamp(3) without time zone not null default now(),

  constraint dispute_message_has_content check (
    nullif(btrim(message), '') is not null
    or nullif(btrim(photo_path), '') is not null
  )
);


-- ============================================================
-- 14. REPORTS
-- ============================================================

create table reports (
  report_id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references users(user_id),
  reported_id uuid not null references users(user_id),
  reason text not null,
  details text,
  resolved_at timestamp(3) without time zone,
  created_at timestamp(3) without time zone not null default now()
);


-- ============================================================
-- 15. AUDIT LOGS
-- ============================================================

create table audit_logs (
  audit_log_id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references users(user_id),
  action text not null,
  target_id uuid not null,
  reason text,
  created_at timestamp(3) without time zone not null default now()
);


-- ============================================================
-- 16. NOTIFICATIONS
-- delivery_status is text, matching the Prisma contract.
-- ============================================================

create table notifications (
  notification_id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(user_id),
  message text not null,
  channel notification_channel not null,
  delivery_status text not null,
  is_read boolean not null default false,
  created_at timestamp(3) without time zone not null default now()
);


-- ============================================================
-- 17. FCM TOKENS
-- ============================================================

create table fcm_tokens (
  token_id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(user_id),
  token text not null unique,
  created_at timestamp(3) without time zone not null default now()
);


-- ============================================================
-- 18. INDEXES
-- ============================================================

create index idx_jobs_employer
  on jobs(employer_id);

create index idx_jobs_work_date_status
  on jobs(work_date, status);

create index idx_jobs_skill
  on jobs(skill_required);

create index idx_applications_worker
  on job_applications(worker_id);

create index idx_applications_job_status
  on job_applications(job_id, status);

create index idx_toli_members_worker
  on toli_members(worker_id);

create index idx_group_requests_toli
  on group_hiring_requests(toli_id);

create index idx_attendance_worker
  on attendance_logs(worker_id);

create index idx_wage_worker_recorded
  on wage_passbook(worker_id, recorded_at desc);

create index idx_disputes_target_status
  on disputes_ratings(target_user_id, resolution_status);

create index idx_notifications_user_read
  on notifications(user_id, is_read);

create index idx_fcm_tokens_user
  on fcm_tokens(user_id);


-- ============================================================
-- END OF SAKSHAM DATABASE SCHEMA
-- ============================================================