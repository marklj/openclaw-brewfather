import { Type } from "@sinclair/typebox";
import type { BrewfatherClient } from "../client.js";

export function createRecipesTool(client: BrewfatherClient) {
  return {
    name: "brewfather_recipes",
    label: "List Brewfather Recipes",
    description:
      "List recipes from Brewfather. Optionally search by name. Returns style, OG/FG targets, IBU, ABV, and color.",
    parameters: Type.Object(
      {
        limit: Type.Optional(
          Type.Number({
            minimum: 1,
            maximum: 50,
            description: "Max results (default 20).",
          })
        ),
      },
      { additionalProperties: false }
    ),
    execute: async (_toolCallId: string, raw: Record<string, unknown>) => {
      const limit = String(raw.limit ?? 20);
      const recipes = await client.get<unknown[]>("/recipes", {
        complete: "true",
        limit,
        order_by: "name",
        order_by_direction: "asc",
      });
      return JSON.stringify(recipes, null, 2);
    },
  };
}

export function createRecipeTool(client: BrewfatherClient) {
  return {
    name: "brewfather_recipe",
    label: "Get Brewfather Recipe",
    description:
      "Get full recipe detail from Brewfather: ingredients (fermentables, hops, yeasts, misc), mash steps, fermentation profile, water chemistry.",
    parameters: Type.Object(
      {
        id: Type.String({ description: "Recipe ID from Brewfather." }),
      },
      { additionalProperties: false }
    ),
    execute: async (_toolCallId: string, raw: Record<string, unknown>) => {
      const id = raw.id as string;
      const recipe = await client.get<unknown>(`/recipes/${id}`);
      return JSON.stringify(recipe, null, 2);
    },
  };
}
