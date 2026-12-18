-- AlterTable
ALTER TABLE "TopicProgress" ADD COLUMN     "timerLastSeenAt" TIMESTAMP(3),
ADD COLUMN     "timerPausedManually" BOOLEAN NOT NULL DEFAULT false;
