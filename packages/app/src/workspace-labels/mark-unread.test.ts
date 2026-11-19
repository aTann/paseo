import { describe, expect, it } from "vitest";
import {
  labelUnreadFailure,
  selectLabelUnreadTargets,
  type LabelUnreadWorkspace,
} from "./mark-unread-targets";

function workspace(overrides: Partial<LabelUnreadWorkspace> = {}): LabelUnreadWorkspace {
  return {
    serverId: "host",
    workspaceId: "workspace",
    status: "done",
    labels: ["Bug"],
    archivingAt: null,
    ...overrides,
  };
}

describe("selectLabelUnreadTargets", () => {
  it("selects done workspaces that carry the label on a host that supports the mark", () => {
    expect(
      selectLabelUnreadTargets(
        [
          workspace({ workspaceId: "ready", labels: ["bug"] }),
          workspace({ workspaceId: "other-label", labels: ["chore"] }),
          workspace({ workspaceId: "still-working", status: "attention", labels: ["bug"] }),
          workspace({ workspaceId: "archiving", archivingAt: "2026-11-18T00:00:00.000Z" }),
          workspace({ workspaceId: "background", background: true }),
          workspace({ serverId: "old-host", workspaceId: "old", labels: ["bug"] }),
        ],
        " Bug ",
        (serverId) => serverId === "host",
      ),
    ).toEqual([{ serverId: "host", workspaceId: "ready" }]);
  });

  it("selects nothing for a blank label", () => {
    expect(selectLabelUnreadTargets([workspace()], "   ", () => true)).toEqual([]);
  });
});

describe("labelUnreadFailure", () => {
  it("treats a mix of success and failure as a failure", () => {
    expect(
      labelUnreadFailure([
        { status: "fulfilled", value: undefined },
        { status: "rejected", reason: new Error("disconnected") },
      ]),
    ).toEqual({ failed: 1, total: 2, reason: expect.any(Error) });
  });

  it("returns null when every mark succeeds", () => {
    expect(labelUnreadFailure([{ status: "fulfilled", value: undefined }])).toBeNull();
  });
});
