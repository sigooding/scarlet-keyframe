import { describe, expect, it } from "vitest";
import { DIRECTORS_CUT_OPTIONS } from "../src/core/directorsCut";
import { DEFAULT_EXPORT_CUT, EXPORT_CUT_IDS, normalizeExportCut } from "./export-cuts.mjs";
import { parseCliArgs } from "./export-mp4.mjs";

describe("npm run export: which cut it renders", () => {
  it("knows exactly the app's built-in cuts", () => {
    expect([...EXPORT_CUT_IDS].sort()).toEqual(DIRECTORS_CUT_OPTIONS.map((opt) => opt.id).sort());
  });

  it("renders the Festival Cut unless told otherwise", () => {
    expect(DEFAULT_EXPORT_CUT).toBe("festival");
    expect(parseCliArgs(["--from", "0", "--to", "117811", "--media", "public"]).cut).toBe("festival");
  });

  it("takes --cut in either form and refuses a cut that doesn't exist", () => {
    expect(parseCliArgs(["--cut", "director-export"]).cut).toBe("director-export");
    expect(parseCliArgs(["--cut=Festival"]).cut).toBe("festival");
    expect(normalizeExportCut(" witness ")).toBe("witness");
    expect(normalizeExportCut("festival-cut")).toBeNull();
    expect(() => parseCliArgs(["--cut", "festival-cut"])).toThrow(/Unknown --cut "festival-cut"/);
  });

  it("keeps 14 workers instead of cutting them to 10", () => {
    expect(parseCliArgs(["--workers", "14"]).workers).toBe(14);
    expect(parseCliArgs(["--workers=16"]).workers).toBe(16);
  });
});
