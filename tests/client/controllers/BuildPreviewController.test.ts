import { describe, expect, test, vi } from "vitest";
import {
  BuildPreviewController,
  samThreatensNukePreview,
  shouldPreserveGhostAfterBuild,
} from "../../../src/client/controllers/BuildPreviewController";
import type { MapRenderer } from "../../../src/client/render/gl";
import type { TransformHandler } from "../../../src/client/TransformHandler";
import type { UIState } from "../../../src/client/UIState";
import type { GameView } from "../../../src/client/view";
import { EventBus } from "../../../src/core/EventBus";
import { UnitType } from "../../../src/core/game/Game";
import { UserSettings } from "../../../src/core/game/UserSettings";

describe("BuildPreviewController ghost preservation (locked nuke / Enter confirm)", () => {
  describe("shouldPreserveGhostAfterBuild", () => {
    test("returns true for AtomBomb so ghost is not cleared after placement", () => {
      expect(shouldPreserveGhostAfterBuild(UnitType.AtomBomb)).toBe(true);
    });

    test("returns true for HydrogenBomb so ghost is not cleared after placement", () => {
      expect(shouldPreserveGhostAfterBuild(UnitType.HydrogenBomb)).toBe(true);
    });

    test("returns false for City so ghost is cleared after placement", () => {
      expect(shouldPreserveGhostAfterBuild(UnitType.City)).toBe(false);
    });

    test("returns false for Factory so ghost is cleared after placement", () => {
      expect(shouldPreserveGhostAfterBuild(UnitType.Factory)).toBe(false);
    });

    test("returns false for other buildable types (Port, DefensePost, MissileSilo, SAMLauncher, Warship, MIRV)", () => {
      expect(shouldPreserveGhostAfterBuild(UnitType.Port)).toBe(false);
      expect(shouldPreserveGhostAfterBuild(UnitType.DefensePost)).toBe(false);
      expect(shouldPreserveGhostAfterBuild(UnitType.MissileSilo)).toBe(false);
      expect(shouldPreserveGhostAfterBuild(UnitType.SAMLauncher)).toBe(false);
      expect(shouldPreserveGhostAfterBuild(UnitType.Warship)).toBe(false);
      expect(shouldPreserveGhostAfterBuild(UnitType.MIRV)).toBe(false);
    });
  });
});

describe("BuildPreviewController after losing the last missile silo", () => {
  test.each([
    UnitType.AtomBomb,
    UnitType.HydrogenBomb,
    UnitType.MIRV,
    UnitType.City,
  ])(
    "reconciles the active %s preview with the player's remaining silos",
    (type) => {
      const units = vi.fn().mockReturnValue([{}]);
      const game = { myPlayer: () => ({ units }) } as unknown as GameView;
      const uiState = { ghostStructure: type } as UIState;
      const updateGhostPreview = vi.fn();
      const updateNukeTrajectory = vi.fn();
      const controller = new BuildPreviewController(
        game,
        new EventBus(),
        uiState,
        {} as TransformHandler,
        { updateGhostPreview, updateNukeTrajectory } as unknown as MapRenderer,
        new UserSettings(),
      );
      vi.spyOn(controller, "renderGhost").mockImplementation(() => {});
      controller.tick();
      expect(uiState.ghostStructure).toBe(type);

      units.mockReturnValue([]);
      controller.tick();

      if (type === UnitType.City) {
        expect(uiState.ghostStructure).toBe(UnitType.City);
        expect(updateGhostPreview).not.toHaveBeenCalled();
      } else {
        expect(units).toHaveBeenCalledWith(UnitType.MissileSilo);
        expect(uiState.ghostStructure).toBeNull();
        expect(updateGhostPreview).toHaveBeenCalledWith(null);
        expect(updateNukeTrajectory).toHaveBeenCalledWith(null);
      }
    },
  );
});

describe("samThreatensNukePreview (nuke trajectory threat set, #4226)", () => {
  const teammates = new Set([7, 8]);
  const allies = new Set([2, 3]);

  test("non-friendly SAM threatens the trajectory", () => {
    expect(samThreatensNukePreview(5, teammates, allies, new Set())).toBe(true);
  });

  test("allied SAM does not threaten when the strike breaks no alliance", () => {
    expect(samThreatensNukePreview(2, teammates, allies, new Set())).toBe(
      false,
    );
  });

  test("would-be-betrayed ally's SAM threatens (alliance breaks at launch)", () => {
    expect(samThreatensNukePreview(2, teammates, allies, new Set([2]))).toBe(
      true,
    );
  });

  test("other allies' SAMs still excluded when a different ally is betrayed", () => {
    expect(samThreatensNukePreview(3, teammates, allies, new Set([2]))).toBe(
      false,
    );
  });

  test("teammate SAM does not threaten the trajectory", () => {
    expect(samThreatensNukePreview(7, teammates, new Set(), new Set())).toBe(
      false,
    );
  });

  test("teammate SAM stays excluded even if listed as betrayed (a strike never breaks a team)", () => {
    expect(
      samThreatensNukePreview(7, teammates, new Set([7]), new Set([7])),
    ).toBe(false);
  });
});
