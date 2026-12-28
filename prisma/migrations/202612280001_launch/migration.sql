CREATE TABLE "launch_traffic" (
  "day" DATE NOT NULL,
  "source" TEXT NOT NULL,
  "medium" TEXT NOT NULL,
  "campaign" TEXT NOT NULL,
  "referrer" TEXT NOT NULL,
  "views" INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY ("day", "source", "medium", "campaign", "referrer")
);
CREATE TABLE "waitlist" (
  "email" TEXT PRIMARY KEY,
  "source" TEXT NOT NULL,
  "medium" TEXT NOT NULL,
  "campaign" TEXT NOT NULL,
  "referrer" TEXT NOT NULL,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "waitlist_created_at_idx" ON "waitlist"("created_at");
