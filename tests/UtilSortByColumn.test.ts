import { sortByColumn } from "../src/core/execution/Util";
import { PseudoRandom } from "../src/core/PseudoRandom";

describe("sortByColumn", () => {
  it.each([10, 1023, 1024, 5000])(
    "orders %i tiles like a stable sort by column",
    (n) => {
      const rand = new PseudoRandom(n);
      const w = 300;
      const tiles: number[] = [];
      for (let i = 0; i < n; i++) {
        // Use a narrow range of columns so most tiles tie with others.
        tiles.push(rand.nextInt(0, 500) * w + rand.nextInt(100, 140));
      }
      const expected = [...tiles].sort((a, b) => (a % w) - (b % w));
      expect(sortByColumn(tiles, w)).toEqual(expected);
    },
  );
});
