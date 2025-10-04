-- AlterTable
ALTER TABLE "approval_users" ADD COLUMN     "canAutoApprove" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "expense_approvals" ADD COLUMN     "canAutoApprove" BOOLEAN NOT NULL DEFAULT false;
