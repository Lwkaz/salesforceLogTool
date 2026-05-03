import { buildLogBodyUrl, buildToolingQueryUrl } from "../src/api";

describe("Salesforce API URL helpers", () => {
  it("builds a tooling query URL", () => {
    const url = buildToolingQueryUrl("SELECT Id FROM ApexLog");
    expect(url).toContain("/services/data/v57.0/tooling/query?q=SELECT%20Id%20FROM%20ApexLog");
  });

  it("builds a log body URL", () => {
    const url = buildLogBodyUrl("00V0k00001QXxYm");
    expect(url).toBe("/services/data/v57.0/tooling/sobjects/ApexLog/00V0k00001QXxYm/Body");
  });
});
