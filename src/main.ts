import { runProject } from "./project-runner";

async function bootstrap(): Promise<void> {
  await runProject();
}

bootstrap().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unexpected bootstrap error";
  console.error("[FATAL] Application bootstrap failed", { message });
  process.exit(1);
});
