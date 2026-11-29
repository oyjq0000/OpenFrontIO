import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  deleteSoloPreset,
  readSoloPresets,
  saveSoloPreset,
} from "../../src/client/SoloPresets";
import {
  Difficulty,
  GameMapType,
  GameMode,
  UnitType,
} from "../../src/core/game/Game";

const mockManifestLength = vi.hoisted(() => vi.fn());

vi.mock("../../src/client/Cosmetics", () => ({
  getPlayerCosmetics: vi.fn(async () => ({})),
}));

vi.mock("../../src/client/CrazyGamesSDK", () => ({
  crazyGamesSDK: {
    isOnCrazyGames: vi.fn(() => false),
    requestMidgameAd: vi.fn(async () => {}),
  },
}));

vi.mock("../../src/client/TerrainMapFileLoader", () => ({
  terrainMapFileLoader: {
    getMapData: () => ({ manifest: mockManifestLength }),
  },
}));

// Side-effect import so the custom element registers (a type-only import
// would be elided and createElement would return an inert element).
import "../../src/client/SinglePlayerModal";

function createModal(): any {
  return document.createElement("single-player-modal") as any;
}

describe("SinglePlayerModal start", () => {
  beforeEach(() => {
    localStorage.clear();
    mockManifestLength.mockReset();
  });
  it("carries the selected team count and validated disabled units into the join-lobby config", async () => {
    const modal = createModal();
    const events: any[] = [];
    modal.addEventListener("join-lobby", (e: Event) =>
      events.push((e as CustomEvent).detail),
    );

    // Selection arrives via the game-config-settings child event.
    modal.handleConfigTeamCountSelected(
      new CustomEvent("team-count-selected", { detail: { count: 4 } }),
    );
    // One real unit and one junk entry: the start path must keep only
    // values that are actual UnitTypes.
    modal.disabledUnits = [UnitType.Warship, "Bogus"];

    await modal.startGame();

    expect(events).toHaveLength(1);
    expect(events[0].source).toBe("singleplayer");
    const config = events[0].gameStartInfo.config;
    expect(config.playerTeams).toBe(4);
    expect(config.disabledUnits).toEqual([UnitType.Warship]);
  });

  it("saves and restores setup options from this browser before starting Solo", async () => {
    const modal = createModal();
    modal.selectedMap = GameMapType.Europe;
    modal.selectedDifficulty = Difficulty.Hard;
    modal.gameMode = GameMode.Team;
    modal.teamCount = 4;
    modal.bots = 52;
    modal.nations = 8;
    modal.overtime = true;
    modal.overtimeStartMinutes = 15;
    modal.winThresholdTenths = 755;
    modal.disabledUnits = [UnitType.Warship];

    expect(
      saveSoloPreset(" Coastal match ", modal.getPresetOptions()),
    ).toHaveLength(1);
    const [preset] = readSoloPresets();
    expect(preset.name).toBe("Coastal match");
    mockManifestLength.mockReturnValueOnce(
      Promise.resolve({ nations: Array(20) }),
    );
    const reopened = createModal();
    reopened.loadPreset(preset);
    // Start while the asynchronous map metadata request is still pending.
    const joined = vi.fn();
    reopened.addEventListener("join-lobby", joined);
    await reopened.startGame();

    expect(joined.mock.calls[0][0].detail.gameStartInfo.config).toMatchObject({
      gameMap: GameMapType.Europe,
      difficulty: Difficulty.Hard,
      gameMode: GameMode.Team,
      playerTeams: 4,
      bots: 52,
      nations: 8,
      overtime: { enabled: true, startMinutes: 15 },
      winThresholdTenths: 755,
      disabledUnits: [UnitType.Warship],
    });
    expect(deleteSoloPreset(preset.name)).toEqual([]);
    expect(readSoloPresets()).toEqual([]);
  });

  it("clears optional values when loading a stored default preset", () => {
    const modal = createModal();
    expect(saveSoloPreset("Default", modal.getPresetOptions())).toHaveLength(1);
    const [preset] = readSoloPresets();
    expect(preset.options).not.toHaveProperty("winThresholdTenths");

    modal.maxTimerValue = 30;
    modal.goldMultiplierValue = 2;
    modal.startingGoldValue = 10;
    modal.customAllianceMinutes = 4;
    modal.overtimeStartMinutes = 20;
    modal.winThresholdTenths = 497;
    modal.loadPreset(preset);

    expect(modal.getPresetOptions()).toMatchObject({
      maxTimerValue: undefined,
      goldMultiplierValue: undefined,
      startingGoldValue: undefined,
      customAllianceMinutes: undefined,
      overtimeStartMinutes: undefined,
      winThresholdTenths: undefined,
    });
  });

  it("keeps the active preset and slider edit when older map requests resolve", async () => {
    const modal = createModal();
    const defaultOptions = modal.getPresetOptions();
    let finishFirst!: (value: { nations: unknown[] }) => void;
    let finishSecond!: (value: { nations: unknown[] }) => void;
    mockManifestLength
      .mockReturnValueOnce(new Promise((resolve) => (finishFirst = resolve)))
      .mockReturnValueOnce(new Promise((resolve) => (finishSecond = resolve)));
    modal.loadPreset({
      name: "First",
      options: {
        ...defaultOptions,
        selectedMap: GameMapType.Europe,
        nations: 3,
      },
    });
    modal.loadPreset({
      name: "Second",
      options: {
        ...defaultOptions,
        selectedMap: GameMapType.Europe,
        nations: 12,
      },
    });
    modal.handleNationsChange(
      new CustomEvent("nations-changed", { detail: { value: 15 } }),
    );
    finishSecond({ nations: Array(21) });
    finishFirst({ nations: Array(4) });
    await Promise.resolve();
    expect(modal.nations).toBe(15);
    expect(modal.defaultNationCount).toBe(21);
  });

  it("ignores malformed entries and hidden tutorial maps without losing valid presets", () => {
    const options = createModal().getPresetOptions();
    localStorage.setItem(
      "settings.soloPresets",
      JSON.stringify({
        version: 1,
        presets: [
          { name: "Good", options },
          {
            name: "Too high",
            options: { ...options, winThresholdTenths: 1000 },
          },
          {
            name: "Invalid map",
            options: { ...options, selectedMap: GameMapType.Tutorial },
          },
          { name: "Corrupt", options: null },
        ],
      }),
    );
    expect(readSoloPresets().map(({ name }) => name)).toEqual(["Good"]);
  });
});
