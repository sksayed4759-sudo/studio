'use server';

import { z } from 'zod';
import {
  generateBattleMap,
} from '@/ai/flows/generate-battle-map';
import { 
  enhanceBattleMapDetails, 
  type EnhanceBattleMapDetailsInput 
} from '@/ai/flows/enhance-battle-map-details';


const battleMapSchema = z.object({
  mapType: z.string(),
  squads: z.string(),
  objectives: z.string(),
});

export type BattleMapInput = z.infer<typeof battleMapSchema>;

export async function generateMapAction(input: BattleMapInput) {
  const validation = battleMapSchema.safeParse(input);
  if (!validation.success) {
    return { error: 'Invalid input.' };
  }

  const { mapType, squads, objectives } = validation.data;

  const prompt = `Create a top-down battle map for a 50-player battle scenario.
- Map Type/Terrain: ${mapType}.
- Squad Configurations: ${squads}.
- Battle Objectives: ${objectives}.
The map must be highly detailed, featuring tactical elements like natural cover, chokepoints, vantage points, and varied elevation where appropriate for the terrain type. The art style should be tactical and realistic.`;

  try {
    const result = await generateBattleMap({ prompt });
    return { mapDataUri: result.mapDataUri };
  } catch (e) {
    console.error(e);
    return { error: 'An unexpected error occurred while generating the map. Please try again.' };
  }
}

export async function enhanceMapAction(input: EnhanceBattleMapDetailsInput) {
  try {
    const result = await enhanceBattleMapDetails(input);
    return { enhancedMapDataUri: result.enhancedMapDataUri };
  } catch (e) {
    console.error(e);
    return { error: 'An unexpected error occurred during enhancement. Please try again.' };
  }
}
