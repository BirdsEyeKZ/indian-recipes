import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const recipes = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/recipes" }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string(),
    publishDate: z.string(),
    category: z.string(),
    prepTime: z.string(),
    cookTime: z.string(),
    totalTime: z.string(),
    prepTimeISO: z.string(),
    cookTimeISO: z.string(),
    totalTimeISO: z.string(),
    servings: z.number(),
    chiliHeat: z.enum(["Mild", "Mild-Medium", "Medium", "Fiery"]),
    aromaticDepth: z.enum(["Light & Fresh", "Rich & Warm", "Deep & Complex"]),
    dietary: z.array(z.string()),
    tier1Ingredients: z.array(z.string()),
    tier2Ingredients: z.array(
      z.object({
        item: z.string(),
        role: z.string(),
        substitute: z.string(),
      })
    ),
    instructions: z.array(
      z.object({
        stepTitle: z.string(),
        text: z.string(),
        sensoryCue: z.string().optional(),
      })
    ),
    pantryIds: z.array(z.string()),
  }),
});

export const collections = { recipes };