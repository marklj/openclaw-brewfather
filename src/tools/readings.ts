import { Type } from "@sinclair/typebox";
import type { BrewfatherClient } from "../client.js";

export function createReadingsLastTool(client: BrewfatherClient) {
  return {
    name: "brewfather_readings_last",
    label: "Latest Fermentation Reading",
    description:
      "Get the most recent fermentation reading for a batch (gravity, temperature, pressure). Fast single-value check.",
    parameters: Type.Object(
      {
        batchId: Type.String({ description: "Batch ID from Brewfather." }),
      },
      { additionalProperties: false }
    ),
    execute: async (_toolCallId: string, raw: Record<string, unknown>) => {
      const id = raw.batchId as string;
      const reading = await client.get<unknown>(
        `/batches/${id}/readings/last`
      );
      return JSON.stringify(reading, null, 2);
    },
  };
}

export function createReadingsTool(client: BrewfatherClient) {
  return {
    name: "brewfather_readings",
    label: "Fermentation Readings History",
    description:
      "Get the full fermentation readings history for a batch — gravity, temp, pressure, pH over time.",
    parameters: Type.Object(
      {
        batchId: Type.String({ description: "Batch ID from Brewfather." }),
      },
      { additionalProperties: false }
    ),
    execute: async (_toolCallId: string, raw: Record<string, unknown>) => {
      const id = raw.batchId as string;
      const readings = await client.get<unknown[]>(
        `/batches/${id}/readings`
      );
      return JSON.stringify(readings, null, 2);
    },
  };
}
