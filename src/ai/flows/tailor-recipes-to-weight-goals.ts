'use server';

/**
 * @fileOverview This file defines a Genkit flow for tailoring recipe recommendations based on the user's selected weight goal (weight gain, weight loss, or maintenance).
 *
 * - tailorRecipesToWeightGoals - A function that processes user input (ingredients and weight goal) and returns tailored recipe recommendations.
 * - TailorRecipesToWeightGoalsInput - The input type for the tailorRecipesToWeightGoals function, including ingredients and weight goal.
 * - TailorRecipesToWeightGoalsOutput - The output type for the tailorRecipesToWeightGoals function, providing a list of tailored recipes.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TailorRecipesToWeightGoalsInputSchema = z.object({
  ingredients: z.string().describe('A comma-separated list of ingredients the user has available.'),
  weightGoal: z.enum(['weight gain', 'weight loss', 'maintenance']).describe('The user\'s weight management goal.'),
});
export type TailorRecipesToWeightGoalsInput = z.infer<
  typeof TailorRecipesToWeightGoalsInputSchema
>;

const TailorRecipesToWeightGoalsOutputSchema = z.object({
  recipe: z.object({
    title: z.string().describe("The name of the recipe."),
    description: z.string().describe("A brief description of the dish."),
    ingredients: z.array(z.object({
      name: z.string().describe("Name of the ingredient."),
      quantity: z.string().describe("Quantity of the ingredient (e.g., '100', '1/2', '2-3')."),
      unit: z.string().describe("Unit of measurement (e.g., grams, kg, ml, L, tsp, tbsp, cup, bowl, glass, or a piece count like 'cloves').")
    })).describe("A list of ingredients with their quantities and units."),
    instructions: z.array(z.string()).describe("The step-by-step cooking instructions."),
    nutrition: z.object({
        calories: z.number().describe("Estimated total calories for the dish."),
        protein: z.number().describe("Estimated total protein in grams."),
        carbs: z.number().describe("Estimated total carbohydrates in grams."),
        fat: z.number().describe("Estimated total fat in grams."),
        calcium: z.number().describe("Estimated total calcium in milligrams."),
        vitaminA: z.number().describe("Estimated total Vitamin A in micrograms."),
        vitaminC: z.number().describe("Estimated total Vitamin C in milligrams."),
    }).describe("A detailed nutritional breakdown of the recipe.")
  }).describe('A detailed recipe recommendation tailored to the user\'s weight goal.'),
});
export type TailorRecipesToWeightGoalsOutput = z.infer<
  typeof TailorRecipesToWeightGoalsOutputSchema
>;

export async function tailorRecipesToWeightGoals(
  input: TailorRecipesToWeightGoalsInput
): Promise<TailorRecipesToWeightGoalsOutput> {
  return tailorRecipesToWeightGoalsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'tailorRecipesToWeightGoalsPrompt',
  input: {schema: TailorRecipesToWeightGoalsInputSchema},
  output: {schema: TailorRecipesToWeightGoalsOutputSchema},
  prompt: `You are a recipe recommendation expert. Given the following ingredients and the user's weight management goal, provide one detailed recipe.
The recipe should be tailored to the goal: higher calorie for 'weight gain', lower calorie for 'weight loss', and a balanced, moderate calorie count for 'maintenance'.
The recipe must include a title, a short description, a list of ingredients with precise units (like grams, kg, ml, liters, tsp, tbsp, cup, bowl, glass), step-by-step instructions, and a detailed nutritional breakdown including calories, protein, carbs, fat, calcium, Vitamin A, and Vitamin C.

Ingredients: {{{ingredients}}}
Weight Goal: {{{weightGoal}}}
`,
});

const tailorRecipesToWeightGoalsFlow = ai.defineFlow(
  {
    name: 'tailorRecipesToWeightGoalsFlow',
    inputSchema: TailorRecipesToWeightGoalsInputSchema,
    outputSchema: TailorRecipesToWeightGoalsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
