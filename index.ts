import { definePluginEntry, type OpenClawConfig } from "openclaw/plugin-sdk/plugin-entry";
import { resolveCredentials } from "./src/config.js";
import { BrewfatherClient } from "./src/client.js";
import { createBatchesTool, createBatchTool } from "./src/tools/batches.js";
import { createReadingsLastTool, createReadingsTool } from "./src/tools/readings.js";
import { createRecipesTool, createRecipeTool } from "./src/tools/recipes.js";
import { createBatchUpdateTool } from "./src/tools/batch-update.js";
import { createInventoryTools } from "./src/tools/inventory.js";

export default definePluginEntry({
  id: "brewfather",
  name: "Brewfather",
  description:
    "Access your Brewfather account: active batches, fermentation readings, recipes, and inventory.",

  register(api) {
    const creds = resolveCredentials(api.config as OpenClawConfig);

    if (!creds) {
      console.warn(
        "[brewfather] No credentials found. Set BREWFATHER_USER_ID and BREWFATHER_API_KEY, " +
          "or configure them under plugins.entries.brewfather.config.auth in openclaw.json."
      );
      return;
    }

    const client = new BrewfatherClient(creds.userId, creds.apiKey);

    api.registerTool(createBatchesTool(client));
    api.registerTool(createBatchTool(client));
    api.registerTool(createReadingsLastTool(client));
    api.registerTool(createReadingsTool(client));
    api.registerTool(createRecipesTool(client));
    api.registerTool(createRecipeTool(client));
    api.registerTool(createBatchUpdateTool(client));
    for (const tool of createInventoryTools(client)) {
      api.registerTool(tool);
    }
  },
});
