import { useCallback, type ReactElement } from "react";
import { type ViewStyle } from "react-native";
import { useTranslation } from "react-i18next";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { useToast } from "@/contexts/toast-context";
import { markLabelUnread, useLabelUnreadTargets } from "./mark-unread";

/** Right-click a label to mark every settled workspace that carries it. */
export function WorkspaceLabelUnreadMenu({
  labelName,
  children,
}: {
  labelName: string;
  children: ReactElement;
}): ReactElement {
  const { t } = useTranslation();
  const toast = useToast();
  const targets = useLabelUnreadTargets(labelName);
  const mark = useCallback(() => {
    void markLabelUnread(labelName).catch((error: unknown) => {
      toast.error(error instanceof Error ? error.message : t("workspaceLabels.errors.markUnread"));
    });
  }, [labelName, t, toast]);

  if (targets.length === 0) return children;

  return (
    <ContextMenu>
      <ContextMenuTrigger contextOnly enabledOnMobile={false} style={triggerStyle}>
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent width={220}>
        <ContextMenuItem onSelect={mark} testID={`workspace-label-mark-unread-${labelName}`}>
          {t("workspaceLabels.markUnread")}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

// The trigger is the flex item in the label run. Without these, a web view
// refuses to shrink and a long name overflows the checks beside it.
const triggerStyle: ViewStyle = {
  flexShrink: 1,
  minWidth: 0,
  maxWidth: "100%",
};
