import { describe, expect, it } from "vitest";
import { AbstractGraphBuilder } from "../../../src/core/pathfinding/algorithms/AbstractGraph";
import { AStarWaterHierarchical } from "../../../src/core/pathfinding/algorithms/AStar.WaterHierarchical";
import { createGameMap, L, W } from "./_fixtures";

// The channels meet in the last cluster. Their gateways are 10 tiles apart
// in a straight line, but 68 tiles apart by water inside the cluster.
function riverWithBend() {
  const width = 160;
  const height = 32;
  const grid: string[] = new Array(width * height).fill(L);
  for (let x = 0; x <= 156; x++) {
    grid[10 * width + x] = W;
    grid[20 * width + x] = W;
  }
  for (let y = 10; y <= 20; y++) grid[y * width + 156] = W;
  return createGameMap({ width, height, grid });
}

describe("AbstractGraph", () => {
  it("links gateways whose river winds far beyond their straight-line distance", () => {
    const map = riverWithBend();
    const graph = new AbstractGraphBuilder(map).build();
    const upper = graph
      .getAllNodes()
      .find((node) => node.x === 127 && node.y === 10)!;
    const lower = graph
      .getAllNodes()
      .find((node) => node.x === 127 && node.y === 20)!;
    expect(graph.getEdgeBetween(upper.id, lower.id)?.cost).toBe(68);
  });

  it("routes boats around the bend", () => {
    const map = riverWithBend();
    const graph = new AbstractGraphBuilder(map).build();
    const pathfinder = new AStarWaterHierarchical(map, graph);
    const from = map.ref(2, 10);
    const to = map.ref(2, 20);
    const path = pathfinder.findPath(from, to);
    expect(path).not.toBeNull();
    expect(path?.[0]).toBe(from);
    expect(path?.[path.length - 1]).toBe(to);
    expect(path).toHaveLength(2 * 154 + 10 + 1);
  });
});
