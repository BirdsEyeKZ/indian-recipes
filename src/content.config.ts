import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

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
    chiliHeat: z.string(),
    aromaticDepth: z.string(),
    dietary: z.array(z.string()).default([]),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    tier1Ingredients: z.array(z.string()),
    tier2Ingredients: z
      .array(
        z.object({
          item: z.string(),
          role: z.string(),
          substitute: z.string(),
        })
      )
      .default([]),
    instructions: z.array(
      z.object({
        stepTitle: z.string(),
        text: z.string(),
        sensoryCue: z.string().optional(),
      })
    ),
    pantryIds: z.array(z.string()).default([]),
    calories: z.number().optional(),
    videoUrl: z.string().url().optional(),
  }),
});

export const collections = { recipes };
