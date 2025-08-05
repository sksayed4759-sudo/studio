// The AI generates a battle map layout from a text prompt.
// It defines the GenerateBattleMapInput and GenerateBattleMapOutput interfaces for input and output.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateBattleMapInputSchema = z.object({
  prompt: z.string().describe('A text prompt describing the battle map layout.'),
});
export type GenerateBattleMapInput = z.infer<typeof GenerateBattleMapInputSchema>;

const GenerateBattleMapOutputSchema = z.object({
  mapDataUri: z
    .string()
    .describe(
      "A photo of the generated battle map, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type GenerateBattleMapOutput = z.infer<typeof GenerateBattleMapOutputSchema>;

export async function generateBattleMap(input: GenerateBattleMapInput): Promise<GenerateBattleMapOutput> {
  return generateBattleMapFlow(input);
}

const generateBattleMapPrompt = ai.definePrompt({
  name: 'generateBattleMapPrompt',
  input: {schema: GenerateBattleMapInputSchema},
  output: {schema: GenerateBattleMapOutputSchema},
  prompt: `Generate a battle map layout based on the following prompt: {{{prompt}}}. Return the generated map as a data URI.

Ensure the data URI includes the MIME type and uses Base64 encoding.

The map should be a top-down view suitable for a 50-player battle scenario.`,
});

const generateBattleMapFlow = ai.defineFlow(
  {
    name: 'generateBattleMapFlow',
    inputSchema: GenerateBattleMapInputSchema,
    outputSchema: GenerateBattleMapOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: input.prompt,
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });
    return {mapDataUri: media!.url!};
  }
);
