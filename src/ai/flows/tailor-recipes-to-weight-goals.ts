'use server';

/**
 * @fileOverview This file defines a Genkit flow for tailoring recipe recommendations based on the user's selected weight goal (weight gain or weight loss).
 *
 * - tailorRecipesToWeightGoals - A function that processes user input (ingredients and weight goal) and returns tailored recipe recommendations.
 * - TailorRecipesToWeightGoalsInput - The input type for the tailorRecipesToWeightGoals function, including ingredients and weight goal.
 * - TailorRecipesToWeightGoalsOutput - The output type for the tailorRecipesToWeightGoals function, providing a list of tailored recipes.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TailorRecipesToWeightGoalsInputSchema = z.object({
  ingredients: z.string().describe('A comma-separated list of ingredients the user has available.'),
  weightGoal: z.enum(['weight gain', 'weight loss']).describe('The user\'s weight management goal.'),
});
export type TailorRecipesToWeightGoalsInput = z.infer<
  typeof TailorRecipesToWeightGoalsInputSchema
>;

const TailorRecipesToWeightGoalsOutputSchema = z.object({
  recipes: z
    .array(z.string())
    .describe('A list of recipe recommendations tailored to the user\'s weight goal.'),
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
  prompt: `You are a recipe recommendation expert. Given the following ingredients and the user's weight management goal, provide a list of recipe recommendations.

Ingredients: {{{ingredients}}}
Weight Goal: {{{weightGoal}}}

Recipes:`,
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
