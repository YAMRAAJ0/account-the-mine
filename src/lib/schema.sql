-- Lightweight PostgreSQL schema replacing Payload CMS

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'staff',
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS account (
  id TEXT PRIMARY KEY,
  "nameOfAccount" TEXT NOT NULL,
  "initialBalanceAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
  description TEXT,
  "addExpenseItems" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "expenseCreatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "expenseUpdatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS client_accounts (
  id TEXT PRIMARY KEY,
  "clientName" TEXT NOT NULL,
  "clientMobile" TEXT,
  email TEXT,
  query_license TEXT,
  mining_license TEXT,
  near_village TEXT NOT NULL DEFAULT '',
  tehsil TEXT NOT NULL DEFAULT '',
  district TEXT NOT NULL DEFAULT '',
  state TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  "clientCreatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "clientUpdatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_client_accounts_name ON client_accounts ("clientName");

CREATE TABLE IF NOT EXISTS client_transactions (
  id TEXT PRIMARY KEY,
  "voucherNo" TEXT UNIQUE,
  "clientName" TEXT NOT NULL REFERENCES client_accounts(id) ON DELETE RESTRICT,
  "workingStage" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "workingStageclient" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "totalAmount" DOUBLE PRECISION,
  "totalAmountclient" DOUBLE PRECISION,
  "remainingAmount" DOUBLE PRECISION,
  description TEXT,
  "clientCreatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "clientUpdatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  paymentstatus TEXT NOT NULL DEFAULT 'pending',
  source TEXT NOT NULL DEFAULT 'guest',
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_client_tx_client ON client_transactions ("clientName");
CREATE INDEX IF NOT EXISTS idx_client_tx_voucher ON client_transactions ("voucherNo");
CREATE INDEX IF NOT EXISTS idx_client_tx_source ON client_transactions (source);

CREATE TABLE IF NOT EXISTS vendors (
  id TEXT PRIMARY KEY,
  "vendorName" TEXT NOT NULL,
  "vendorMobile" TEXT NOT NULL DEFAULT '',
  email TEXT,
  query_license TEXT,
  mining_license TEXT,
  near_village TEXT,
  tehsil TEXT,
  district TEXT,
  state TEXT,
  country TEXT,
  "vendorCreatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "vendorUpdatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vendors_name ON vendors ("vendorName");

CREATE TABLE IF NOT EXISTS vendor_transactions (
  id TEXT PRIMARY KEY,
  "vendorName" TEXT NOT NULL REFERENCES vendors(id) ON DELETE RESTRICT,
  query_license TEXT,
  near_village TEXT,
  "workingStage" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "workingStagevendor" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "totalAmount" DOUBLE PRECISION,
  "totalAmountvendor" DOUBLE PRECISION,
  "remainingAmount" DOUBLE PRECISION,
  description TEXT,
  "vendorCreatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "vendorUpdatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  paymentstatus TEXT NOT NULL DEFAULT 'pending',
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vendor_tx_vendor ON vendor_transactions ("vendorName");

CREATE TABLE IF NOT EXISTS expenses (
  id TEXT PRIMARY KEY,
  "nameOfExpense" TEXT NOT NULL,
  "initialBalanceAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "accountTransactions" JSONB,
  description TEXT,
  "addExpenseItems" JSONB NOT NULL DEFAULT '[]'::jsonb,
  "remainingAmount" DOUBLE PRECISION,
  "expenseCreatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "expenseUpdatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role TEXT PRIMARY KEY,
  permissions JSONB NOT NULL DEFAULT '{}'::jsonb,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS login_otps (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL,
  otp_hash TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_login_otps_email_created ON login_otps (LOWER(email), created_at DESC);
