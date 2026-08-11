const { calculateUptimePercent, isDownThreshold, DOWN_THRESHOLD } = require("../src/utils/statusLogic");

describe("calculateUptimePercent(total, successful)", () => {
    test("returns null when there are no checks yet", () => {
        expect(calculateUptimePercent(0, 0)).toBeNull();
    });

    test("returns 100 when every check succeeded", () => {
        expect(calculateUptimePercent(10, 10)).toBe(100);
    });

    test("returns 0 when every check failed", () => {
        expect(calculateUptimePercent(10, 0)).toBe(0);
    });

    test("rounds to one decimal place", () => {
        expect(calculateUptimePercent(9, 7)).toBe(77.8);
    });

    test("handles a realistic partial-uptime scenario", () => {
        expect(calculateUptimePercent(100, 99)).toBe(99);
    });
});

describe("isDownThreshold", () => {
    test("a single failure does not meet the threshold", () => {
        expect(isDownThreshold(1)).toBe(false);
    });

    test("exactly the threshold count marks the monitor DOWN", () => {
        expect(isDownThreshold(DOWN_THRESHOLD)).toBe(true);
    });

    test("more failures than the threshold still marks it DOWN", () => {
        expect(isDownThreshold(DOWN_THRESHOLD + 3)).toBe(true);
    });

    test("zero failures does not meet the threshold", () => {
        expect(isDownThreshold(0)).toBe(false);
    });
});