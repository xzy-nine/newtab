import { describe, it, expect } from "vitest";
import { BOOKMARK_DRAG_TYPE, readBookmarkDragPayload } from "@/lib/bookmark-drag";

/** 构造只带 dataTransfer 所需接口的假对象。 */
function fakeTransfer(raw: string | undefined): DataTransfer {
  return {
    types: raw === undefined ? [] : [BOOKMARK_DRAG_TYPE],
    getData: () => raw ?? "",
  } as unknown as DataTransfer;
}

describe("readBookmarkDragPayload", () => {
  it("returns an empty array for non-app payloads", () => {
    expect(readBookmarkDragPayload(fakeTransfer(undefined))).toEqual([]);
  });

  it("returns an empty array for malformed JSON", () => {
    expect(readBookmarkDragPayload(fakeTransfer("{not json"))).toEqual([]);
  });

  it("drops non-object entries and entries without a string url", () => {
    const payload = [
      null,
      42,
      { id: "bad", title: "no url" },
      { id: "ok", title: "good", url: "https://example.com" },
    ];
    expect(readBookmarkDragPayload(fakeTransfer(JSON.stringify(payload)))).toEqual([
      { id: "ok", title: "good", url: "https://example.com" },
    ]);
  });
});
