import { z } from "zod";
import { DOOMSDAY_CLOCK_SPEEDS } from "../core/game/DoomsdayClock";
import {
  Difficulty,
  Duos,
  GameMapType,
  GameMode,
  HumansVsNations,
  listedMaps,
  Quads,
  Trios,
  UnitType,
} from "../core/game/Game";
import {
  GameConfigSchema,
  SoloWinThresholdTenthsSchema,
} from "../core/Schemas";

const STORAGE_KEY = "settings.soloPresets";
const VERSION = 1;
const MAX_PRESETS = 20;
export const SOLO_PRESET_NAME_LENGTH = 32;
const playableMaps = new Set(listedMaps.map((map) => map.type));

export const SoloOptionsSchema = z.object({
  selectedMap: z.enum(GameMapType).refine((map) => playableMaps.has(map)),
  selectedDifficulty: z.enum(Difficulty),
  nations: GameConfigSchema.shape.nations,
  bots: GameConfigSchema.shape.bots,
  infiniteGold: z.boolean(),
  infiniteTroops: z.boolean(),
  compactMap: z.boolean(),
  maxTimer: z.boolean(),
  maxTimerValue: z.number().int().min(1).max(120).optional(),
  instantBuild: z.boolean(),
  randomSpawn: z.boolean(),
  useRandomMap: z.boolean(),
  gameMode: z.enum(GameMode),
  teamCount: z.union([
    z.number().int().min(2).max(7),
    z.enum([Duos, Trios, Quads, HumansVsNations]),
  ]),
  goldMultiplier: z.boolean(),
  goldMultiplierValue: z.number().min(0.1).max(1000).optional(),
  startingGold: z.boolean(),
  startingGoldValue: z.number().min(0.1).max(1000).optional(),
  disabledUnits: z.array(z.enum(UnitType)).max(Object.keys(UnitType).length),
  customAlliances: z.boolean(),
  customAllianceMinutes: z.number().int().min(0).max(15).optional(),
  waterNukes: z.boolean(),
  doomsdayClock: z.boolean(),
  doomsdayClockSpeed: z.enum(DOOMSDAY_CLOCK_SPEEDS),
  overtime: z.boolean(),
  overtimeStartMinutes: z.number().int().min(1).max(120).optional(),
  winThresholdTenths: SoloWinThresholdTenthsSchema.optional(),
});

const SoloPresetSchema = z.object({
  name: z.string().trim().min(1).max(SOLO_PRESET_NAME_LENGTH),
  options: SoloOptionsSchema,
});

export type SoloOptions = z.infer<typeof SoloOptionsSchema>;
export type SoloPreset = z.infer<typeof SoloPresetSchema>;

const EnvelopeSchema = z.object({
  version: z.literal(VERSION),
  presets: z.array(z.unknown()).max(MAX_PRESETS),
});

export function readSoloPresets(): SoloPreset[] {
  try {
    const decoded = EnvelopeSchema.safeParse(
      JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null"),
    );
    if (!decoded.success) return [];
    const names = new Set<string>();
    return decoded.data.presets.flatMap((entry) => {
      const parsed = SoloPresetSchema.safeParse(entry);
      if (!parsed.success) return [];
      const name = parsed.data.name.toLowerCase();
      if (names.has(name)) return [];
      names.add(name);
      return [parsed.data];
    });
  } catch {
    return [];
  }
}

function writeSoloPresets(presets: SoloPreset[]): SoloPreset[] | null {
  if (presets.length > MAX_PRESETS) return null;
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: VERSION, presets }),
    );
    return presets;
  } catch {
    return null;
  }
}

export function saveSoloPreset(
  name: string,
  options: SoloOptions,
): SoloPreset[] | null {
  const parsed = SoloPresetSchema.safeParse({ name, options });
  if (!parsed.success) return null;
  const presets = readSoloPresets();
  const normalizedName = parsed.data.name.toLowerCase();
  const index = presets.findIndex(
    (entry) => entry.name.toLowerCase() === normalizedName,
  );
  if (index < 0) {
    presets.push(parsed.data);
  } else {
    presets[index] = parsed.data;
  }
  return writeSoloPresets(presets);
}

export function deleteSoloPreset(name: string): SoloPreset[] | null {
  return writeSoloPresets(
    readSoloPresets().filter((entry) => entry.name !== name),
  );
}
