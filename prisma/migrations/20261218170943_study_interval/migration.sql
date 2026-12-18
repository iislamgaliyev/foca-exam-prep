-- CreateTable
CREATE TABLE "StudyInterval" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "topicId" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "seconds" INTEGER NOT NULL,

    CONSTRAINT "StudyInterval_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "StudyInterval_userId_startedAt_idx" ON "StudyInterval"("userId", "startedAt");

-- CreateIndex
CREATE INDEX "StudyInterval_topicId_idx" ON "StudyInterval"("topicId");

-- AddForeignKey
ALTER TABLE "StudyInterval" ADD CONSTRAINT "StudyInterval_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudyInterval" ADD CONSTRAINT "StudyInterval_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Backfill: time banked before this table existed becomes one interval per
-- topic, dated when the topic was started, so intervals add up to activeSeconds.
INSERT INTO "StudyInterval" ("id", "userId", "topicId", "startedAt", "seconds")
SELECT 'backfill_' || "id", "userId", "topicId", COALESCE("startedAt", "completedAt", CURRENT_TIMESTAMP), "activeSeconds"
FROM "TopicProgress"
WHERE "activeSeconds" > 0;
