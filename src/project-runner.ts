import { loadConfig } from "./config/env";
import { projectRegistry } from "./project-registry";
import { ConsoleLogger } from "./shared/logger/console.logger";
import { runWithConcurrency } from "./shared/utils/promise-pool";

function parseProjectIds(raw: string | undefined): string[] {
  if (!raw || raw.trim().length === 0) {
    return ["youtube-view"];
  }

  return raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export async function runProject(): Promise<void> {
  const logger = new ConsoleLogger();
  const appConfig = loadConfig();

  const requestedProjectIds = parseProjectIds(appConfig.PROJECT_IDS);
  const selectedProjects = requestedProjectIds.map((id) => projectRegistry[id]).filter(Boolean);

  if (selectedProjects.length === 0) {
    throw new Error(
      `No valid project found in PROJECT_IDS. Requested: ${requestedProjectIds.join(", ")}`,
    );
  }

  const concurrency = appConfig.PROJECT_CONCURRENCY ?? 1;
  logger.info("Starting multi-project execution.", {
    projectIds: selectedProjects.map((project) => project.id),
    concurrency,
  });

  const tasks = selectedProjects.map((project) => async () => {
    logger.info(`Running project: ${project.id}`);
    await project.run(appConfig, logger);
    logger.success(`Project completed: ${project.id}`);
    return project.id;
  });

  const results = await runWithConcurrency(tasks, concurrency);

  const failed = results.filter((result) => result.status === "rejected");
  if (failed.length > 0) {
    failed.forEach((result, index) => {
      logger.error(`Project failed at batch result index ${index}.`, {
        reason:
          result.status === "rejected" && result.reason instanceof Error
            ? result.reason.message
            : String(result.status === "rejected" ? result.reason : "unknown"),
      });
    });

    throw new Error(`Multi-project run failed: ${failed.length}/${results.length} project(s) failed.`);
  }

  logger.success("All selected projects completed successfully.", {
    total: results.length,
  });
}
