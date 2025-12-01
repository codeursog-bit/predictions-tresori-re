-- CreateTable
CREATE TABLE "event_impacts" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "salesMultiplier" REAL NOT NULL DEFAULT 1.0,
    "paymentsMultiplier" REAL NOT NULL DEFAULT 1.0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "holiday_events" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "countryCode" TEXT NOT NULL DEFAULT 'CI',
    "type" TEXT NOT NULL,
    "impactId" INTEGER NOT NULL,
    "isRecurring" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "holiday_events_impactId_fkey" FOREIGN KEY ("impactId") REFERENCES "event_impacts" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "holiday_events_countryCode_date_idx" ON "holiday_events"("countryCode", "date");
