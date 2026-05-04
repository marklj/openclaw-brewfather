import { Type } from "@sinclair/typebox";
import type { BrewfatherClient } from "../client.js";

type InventoryType = "fermentables" | "hops" | "yeasts" | "miscs";

function createInventoryTool(client: BrewfatherClient, type: InventoryType) {
  const label = type.charAt(0).toUpperCase() + type.slice(1, -1); // e.g. "Fermentable"
  return {
    name: `brewfather_inventory_${type}`,
    label: `List Brewfather ${label} Inventory`,
    description: `List ${type} inventory from Brewfather with current stock levels.`,
    parameters: Type.Object(
      {
        limit: Type.Optional(
          Type.Number({ minimum: 1, maximum: 50, description: "Max results (default 50)." })
        ),
      },
      { additionalProperties: false }
    ),
    execute: async (_toolCallId: string, raw: Record<string, unknown>) => {
      const limit = String(raw.limit ?? 50);
      const items = await client.get<unknown[]>(`/inventory/${type}`, {
        complete: "true",
        limit,
      });
      return JSON.stringify(items, null, 2);
    },
  };
}

function createInventoryUpdateTool(client: BrewfatherClient, type: InventoryType) {
  const label = type.charAt(0).toUpperCase() + type.slice(1, -1);
  return {
    name: `brewfather_inventory_update_${type}`,
    label: `Update Brewfather ${label} Inventory`,
    description: `Update inventory amount for a ${label.toLowerCase()} item. Use inventory for an absolute value, inventory_adjust for a relative change (positive or negative).`,
    parameters: Type.Object(
      {
        id: Type.String({ description: `${label} item ID from Brewfather.` }),
        inventory: Type.Optional(
          Type.Number({ description: "Set inventory to this absolute value." })
        ),
        inventory_adjust: Type.Optional(
          Type.Number({
            description:
              "Adjust inventory by this amount (positive to add, negative to subtract). Ignored if inventory is also provided.",
          })
        ),
      },
      { additionalProperties: false }
    ),
    execute: async (_toolCallId: string, raw: Record<string, unknown>) => {
      const { id, ...body } = raw as { id: string } & Record<string, unknown>;

      const payload: Record<string, unknown> = {};
      if (body.inventory !== undefined) payload.inventory = body.inventory;
      if (body.inventory_adjust !== undefined)
        payload.inventory_adjust = body.inventory_adjust;

      if (Object.keys(payload).length === 0) {
        return "Provide inventory or inventory_adjust.";
      }

      const result = await client.patch<unknown>(`/inventory/${type}/${id}`, payload);
      return JSON.stringify(result, null, 2);
    },
  };
}

export function createInventoryTools(client: BrewfatherClient) {
  const types: InventoryType[] = ["fermentables", "hops", "yeasts", "miscs"];
  return types.flatMap((t) => [
    createInventoryTool(client, t),
    createInventoryUpdateTool(client, t),
  ]);
}
