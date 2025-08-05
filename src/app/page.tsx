'use client';

import * as React from 'react';
import { useTransition } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import Image from 'next/image';
import {
  Download,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
  Swords,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import {
  generateMapAction,
  enhanceMapAction,
  type BattleMapInput,
} from './actions';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
  DialogClose,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

const battleMapSchema = z.object({
  mapType: z.string({ required_error: 'Please select a map type.' }),
  squads: z
    .string()
    .min(20, 'Please provide more detail on the squad configurations (min 20 characters).'),
  objectives: z
    .string()
    .min(20, 'Please provide more detail on the battle objectives (min 20 characters).'),
});

export default function Home() {
  const { toast } = useToast();
  const [isGenerating, startGeneration] = useTransition();
  const [isEnhancing, startEnhancement] = useTransition();

  const [mapDataUri, setMapDataUri] = React.useState<string | null>(null);
  const [isEnhanceMode, setIsEnhanceMode] = React.useState(false);
  const [enhancementDialogOpen, setEnhancementDialogOpen] = React.useState(false);
  const [enhancementPrompt, setEnhancementPrompt] = React.useState('');

  const form = useForm<BattleMapInput>({
    resolver: zodResolver(battleMapSchema),
    defaultValues: {
      squads: '',
      objectives: '',
    },
  });

  const onSubmit = (values: BattleMapInput) => {
    startGeneration(async () => {
      const result = await generateMapAction(values);
      if (result.error) {
        toast({
          variant: 'destructive',
          title: 'Generation Failed',
          description: result.error,
        });
      } else if (result.mapDataUri) {
        setMapDataUri(result.mapDataUri);
      }
    });
  };

  const handleReset = () => {
    setMapDataUri(null);
    form.reset();
  };

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isEnhanceMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const positionDescription = `the area around ${Math.round(y)}% from the top and ${Math.round(x)}% from the left`;
    setEnhancementPrompt(`At ${positionDescription}, `);
    setEnhancementDialogOpen(true);
  };
  
  const handleEnhanceSubmit = () => {
    if (!mapDataUri || enhancementPrompt.trim().length < 10) {
      toast({
        variant: 'destructive',
        title: 'Enhancement Failed',
        description: 'Please provide a more detailed description for the enhancement.',
      });
      return;
    }
    setEnhancementDialogOpen(false);
    setIsEnhanceMode(false);
    startEnhancement(async () => {
      const result = await enhanceMapAction({
        battleMapDataUri: mapDataUri,
        areaOfInterest: enhancementPrompt,
      });

      if (result.error) {
        toast({
          variant: 'destructive',
          title: 'Enhancement Failed',
          description: result.error,
        });
      } else if (result.enhancedMapDataUri) {
        setMapDataUri(result.enhancedMapDataUri);
        toast({
          title: 'Map Enhanced',
          description: 'The selected area has been updated with new details.',
        });
      }
    });
  };

  const handleDownload = () => {
    if (!mapDataUri) return;
    const link = document.createElement('a');
    link.href = mapDataUri;
    link.download = 'squadsim-battle-map.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isLoading = isGenerating || isEnhancing;

  return (
    <div className="container mx-auto p-4 md:p-8">
      {!mapDataUri ? (
        <Card className="max-w-3xl mx-auto border-2 border-primary/20 shadow-xl shadow-primary/5">
          <CardHeader className="text-center">
            <div className="mx-auto bg-primary/10 rounded-full p-3 w-fit mb-4 border border-primary/20">
              <Swords className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-3xl font-headline">
              Create Your Battlefield
            </CardTitle>
            <CardDescription className="text-lg">
              Define the parameters for your 50-player battle simulation and let
              AI generate a custom tactical map.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <FormField
                  control={form.control}
                  name="mapType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Map Type / Terrain</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a terrain type..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="dense forest with a river">Dense Forest with River</SelectItem>
                          <SelectItem value="arid desert with rocky outcrops">Arid Desert with Outcrops</SelectItem>
                          <SelectItem value="ruined urban city center">Ruined Urban City Center</SelectItem>
                          <SelectItem value="frozen tundra with research outposts">Frozen Tundra with Outposts</SelectItem>
                          <SelectItem value="swampy marshland with villages">Swampy Marshland</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="squads"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Squad Configurations</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., Two squads: Alpha, using long-range sniper cover, and Bravo, equipped for close-quarters combat."
                          {...field}
                          rows={3}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="objectives"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Battle Objectives</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., Alpha squad must secure a downed satellite dish while Bravo squad defends against enemy reinforcements from the north."
                          {...field}
                          rows={3}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isGenerating} className="w-full" size="lg">
                  {isGenerating ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                  )}
                  Generate Battle Map
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-8 items-center">
          <Card className="w-full max-w-5xl mx-auto shadow-lg relative">
            <CardHeader>
              <CardTitle className="font-headline">Generated Battle Map</CardTitle>
              <CardDescription>
                {isEnhanceMode
                  ? 'Click on an area to add more detail.'
                  : 'Review your map or choose an action below.'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div
                className={`relative aspect-square w-full rounded-md overflow-hidden border-2 ${
                  isEnhanceMode ? 'cursor-crosshair border-accent' : 'border-transparent'
                } transition-all duration-300`}
                onClick={handleImageClick}
              >
                <Image
                  src={mapDataUri}
                  alt="Generated Battle Map"
                  layout="fill"
                  objectFit="cover"
                  data-ai-hint="battle map"
                />
                 {isLoading && (
                  <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                    <Loader2 className="h-16 w-16 text-primary animate-spin" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
          <div className="flex flex-wrap gap-4 justify-center">
            <Button variant="outline" onClick={handleReset} disabled={isLoading}>
              <RefreshCw className="mr-2" /> Start Over
            </Button>
            <Button variant="outline" onClick={handleDownload} disabled={isLoading}>
              <Download className="mr-2" /> Download Map
            </Button>
            <Button onClick={() => setIsEnhanceMode(!isEnhanceMode)} disabled={isLoading} className="bg-accent hover:bg-accent/90">
              <Plus className="mr-2" />
              {isEnhanceMode ? 'Cancel Enhancement' : 'Enhance Area'}
            </Button>
          </div>
        </div>
      )}

      <Dialog open={enhancementDialogOpen} onOpenChange={setEnhancementDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-headline">Enhance Map Area</DialogTitle>
            <DialogDescription>
              Describe the details you want to add to the selected area.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={enhancementPrompt}
            onChange={(e) => setEnhancementPrompt(e.target.value)}
            placeholder="e.g., Add a heavily fortified bunker with sandbags..."
            rows={4}
          />
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                Cancel
              </Button>
            </DialogClose>
            <Button onClick={handleEnhanceSubmit}>
              <Sparkles className="mr-2 h-4 w-4" />
              Enhance
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
