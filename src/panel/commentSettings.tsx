/**
 * usePanelState
 * - Manages panel state
 * - Derives valid comment topics
 * - Wires Foxglove settings editor (autocomplete expects string[])
 * - Guards identical updates to avoid "identical config" warnings
 */

import { PanelExtensionContext, SettingsTreeAction, Topic } from "@foxglove/studio";
import produce from "immer";
import { get, isEqual, set } from "lodash";
import { useCallback, useEffect, useMemo, useState } from "react";

/* =========================
   Types
   ========================= */
export type PanelState = {
  data_1: {
    commentTopic?: string;
    name?: string; // new: Name string
  };
};

type UsePanelState = {
  state: PanelState;
  setTopics: (topics: readonly Topic[]) => void;
  getCommentTopics: readonly Topic[] | undefined;
  updatePanelSettingsEditor: () => void; // no arg; uses memoized items
};

/* =========================
   Hook
   ========================= */
const usePanelState = (context: PanelExtensionContext): UsePanelState => {
  const [topics, setTopics] = useState<readonly Topic[] | undefined>();

  // Only std_msgs/String topics are valid for this panel
  const commentTopics = useMemo(
    () => (topics ?? []).filter((t) => t.datatype === "std_msgs/String"),
    [topics],
  );

  // Restore state from layout; provide safe defaults
  const [state, setState] = useState<PanelState>(() => {
    const partial = context.initialState as Partial<PanelState>;
    return {
      data_1: {
        commentTopic: partial?.data_1?.commentTopic ?? "",
        name: partial?.data_1?.name ?? "",
      },
    };
  });

  // Default the comment topic to the first available if empty (only when it actually changes)
  useEffect(() => {
    if (!state.data_1.commentTopic && commentTopics.length > 0) {
      const first = commentTopics[0]?.name ?? "";
      if (first && first !== state.data_1.commentTopic) {
        setState((prev) =>
          produce(prev, (draft) => {
            draft.data_1.commentTopic = first;
          }),
        );
      }
    }
  }, [commentTopics, state.data_1.commentTopic]);

  // Guard identical updates: short-circuit if incoming value equals current
  const actionHandler = useCallback(
    (action: SettingsTreeAction) => {
      if (action.action !== "update") return;
      const { path, value } = action.payload;

      const current = get(state, path);
      if (isEqual(current, value)) {
        // no-op -> prevents "Panel action resulted in identical config"
        return;
      }

      setState((prev) =>
        produce(prev, (draft) => {
          set(draft, path, value);
        }),
      );
    },
    [state],
  );

  // Stable options array for autocomplete (string[])
  const commentOptions = useMemo(
    () => (commentTopics ?? []).map((t) => t.name),
    [commentTopics],
  );

  // Only rebuild the settings editor when inputs it depends on change
  const updatePanelSettingsEditor = useCallback(() => {
    context.updatePanelSettingsEditor({
      actionHandler,
      nodes: {
        data_1: {
          label: "Panel Settings",
          icon: "Topic",
          fields: {
            commentTopic: {
              label: "Comment Topic",
              input: "autocomplete",
              items: commentOptions,               // memoized string[]
              value: state.data_1.commentTopic ?? "",
            },
            name: {
              label: "Name",
              input: "string",
              value: state.data_1.name ?? "",
            },
          },
        },
      },
    });
  }, [actionHandler, context, commentOptions, state.data_1.commentTopic, state.data_1.name]);

  // Keep the editor in sync when relevant values change
  useEffect(() => {
    updatePanelSettingsEditor();
  }, [updatePanelSettingsEditor]);

  return useMemo(
    () => ({
      state,
      setTopics,
      getCommentTopics: commentTopics,
      updatePanelSettingsEditor,
    }),
    [state, commentTopics, updatePanelSettingsEditor],
  );
};

export { usePanelState };
