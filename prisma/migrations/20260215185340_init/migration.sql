-- CreateTable
CREATE TABLE "Booking" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "googleSheetRow" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'New',
    "programType" TEXT NOT NULL,
    "isInternal" BOOLEAN NOT NULL DEFAULT false,
    "format" TEXT NOT NULL DEFAULT 'In-person',
    "gradeLevel" TEXT NOT NULL,
    "programDateOption1" DATETIME,
    "programDateOption2" DATETIME,
    "confirmedDate" DATETIME,
    "orderNumber" TEXT,
    "educatorId" INTEGER,
    "schoolName" TEXT NOT NULL,
    "schoolPhone" TEXT,
    "schoolAddress" TEXT,
    "city" TEXT,
    "zipCode" TEXT,
    "district" TEXT,
    "contactName" TEXT NOT NULL,
    "contactCell" TEXT,
    "contactEmail" TEXT NOT NULL,
    "totalSessions" INTEGER NOT NULL DEFAULT 1,
    "session1Start" TEXT,
    "session1End" TEXT,
    "session2Start" TEXT,
    "session2End" TEXT,
    "session3Start" TEXT,
    "session3End" TEXT,
    "session4Start" TEXT,
    "session4End" TEXT,
    "session5Start" TEXT,
    "session5End" TEXT,
    "totalStudents" INTEGER,
    "totalAdults" INTEGER,
    "specialRequests" TEXT,
    "adminNotes" TEXT,
    "bookingIssue" TEXT,
    "confirmationSentAt" DATETIME,
    "followUpSentAt" DATETIME,
    "calendarEventId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Booking_educatorId_fkey" FOREIGN KEY ("educatorId") REFERENCES "Educator" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Educator" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "EmailTemplate" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "programType" TEXT NOT NULL,
    "templateName" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "isFollowUp" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "EmailLog" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "bookingId" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "sentAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "recipient" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    CONSTRAINT "EmailLog_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Booking_googleSheetRow_key" ON "Booking"("googleSheetRow");

-- CreateIndex
CREATE UNIQUE INDEX "EmailTemplate_programType_key" ON "EmailTemplate"("programType");
