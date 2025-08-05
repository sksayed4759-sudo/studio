// src/ai/flows/enhance-battle-map-details.ts
'use server';
/**
 * @fileOverview Enhances specific areas of a generated battle map with more details based on automated assessment and user input.
 *
 * - enhanceBattleMapDetails - A function to enhance battle map details.
 * - EnhanceBattleMapDetailsInput - The input type for the enhanceBattleMapDetails function.
 * - EnhanceBattleMapDetailsOutput - The return type for the enhanceBattleMapDetails function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EnhanceBattleMapDetailsInputSchema = z.object({
  battleMapDataUri: z
    .string()
    .describe(
      "A battle map image as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  areaOfInterest: z
    .string()
    .describe('Description of the specific area to enhance.'),
});
export type EnhanceBattleMapDetailsInput = z.infer<typeof EnhanceBattleMapDetailsInputSchema>;

const EnhanceBattleMapDetailsOutputSchema = z.object({
  enhancedMapDataUri: z
    .string()
    .describe(
      'The enhanced battle map image, as a data URI with MIME type and Base64 encoding.'
    ),
});
export type EnhanceBattleMapDetailsOutput = z.infer<typeof EnhanceBattleMapDetailsOutputSchema>;

export async function enhanceBattleMapDetails(input: EnhanceBattleMapDetailsInput): Promise<EnhanceBattleMapDetailsOutput> {
  return enhanceBattleMapDetailsFlow(input);
}

const enhanceBattleMapDetailsPrompt = ai.definePrompt({
  name: 'enhanceBattleMapDetailsPrompt',
  input: {schema: EnhanceBattleMapDetailsInputSchema},
  output: {schema: EnhanceBattleMapDetailsOutputSchema},
  prompt: [
    {
      media: {url: '{{battleMapDataUri}}'},
    },
    {
      text: `Enhance the provided battle map image, focusing on the area described as {{{areaOfInterest}}}. Add tactical details relevant to a 50-player battle scenario. The output should be a data URI representing the enhanced image.
      Ensure the enhanced image maintains a consistent art style with the original image.`, // Adjusted prompt to be more specific
    },
  ],

  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_ONLY_HIGH',
      },
    ],
    responseModalities: ['IMAGE'],
  },
});

const enhanceBattleMapDetailsFlow = ai.defineFlow(
  {
    name: 'enhanceBattleMapDetailsFlow',
    inputSchema: EnhanceBattleMapDetailsInputSchema,
    outputSchema: EnhanceBattleMapDetailsOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: await enhanceBattleMapDetailsPrompt(input),
      config: {responseModalities: ['IMAGE', 'TEXT']},
    });

    return {enhancedMapDataUri: media!.url!};
  }
);
