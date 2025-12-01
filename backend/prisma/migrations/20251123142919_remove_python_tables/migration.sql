/*
  Warnings:

  - You are about to drop the `event_impacts` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `holiday_events` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the column `createdAt` on the `companies` table. All the data in the column will be lost.
  - You are about to drop the column `currentBalance` on the `companies` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `companies` table. All the data in the column will be lost.
  - The primary key for the `invoices` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `clientName` on the `invoices` table. All the data in the column will be lost.
  - You are about to drop the column `companyId` on the `invoices` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `invoices` table. All the data in the column will be lost.
  - You are about to drop the column `daysOverdue` on the `invoices` table. All the data in the column will be lost.
  - You are about to drop the column `dueDate` on the `invoices` table. All the data in the column will be lost.
  - You are about to drop the column `invoiceNumber` on the `invoices` table. All the data in the column will be lost.
  - You are about to drop the column `isPaid` on the `invoices` table. All the data in the column will be lost.
  - You are about to drop the column `paidDate` on the `invoices` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `invoices` table. All the data in the column will be lost.
  - The primary key for the `payments` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `companyId` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the column `dueDate` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the column `isFlexible` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the column `isPaid` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the column `paidDate` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the column `paymentNumber` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the column `supplierName` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `payments` table. All the data in the column will be lost.
  - The primary key for the `predictions` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `alertsCount` on the `predictions` table. All the data in the column will be lost.
  - You are about to drop the column `companyId` on the `predictions` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `predictions` table. All the data in the column will be lost.
  - You are about to drop the column `currentBalance` on the `predictions` table. All the data in the column will be lost.
  - You are about to drop the column `predictionDays` on the `predictions` table. All the data in the column will be lost.
  - The primary key for the `transactions` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `companyId` on the `transactions` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `transactions` table. All the data in the column will be lost.
  - Added the required column `updated_at` to the `companies` table without a default value. This is not possible if the table is not empty.
  - Added the required column `client_name` to the `invoices` table without a default value. This is not possible if the table is not empty.
  - Added the required column `company_id` to the `invoices` table without a default value. This is not possible if the table is not empty.
  - Added the required column `due_date` to the `invoices` table without a default value. This is not possible if the table is not empty.
  - Added the required column `invoice_number` to the `invoices` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `invoices` table without a default value. This is not possible if the table is not empty.
  - Added the required column `company_id` to the `payments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `due_date` to the `payments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `payment_number` to the `payments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `supplier_name` to the `payments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `payments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `company_id` to the `predictions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `current_balance` to the `predictions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `prediction_days` to the `predictions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `company_id` to the `transactions` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "holiday_events_countryCode_date_idx";

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "event_impacts";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "holiday_events";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "client_stats" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "company_id" TEXT NOT NULL,
    "client_id" TEXT NOT NULL,
    "client_name" TEXT NOT NULL,
    "total_invoices" INTEGER NOT NULL DEFAULT 0,
    "paid_on_time" INTEGER NOT NULL DEFAULT 0,
    "average_delay_days" REAL NOT NULL DEFAULT 0,
    "reliability_score" REAL NOT NULL DEFAULT 0.8,
    "last_invoice_date" DATETIME,
    "last_payment_date" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "client_stats_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "alerts" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "company_id" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "alert_date" DATETIME NOT NULL,
    "days_until" INTEGER NOT NULL,
    "balance" REAL,
    "metadata" TEXT,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "is_resolved" BOOLEAN NOT NULL DEFAULT false,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_companies" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "current_balance" REAL NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'GNF',
    "country" TEXT NOT NULL DEFAULT 'CI',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);
INSERT INTO "new_companies" ("country", "currency", "email", "id", "name") SELECT coalesce("country", 'CI') AS "country", "currency", "email", "id", "name" FROM "companies";
DROP TABLE "companies";
ALTER TABLE "new_companies" RENAME TO "companies";
CREATE UNIQUE INDEX "companies_email_key" ON "companies"("email");
CREATE TABLE "new_invoices" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "company_id" TEXT NOT NULL,
    "invoice_number" TEXT NOT NULL,
    "client_id" TEXT,
    "client_name" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "due_date" DATETIME NOT NULL,
    "is_paid" BOOLEAN NOT NULL DEFAULT false,
    "paid_date" DATETIME,
    "days_overdue" INTEGER NOT NULL DEFAULT 0,
    "probability" REAL NOT NULL DEFAULT 0.8,
    "description" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "invoices_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_invoices" ("amount", "description", "id", "probability") SELECT "amount", "description", "id", "probability" FROM "invoices";
DROP TABLE "invoices";
ALTER TABLE "new_invoices" RENAME TO "invoices";
CREATE UNIQUE INDEX "invoices_invoice_number_key" ON "invoices"("invoice_number");
CREATE INDEX "invoices_company_id_is_paid_idx" ON "invoices"("company_id", "is_paid");
CREATE INDEX "invoices_client_id_idx" ON "invoices"("client_id");
CREATE TABLE "new_payments" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "company_id" TEXT NOT NULL,
    "payment_number" TEXT NOT NULL,
    "supplier_name" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "due_date" DATETIME NOT NULL,
    "is_paid" BOOLEAN NOT NULL DEFAULT false,
    "paid_date" DATETIME,
    "category" TEXT,
    "is_flexible" BOOLEAN NOT NULL DEFAULT false,
    "description" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "payments_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_payments" ("amount", "category", "description", "id") SELECT "amount", "category", "description", "id" FROM "payments";
DROP TABLE "payments";
ALTER TABLE "new_payments" RENAME TO "payments";
CREATE UNIQUE INDEX "payments_payment_number_key" ON "payments"("payment_number");
CREATE INDEX "payments_company_id_is_paid_idx" ON "payments"("company_id", "is_paid");
CREATE TABLE "new_predictions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "company_id" TEXT NOT NULL,
    "prediction_days" INTEGER NOT NULL,
    "current_balance" REAL NOT NULL,
    "alerts_count" INTEGER NOT NULL DEFAULT 0,
    "trend" TEXT NOT NULL,
    "result" TEXT NOT NULL,
    "events_used" INTEGER NOT NULL DEFAULT 0,
    "model_version" TEXT NOT NULL DEFAULT '2.0',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "predictions_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_predictions" ("id", "result", "trend") SELECT "id", "result", "trend" FROM "predictions";
DROP TABLE "predictions";
ALTER TABLE "new_predictions" RENAME TO "predictions";
CREATE INDEX "predictions_company_id_created_at_idx" ON "predictions"("company_id", "created_at");
CREATE TABLE "new_transactions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "company_id" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "amount" REAL NOT NULL,
    "type" TEXT,
    "category" TEXT,
    "client_id" TEXT,
    "client_name" TEXT,
    "description" TEXT,
    "reference" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "transactions_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_transactions" ("amount", "category", "date", "description", "id", "type") SELECT "amount", "category", "date", "description", "id", "type" FROM "transactions";
DROP TABLE "transactions";
ALTER TABLE "new_transactions" RENAME TO "transactions";
CREATE UNIQUE INDEX "transactions_reference_key" ON "transactions"("reference");
CREATE INDEX "transactions_company_id_date_idx" ON "transactions"("company_id", "date");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "client_stats_company_id_idx" ON "client_stats"("company_id");

-- CreateIndex
CREATE UNIQUE INDEX "client_stats_company_id_client_id_key" ON "client_stats"("company_id", "client_id");

-- CreateIndex
CREATE INDEX "alerts_company_id_severity_is_read_idx" ON "alerts"("company_id", "severity", "is_read");
