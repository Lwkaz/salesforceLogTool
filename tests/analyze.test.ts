import { analyzeLogBody } from "../src/analyze";

describe("analyzeLogBody", () => {
  it("detects exception and SOQL tokens", () => {
    const body = `EXCEPTION_CODE: XYZ\nFATAL_ERROR: something bad\nSELECT Id FROM Account WHERE Name = 'Acme'`;
    const analysis = analyzeLogBody(body);

    expect(analysis.issueCounts.EXCEPTION).toBeGreaterThanOrEqual(1);
    expect(analysis.issueCounts.FATAL).toBeGreaterThanOrEqual(1);
    expect(analysis.issueCounts.SOQL).toBeGreaterThanOrEqual(1);
    expect(analysis.totalFindings).toBeGreaterThanOrEqual(3);
    expect(analysis.importantLines.length).toBeGreaterThanOrEqual(1);
  });

  it("returns no issues for clean logs", () => {
    const analysis = analyzeLogBody("All operations completed successfully.");

    expect(analysis.totalFindings).toBe(0);
    expect(analysis.summary).toContain("No obvious issues");
    expect(analysis.importantLines).toEqual([]);
  });
});
