import fs from "node:fs";
import path from "node:path";
import * as XLSX from "xlsx";
import { AppConfig } from "./config/env";
import YouTubeViewFlow from "./features/youtube-view";
import { Logger } from "./shared/contracts/logger.interface";

export interface ProjectDefinition {
  id: string;
  run: (appConfig: AppConfig, logger: Logger) => Promise<void>;
}

function loadProfileNamesFromExcel(filePath: string): string[] {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Profile file not found: ${filePath}`);
  }

  const workbook = XLSX.readFile(filePath);
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error(`Excel file has no sheets: ${filePath}`);
  }

  const sheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<(string | number | null)[]>(sheet, {
    header: 1,
    raw: false,
    defval: "",
  });

  const rawNames = rows
    .map((row) => String(row[0] ?? "").trim())
    .filter((value) => value.length > 0);

  const names = rawNames.filter((value) => value.toLowerCase() !== "profile name");
  const uniqueNames = Array.from(new Set(names));

  if (uniqueNames.length === 0) {
    throw new Error(`No profile names found in column A: ${filePath}`);
  }

  return uniqueNames;
}

async function runYouTubeViewProject(appConfig: AppConfig, logger: Logger): Promise<void> {
  const flow = new YouTubeViewFlow();
  const profilesFilePath = path.join(process.cwd(), "profiles.xlsx");
  const profileNames = loadProfileNamesFromExcel(profilesFilePath);

  const youtubeUrl =
    appConfig.YOUTUBE_URL ??
    flow.flowConfig.globalInput.find((i) => i.key === "youtubeUrl")?.defaultValue ??
    "https://www.youtube.com";
  const minViewDuration =
    appConfig.MIN_VIEW_DURATION ??
    flow.flowConfig.globalInput.find((i) => i.key === "minViewDuration")?.defaultValue ??
    30;
  const maxViewDuration =
    appConfig.MAX_VIEW_DURATION ??
    flow.flowConfig.globalInput.find((i) => i.key === "maxViewDuration")?.defaultValue ??
    60;

  logger.info("Loaded profiles from Excel.", {
    filePath: profilesFilePath,
    total: profileNames.length,
  });

  await flow.run(
    flow.createRunParams({
      antidetect: {
        profileSettings: profileNames.map((profileName) =>
          flow.createProfileSetting(profileName, {
            profileName,
          }),
        ),
      },
      execution: {
        concurrency: appConfig.PROJECT_CONCURRENCY ?? 1,
        maxRetries: 0,
      },
      window: {
        width: 1280,
        height: 720,
        scale: 1,
      },
      globalInput: {
        youtubeUrl,
        minViewDuration,
        maxViewDuration,
      },
    }),
  );
}

export const projectRegistry: Record<string, ProjectDefinition> = {
  "youtube-view": {
    id: "youtube-view",
    run: runYouTubeViewProject,
  },
};
