import { Type } from "@sinclair/typebox";
import type { BrewfatherClient } from "../client.js";

const BATCH_STATUSES = [
  "Planning",
  "Brewing",
  "Fermenting",
  "Conditioning",
  "Completed",
  "Archived",
] as const;

const gravityField = () =>
  Type.Optional(
    Type.Union([
      Type.Number({ minimum: 0.1, maximum: 1.9 }),
      Type.Null(),
    ])
  );

const volumeField = () =>
  Type.Optional(
    Type.Union([Type.Number({ minimum: 0 }), Type.Null()])
  );

export function createBatchUpdateTool(client: BrewfatherClient) {
  return {
    name: "brewfather_batch_update",
    label: "Update Brewfather Batch",
    description:
      "Update measured values and/or status on a Brewfather batch. Pass only the fields you want to change. Use null to clear a field.",
    parameters: Type.Object(
      {
        id: Type.String({ description: "Batch ID from Brewfather." }),
        status: Type.Optional(
          Type.Union(BATCH_STATUSES.map((s) => Type.Literal(s)), {
            description: "New batch status.",
          })
        ),
        measuredOg: gravityField(),
        measuredFg: gravityField(),
        measuredFirstWortGravity: gravityField(),
        measuredPreBoilGravity: gravityField(),
        measuredPostBoilGravity: gravityField(),
        measuredMashPh: Type.Optional(
          Type.Union([
            Type.Number({ minimum: 0, maximum: 14 }),
            Type.Null(),
          ])
        ),
        measuredBatchSize: volumeField(),
        measuredBoilSize: volumeField(),
        measuredKettleSize: volumeField(),
        measuredFermenterTopUp: volumeField(),
        measuredBottlingSize: volumeField(),
        carbonationTemp: Type.Optional(
          Type.Union([
            Type.Number({ minimum: -50, maximum: 100 }),
            Type.Null(),
          ])
        ),
      },
      { additionalProperties: false }
    ),
    execute: async (_toolCallId: string, raw: Record<string, unknown>) => {
      const { id, ...fields } = raw as { id: string } & Record<string, unknown>;

      // Only include fields explicitly provided (skip undefined)
      const body: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(fields)) {
        if (v !== undefined) body[k] = v;
      }

      if (Object.keys(body).length === 0) {
        return "No fields provided to update.";
      }

      const result = await client.patch<unknown>(`/batches/${id}`, body);
      return JSON.stringify(result, null, 2);
    },
  };
}
