/**
 * Fails the deploy (exit 1) when the production environment is misconfigured.
 * Run by `scripts/start-production.sh` before migrations; the rules live in
 * `lib/production-env.ts`.
 */
import { checkProductionEnv } from "../lib/production-env";

const { errors, warnings } = checkProductionEnv(process.env);
for (const warning of warnings) console.warn(`[env] warning: ${warning}`);
for (const error of errors) console.error(`[env] error: ${error}`);

if (errors.length > 0) {
  console.error(`[env] ${errors.length} configuration error(s); not starting. See agent-docs/deployment.md.`);
  process.exit(1);
}
console.log("[env] production environment looks good");
