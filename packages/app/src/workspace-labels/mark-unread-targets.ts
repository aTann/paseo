import { workspaceLabelKey } from "@getpaseo/protocol/workspace-labels";

export interface LabelUnreadTarget {
  serverId: string;
  workspaceId: string;
}

export interface LabelUnreadWorkspace {
  serverId: string;
  workspaceId: string;
  status: string;
  labels?: readonly string[];
  archivingAt: string | null;
  background?: boolean;
}

/** Done, readable workspaces that carry this label and whose host can mark them unread. */
export function selectLabelUnreadTargets(
  workspaces: readonly LabelUnreadWorkspace[],
  labelName: string,
  supportsMarkUnread: (serverId: string) => boolean,
): LabelUnreadTarget[] {
  const key = workspaceLabelKey(labelName);
  if (!key) return [];
  return workspaces.flatMap((workspace) => {
    if (workspace.background || workspace.archivingAt || workspace.status !== "done") return [];
    if (!supportsMarkUnread(workspace.serverId)) return [];
    const carriesLabel = (workspace.labels ?? []).some((name) => workspaceLabelKey(name) === key);
    if (!carriesLabel) return [];
    return [{ serverId: workspace.serverId, workspaceId: workspace.workspaceId }];
  });
}

export interface LabelUnreadFailure {
  failed: number;
  total: number;
  reason: unknown;
}

/** Any rejected mark is a failure, including when other workspaces succeeded. */
export function labelUnreadFailure(
  results: readonly PromiseSettledResult<unknown>[],
): LabelUnreadFailure | null {
  const failed = results.filter((result) => result.status === "rejected");
  if (failed.length === 0) return null;
  return { failed: failed.length, total: results.length, reason: failed[0]?.reason };
}
