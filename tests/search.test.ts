import { searchLogs } from "../src/search";
import type { DebugLogSummary } from "../src/types";

describe("searchLogs", () => {
  const logs: DebugLogSummary[] = [
    {
      id: "1",
      application: "Apex",
      durationMilliseconds: 120,
      logLength: 30,
      location: "TestController",
      request: "/services/data",
      status: "Success",
      systemModstamp: "2026-01-01T12:00:00Z"
    },
    {
      id: "2",
      application: "Visualforce",
      durationMilliseconds: 300,
      logLength: 120,
      location: "VFPage",
      request: "/apex/ContactPage",
      status: "Error",
      systemModstamp: "2026-01-02T08:30:00Z"
    }
  ];

  it("returns all logs when query is empty", () => {
    expect(searchLogs(logs, "")).toEqual(logs);
  });

  it("filters logs by request text", () => {
    expect(searchLogs(logs, "contact")).toEqual([logs[1]]);
  });

  it("filters logs by status", () => {
    expect(searchLogs(logs, "success")).toEqual([logs[0]]);
  });
});
