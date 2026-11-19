import { useStoreWithEqualityFn } from "zustand/traditional";
import { i18n } from "@/i18n/i18next";
import { hostSupportsFeature } from "@/runtime/host-features";
import { useSessionStore, type WorkspaceDescriptor } from "@/stores/session-store";
import { markWorkspaceUnread } from "@/workspace/mark-unread";
import {
  labelUnreadFailure,
  selectLabelUnreadTargets,
  type LabelUnreadTarget,
  type LabelUnreadWorkspace,
} from "./mark-unread-targets";

export type { LabelUnreadTarget, LabelUnreadWorkspace } from "./mark-unread-targets";
export { selectLabelUnreadTargets } from "./mark-unread-targets";

function sameTargets(
  left: readonly LabelUnreadTarget[],
  right: readonly LabelUnreadTarget[],
): boolean {
  return (
    left.length === right.length &&
    left.every(
      (target, index) =>
        target.serverId === right[index]?.serverId &&
        target.workspaceId === right[index]?.workspaceId,
    )
  );
}

function readLabelUnreadTargets(
  sessions: Record<
    string,
    | {
        serverInfo: Parameters<typeof hostSupportsFeature>[0];
        workspaces: Map<string, WorkspaceDescriptor>;
      }
    | undefined
  >,
  labelName: string,
): LabelUnreadTarget[] {
  const workspaces: LabelUnreadWorkspace[] = [];
  for (const [serverId, session] of Object.entries(sessions)) {
    if (!session) continue;
    const supports = hostSupportsFeature(session.serverInfo, "workspaceMarkUnread");
    if (!supports) continue;
    for (const workspace of session.workspaces.values()) {
      workspaces.push({
        serverId,
        workspaceId: workspace.id,
        status: workspace.status,
        labels: workspace.labels,
        archivingAt: workspace.archivingAt,
        background: workspace.background,
      });
    }
  }
  return selectLabelUnreadTargets(workspaces, labelName, () => true);
}

export function useLabelUnreadTargets(labelName: string): readonly LabelUnreadTarget[] {
  return useStoreWithEqualityFn(
    useSessionStore,
    (state) => readLabelUnreadTargets(state.sessions, labelName),
    sameTargets,
  );
}

/** Marks every settled workspace that carries this label. */
export async function markLabelUnread(labelName: string): Promise<void> {
  const targets = readLabelUnreadTargets(useSessionStore.getState().sessions, labelName);
  if (targets.length === 0) {
    throw new Error(i18n.t("workspaceLabels.errors.markUnreadNone"));
  }
  const results = await Promise.allSettled(
    targets.map((target) => markWorkspaceUnread(target.serverId, target.workspaceId)),
  );
  const failure = labelUnreadFailure(results);
  if (!failure) return;
  if (failure.failed === failure.total && failure.reason instanceof Error) {
    throw failure.reason;
  }
  throw new Error(
    failure.failed === failure.total
      ? i18n.t("workspaceLabels.errors.markUnread")
      : i18n.t("workspaceLabels.errors.markUnreadPartial", {
          failed: failure.failed,
          succeeded: failure.total - failure.failed,
        }),
  );
}
