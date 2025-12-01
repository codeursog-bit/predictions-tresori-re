/*
  Warnings:

  - You are about to drop the column `avgPaymentDelay` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `creditLimit` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `creditScore` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `paymentTerms` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `totalPaid` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `totalPurchases` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `totalPrice` on the `invoice_items` table. All the data in the column will be lost.
  - You are about to drop the column `unitPrice` on the `invoice_items` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `minStockLevel` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `purchasePrice` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `sellingPrice` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `stockQuantity` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `products` table. All the data in the column will be lost.
  - Added the required column `updated_at` to the `customers` table without a default value. This is not possible if the table is not empty.
  - Added the required column `subtotal_after_discount` to the `invoice_items` table without a default value. This is not possible if the table is not empty.
  - Added the required column `subtotal_ht` to the `invoice_items` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tax_amount` to the `invoice_items` table without a default value. This is not possible if the table is not empty.
  - Added the required column `total_ttc` to the `invoice_items` table without a default value. This is not possible if the table is not empty.
  - Added the required column `unit_price` to the `invoice_items` table without a default value. This is not possible if the table is not empty.
  - Added the required column `amount_due` to the `invoices` table without a default value. This is not possible if the table is not empty.
  - Added the required column `total_ttc` to the `invoices` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `products` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `transactions` table without a default value. This is not possible if the table is not empty.
  - Made the column `type` on table `transactions` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "alerts" ADD COLUMN "action_date" DATETIME;
ALTER TABLE "alerts" ADD COLUMN "action_taken" TEXT;

-- AlterTable
ALTER TABLE "users" ADD COLUMN "company_id" TEXT;

-- CreateTable
CREATE TABLE "invoice_payments" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "invoice_id" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "payment_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "method" TEXT NOT NULL DEFAULT 'BANK_TRANSFER',
    "reference" TEXT,
    "bank_name" TEXT,
    "cheque_number" TEXT,
    "transaction_id" TEXT,
    "fees" REAL NOT NULL DEFAULT 0,
    "notes" TEXT,
    "status" TEXT NOT NULL DEFAULT 'COMPLETED',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "invoice_payments_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "expenses" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "company_id" TEXT NOT NULL,
    "expense_number" TEXT NOT NULL,
    "supplier_name" TEXT NOT NULL,
    "supplier_email" TEXT,
    "supplier_phone" TEXT,
    "expense_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "due_date" DATETIME NOT NULL,
    "paid_date" DATETIME,
    "subtotal_ht" REAL NOT NULL DEFAULT 0,
    "total_tax" REAL NOT NULL DEFAULT 0,
    "total_ttc" REAL NOT NULL,
    "amount" REAL NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'FCFA',
    "is_paid" BOOLEAN NOT NULL DEFAULT false,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "amount_paid" REAL NOT NULL DEFAULT 0,
    "amount_due" REAL NOT NULL,
    "category" TEXT,
    "is_flexible" BOOLEAN NOT NULL DEFAULT false,
    "priority" TEXT NOT NULL DEFAULT 'MEDIUM',
    "receipt_url" TEXT,
    "invoice_url" TEXT,
    "description" TEXT,
    "notes" TEXT,
    "reference" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "expenses_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "expense_items" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "expense_id" TEXT NOT NULL,
    "product_id" TEXT,
    "description" TEXT NOT NULL,
    "quantity" REAL NOT NULL,
    "unit_price" REAL NOT NULL,
    "tax_rate" REAL NOT NULL DEFAULT 0.20,
    "tax_amount" REAL NOT NULL,
    "total_ttc" REAL NOT NULL,
    CONSTRAINT "expense_items_expense_id_fkey" FOREIGN KEY ("expense_id") REFERENCES "expenses" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "expense_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_client_stats" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "company_id" TEXT NOT NULL,
    "client_id" TEXT NOT NULL,
    "client_name" TEXT NOT NULL,
    "total_invoices" INTEGER NOT NULL DEFAULT 0,
    "total_paid" INTEGER NOT NULL DEFAULT 0,
    "paid_on_time" INTEGER NOT NULL DEFAULT 0,
    "paid_late" INTEGER NOT NULL DEFAULT 0,
    "unpaid" INTEGER NOT NULL DEFAULT 0,
    "total_revenue" REAL NOT NULL DEFAULT 0,
    "avg_invoice_amount" REAL NOT NULL DEFAULT 0,
    "average_delay_days" REAL NOT NULL DEFAULT 0,
    "max_delay_days" INTEGER NOT NULL DEFAULT 0,
    "reliability_score" REAL NOT NULL DEFAULT 0.8,
    "risk_level" TEXT NOT NULL DEFAULT 'LOW',
    "last_invoice_date" DATETIME,
    "last_payment_date" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "client_stats_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_client_stats" ("average_delay_days", "client_id", "client_name", "company_id", "created_at", "id", "last_invoice_date", "last_payment_date", "paid_on_time", "reliability_score", "total_invoices", "updated_at") SELECT "average_delay_days", "client_id", "client_name", "company_id", "created_at", "id", "last_invoice_date", "last_payment_date", "paid_on_time", "reliability_score", "total_invoices", "updated_at" FROM "client_stats";
DROP TABLE "client_stats";
ALTER TABLE "new_client_stats" RENAME TO "client_stats";
CREATE INDEX "client_stats_company_id_idx" ON "client_stats"("company_id");
CREATE INDEX "client_stats_reliability_score_idx" ON "client_stats"("reliability_score");
CREATE UNIQUE INDEX "client_stats_company_id_client_id_key" ON "client_stats"("company_id", "client_id");
CREATE TABLE "new_companies" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "address" TEXT,
    "logo" TEXT,
    "website" TEXT,
    "tax_id" TEXT,
    "registration_number" TEXT,
    "current_balance" REAL NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'FCFA',
    "country" TEXT NOT NULL DEFAULT 'CI',
    "timezone" TEXT NOT NULL DEFAULT 'Africa/Abidjan',
    "owner_id" TEXT NOT NULL,
    "plan" TEXT NOT NULL DEFAULT 'FREE',
    "plan_expiry" DATETIME,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "trial_ends_at" DATETIME,
    "max_predictions" INTEGER NOT NULL DEFAULT 5,
    "max_users" INTEGER NOT NULL DEFAULT 1,
    "max_invoices" INTEGER NOT NULL DEFAULT 50,
    "max_customers" INTEGER NOT NULL DEFAULT 20,
    "default_payment_terms" INTEGER NOT NULL DEFAULT 30,
    "default_tax_rate" REAL NOT NULL DEFAULT 0.20,
    "invoice_prefix" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "companies_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_companies" ("country", "created_at", "currency", "current_balance", "email", "id", "is_active", "max_predictions", "max_users", "name", "owner_id", "plan", "plan_expiry", "updated_at") SELECT "country", "created_at", "currency", "current_balance", "email", "id", "is_active", "max_predictions", "max_users", "name", "owner_id", "plan", "plan_expiry", "updated_at" FROM "companies";
DROP TABLE "companies";
ALTER TABLE "new_companies" RENAME TO "companies";
CREATE UNIQUE INDEX "companies_email_key" ON "companies"("email");
CREATE TABLE "new_customers" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "company_id" TEXT NOT NULL,
    "customer_number" TEXT,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "mobile" TEXT,
    "website" TEXT,
    "address" TEXT,
    "city" TEXT,
    "postal_code" TEXT,
    "country" TEXT,
    "tax_id" TEXT,
    "registration_number" TEXT,
    "contact_person" TEXT,
    "contact_title" TEXT,
    "credit_limit" REAL NOT NULL DEFAULT 0,
    "payment_terms" INTEGER NOT NULL DEFAULT 30,
    "total_purchases" REAL NOT NULL DEFAULT 0,
    "total_paid" REAL NOT NULL DEFAULT 0,
    "total_outstanding" REAL NOT NULL DEFAULT 0,
    "avg_payment_delay" INTEGER NOT NULL DEFAULT 0,
    "credit_score" REAL NOT NULL DEFAULT 0.8,
    "category" TEXT,
    "tags" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "customers_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_customers" ("address", "company_id", "email", "id", "name", "phone") SELECT "address", "company_id", "email", "id", "name", "phone" FROM "customers";
DROP TABLE "customers";
ALTER TABLE "new_customers" RENAME TO "customers";
CREATE UNIQUE INDEX "customers_customer_number_key" ON "customers"("customer_number");
CREATE INDEX "customers_company_id_idx" ON "customers"("company_id");
CREATE INDEX "customers_company_id_is_active_idx" ON "customers"("company_id", "is_active");
CREATE UNIQUE INDEX "customers_company_id_name_key" ON "customers"("company_id", "name");
CREATE TABLE "new_invoice_items" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "invoice_id" TEXT NOT NULL,
    "product_id" TEXT,
    "description" TEXT NOT NULL,
    "category" TEXT,
    "quantity" REAL NOT NULL,
    "unit_price" REAL NOT NULL,
    "discount_rate" REAL NOT NULL DEFAULT 0,
    "discount_amount" REAL NOT NULL DEFAULT 0,
    "subtotal_ht" REAL NOT NULL,
    "subtotal_after_discount" REAL NOT NULL,
    "tax_rate" REAL NOT NULL DEFAULT 0.20,
    "tax_amount" REAL NOT NULL,
    "total_ttc" REAL NOT NULL,
    "total_price" REAL NOT NULL DEFAULT 0,
    "unit" TEXT NOT NULL DEFAULT 'pcs',
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    CONSTRAINT "invoice_items_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "invoice_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_invoice_items" ("description", "id", "invoice_id", "product_id", "quantity") SELECT "description", "id", "invoice_id", "product_id", "quantity" FROM "invoice_items";
DROP TABLE "invoice_items";
ALTER TABLE "new_invoice_items" RENAME TO "invoice_items";
CREATE INDEX "invoice_items_invoice_id_idx" ON "invoice_items"("invoice_id");
CREATE INDEX "invoice_items_product_id_idx" ON "invoice_items"("product_id");
CREATE TABLE "new_invoices" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "company_id" TEXT NOT NULL,
    "invoice_number" TEXT NOT NULL,
    "reference" TEXT,
    "po_number" TEXT,
    "customer_id" TEXT NOT NULL,
    "issue_date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "due_date" DATETIME NOT NULL,
    "paid_date" DATETIME,
    "sent_date" DATETIME,
    "subtotal_ht" REAL NOT NULL DEFAULT 0,
    "discount_amount" REAL NOT NULL DEFAULT 0,
    "total_tax" REAL NOT NULL DEFAULT 0,
    "total_ttc" REAL NOT NULL,
    "shipping_cost" REAL NOT NULL DEFAULT 0,
    "amount" REAL NOT NULL DEFAULT 0,
    "currency" TEXT NOT NULL DEFAULT 'FCFA',
    "exchange_rate" REAL NOT NULL DEFAULT 1.0,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "is_paid" BOOLEAN NOT NULL DEFAULT false,
    "payment_status" TEXT NOT NULL DEFAULT 'PENDING',
    "amount_paid" REAL NOT NULL DEFAULT 0,
    "amount_due" REAL NOT NULL,
    "days_overdue" INTEGER NOT NULL DEFAULT 0,
    "probability" REAL NOT NULL DEFAULT 0.8,
    "risk_level" TEXT NOT NULL DEFAULT 'LOW',
    "predicted_payment_date" DATETIME,
    "payment_terms" INTEGER NOT NULL DEFAULT 30,
    "payment_method" TEXT,
    "late_fee_rate" REAL NOT NULL DEFAULT 0,
    "description" TEXT,
    "notes" TEXT,
    "terms" TEXT,
    "footer" TEXT,
    "reminder_sent" BOOLEAN NOT NULL DEFAULT false,
    "reminder_date" DATETIME,
    "reminder_count" INTEGER NOT NULL DEFAULT 0,
    "next_reminder_date" DATETIME,
    "viewed_at" DATETIME,
    "view_count" INTEGER NOT NULL DEFAULT 0,
    "pdf_url" TEXT,
    "attachments" TEXT,
    "signed_by" TEXT,
    "signed_at" DATETIME,
    "signature_url" TEXT,
    "is_recurring" BOOLEAN NOT NULL DEFAULT false,
    "recurring_period" TEXT,
    "next_invoice_date" DATETIME,
    "parent_invoice_id" TEXT,
    "tags" TEXT,
    "metadata" TEXT,
    "source" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "deleted_at" DATETIME,
    CONSTRAINT "invoices_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "invoices_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_invoices" ("amount", "company_id", "created_at", "customer_id", "days_overdue", "description", "due_date", "id", "invoice_number", "is_paid", "paid_date", "probability", "updated_at") SELECT "amount", "company_id", "created_at", "customer_id", "days_overdue", "description", "due_date", "id", "invoice_number", "is_paid", "paid_date", "probability", "updated_at" FROM "invoices";
DROP TABLE "invoices";
ALTER TABLE "new_invoices" RENAME TO "invoices";
CREATE UNIQUE INDEX "invoices_invoice_number_key" ON "invoices"("invoice_number");
CREATE INDEX "invoices_company_id_status_idx" ON "invoices"("company_id", "status");
CREATE INDEX "invoices_company_id_is_paid_idx" ON "invoices"("company_id", "is_paid");
CREATE INDEX "invoices_company_id_customer_id_idx" ON "invoices"("company_id", "customer_id");
CREATE INDEX "invoices_customer_id_idx" ON "invoices"("customer_id");
CREATE INDEX "invoices_due_date_idx" ON "invoices"("due_date");
CREATE INDEX "invoices_status_due_date_idx" ON "invoices"("status", "due_date");
CREATE INDEX "invoices_company_id_issue_date_idx" ON "invoices"("company_id", "issue_date");
CREATE TABLE "new_predictions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "company_id" TEXT NOT NULL,
    "prediction_days" INTEGER NOT NULL,
    "current_balance" REAL NOT NULL,
    "alerts_count" INTEGER NOT NULL DEFAULT 0,
    "trend" TEXT NOT NULL,
    "result" TEXT NOT NULL,
    "events_used" INTEGER NOT NULL DEFAULT 0,
    "model_version" TEXT NOT NULL DEFAULT '2.1',
    "data_quality" TEXT,
    "confidence" REAL NOT NULL DEFAULT 0.8,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "predictions_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_predictions" ("alerts_count", "company_id", "created_at", "current_balance", "events_used", "id", "model_version", "prediction_days", "result", "trend") SELECT "alerts_count", "company_id", "created_at", "current_balance", "events_used", "id", "model_version", "prediction_days", "result", "trend" FROM "predictions";
DROP TABLE "predictions";
ALTER TABLE "new_predictions" RENAME TO "predictions";
CREATE INDEX "predictions_company_id_created_at_idx" ON "predictions"("company_id", "created_at");
CREATE TABLE "new_products" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "company_id" TEXT NOT NULL,
    "sku" TEXT,
    "barcode" TEXT,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT,
    "brand" TEXT,
    "type" TEXT NOT NULL DEFAULT 'PRODUCT',
    "purchase_price" REAL NOT NULL DEFAULT 0,
    "selling_price" REAL NOT NULL DEFAULT 0,
    "wholesale_price" REAL,
    "tax_rate" REAL NOT NULL DEFAULT 0.20,
    "tax_included" BOOLEAN NOT NULL DEFAULT false,
    "stock_quantity" INTEGER NOT NULL DEFAULT 0,
    "min_stock_level" INTEGER,
    "max_stock_level" INTEGER,
    "reorder_point" INTEGER,
    "unit" TEXT NOT NULL DEFAULT 'pcs',
    "image_url" TEXT,
    "images" TEXT,
    "supplier_id" TEXT,
    "supplier_ref" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "is_favorite" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "products_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_products" ("category", "company_id", "description", "id", "name", "sku") SELECT "category", "company_id", "description", "id", "name", "sku" FROM "products";
DROP TABLE "products";
ALTER TABLE "new_products" RENAME TO "products";
CREATE INDEX "products_company_id_idx" ON "products"("company_id");
CREATE INDEX "products_company_id_is_active_idx" ON "products"("company_id", "is_active");
CREATE INDEX "products_company_id_category_idx" ON "products"("company_id", "category");
CREATE UNIQUE INDEX "products_company_id_sku_key" ON "products"("company_id", "sku");
CREATE TABLE "new_transactions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "company_id" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "amount" REAL NOT NULL,
    "type" TEXT NOT NULL,
    "category" TEXT,
    "client_id" TEXT,
    "client_name" TEXT,
    "invoice_id" TEXT,
    "expense_id" TEXT,
    "payment_id" TEXT,
    "description" TEXT,
    "reference" TEXT,
    "tags" TEXT,
    "metadata" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "transactions_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_transactions" ("amount", "category", "client_id", "client_name", "company_id", "created_at", "date", "description", "id", "reference", "type") SELECT "amount", "category", "client_id", "client_name", "company_id", "created_at", "date", "description", "id", "reference", "type" FROM "transactions";
DROP TABLE "transactions";
ALTER TABLE "new_transactions" RENAME TO "transactions";
CREATE UNIQUE INDEX "transactions_reference_key" ON "transactions"("reference");
CREATE INDEX "transactions_company_id_date_idx" ON "transactions"("company_id", "date");
CREATE INDEX "transactions_company_id_type_idx" ON "transactions"("company_id", "type");
CREATE INDEX "transactions_company_id_category_idx" ON "transactions"("company_id", "category");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "invoice_payments_invoice_id_idx" ON "invoice_payments"("invoice_id");

-- CreateIndex
CREATE INDEX "invoice_payments_payment_date_idx" ON "invoice_payments"("payment_date");

-- CreateIndex
CREATE UNIQUE INDEX "expenses_expense_number_key" ON "expenses"("expense_number");

-- CreateIndex
CREATE INDEX "expenses_company_id_is_paid_idx" ON "expenses"("company_id", "is_paid");

-- CreateIndex
CREATE INDEX "expenses_company_id_category_idx" ON "expenses"("company_id", "category");

-- CreateIndex
CREATE INDEX "expenses_due_date_idx" ON "expenses"("due_date");

-- CreateIndex
CREATE INDEX "expense_items_expense_id_idx" ON "expense_items"("expense_id");

-- CreateIndex
CREATE INDEX "alerts_company_id_is_resolved_idx" ON "alerts"("company_id", "is_resolved");

-- CreateIndex
CREATE INDEX "users_company_id_idx" ON "users"("company_id");
