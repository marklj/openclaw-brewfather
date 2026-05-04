import { Type } from "@sinclair/typebox";
import type { BrewfatherClient } from "../client.js";

const BATCH_STATUSES = [
  "Planning",
  "Brewing",
  "Fermenting",
  "Conditioning",
  "Bottled",
  "Archived",
] as const;

export function createBatchesTool(client: BrewfatherClient) {
  return {
    name: "brewfather_batches",
    label: "List Brewfather Batches",
    description:
      "List batches from Brewfather. Defaults to Fermenting status. Use this to see what's currently in progress.",
    parameters: Type.Object(
      {
        status: Type.Optional(
          Type.Union(BATCH_STATUSES.map((s) => Type.Literal(s)), {
            description:
              "Filter by batch status. Defaults to Fermenting if omitted.",
          })
        ),
        limit: Type.Optional(
          Type.Number({
            minimum: 1,
            maximum: 50,
            description: "Max results to return (default 10).",
          })
        ),
      },
      { additionalProperties: false }
    ),
    execute: async (_toolCallId: string, raw: Record<string, unknown>) => {
      const status = (raw.status as string) || "Fermenting";
      const limit = String(raw.limit ?? 10);

      const batches = await client.get<unknown[]>("/batches", {
        status,
        complete: "true",
        limit,
        order_by: "brewDate",
        order_by_direction: "desc",
      });

      return JSON.stringify(batches, null, 2);
    },
  };
}

export function createBatchTool(client: BrewfatherClient) {
  return {
    name: "brewfather_batch",
    label: "Get Brewfather Batch",
    description:
      "Get full details for a single batch including measured gravity, ABV, efficiency, dates, and notes.",
    parameters: Type.Object(
      {
        id: Type.String({ description: "Batch ID from Brewfather." }),
      },
      { additionalProperties: false }
    ),
    execute: async (_toolCallId: string, raw: Record<string, unknown>) => {
      const id = raw.id as string;
      const batch = await client.get<unknown>(`/batches/${id}`, {
        include: "recipe,measuredValues",
      });
      return JSON.stringify(batch, null, 2);
    },
  };
}
