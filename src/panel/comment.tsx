import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import ReactDOM from "react-dom";
import {
  Immutable,
  MessageEvent,
  PanelExtensionContext,
  RenderState,
} from "@foxglove/studio";
import { Button, CssBaseline, Paper, TextField, Typography, Box } from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";

import { createFoxgloveTheme, Scheme } from "../theme/foxgloveTheme";
import { usePanelState } from "./commentSettings";
import { RosMessages, StringMessage } from "../ros/messages";

type Msg = { timestamp: string; content: string };

function hashHue(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h) % 360;
}

function parsePrefixedMessage(text: string): { name?: string; body: string } {
  const m = text.match(/^([^:]{1,80}):\s*(.*)$/); // Name: message
  if (m && m[1]) {
    return { name: m[1].trim(), body: m[2] ?? "" };
  }
  return { body: text };
}

function CommentPanel({ context }: { context: PanelExtensionContext }) {
  const [scheme, setScheme] = useState<Scheme>("light");
  const theme = createFoxgloveTheme(scheme);

  const [renderDone, setRenderDone] = useState<(() => void) | undefined>();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const prevTopicRef = useRef<string | undefined>();

  // Track last saved snapshot to avoid no-op saves
  const lastSavedJSON = useRef<string>(
    JSON.stringify((context.initialState as unknown) ?? {}),
  );

  const { state, setTopics } = usePanelState(context);

  // Persist state only when it actually changes (prevents identical-config warning)
  useEffect(() => {
    const currentJSON = JSON.stringify(state);
    if (currentJSON !== lastSavedJSON.current) {
      context.saveState(state);
      lastSavedJSON.current = currentJSON;
    }
    // subscribe/advertise on effective topic
    const topic = state.data_1.commentTopic;
    if (topic) {
      context.subscribe([topic]);
      context.advertise?.(topic, "std_msgs/String", RosMessages);
    }
  }, [context, state]);

  // Clear history on topic change
  useEffect(() => {
    if (prevTopicRef.current !== state.data_1.commentTopic) {
      setMessages([]);
      prevTopicRef.current = state.data_1.commentTopic;
    }
  }, [state.data_1.commentTopic]);

  const onRender = useCallback(
    (rs: Immutable<RenderState>, done: () => void) => {
      setRenderDone(done);
      if (rs.topics) setTopics(rs.topics);
      if (rs.colorScheme) setScheme(rs.colorScheme as Scheme);

      const topic = state.data_1.commentTopic;
      if (!topic) return;

      const frame = rs.currentFrame ?? [];
      for (const item of frame as readonly MessageEvent<unknown>[]) {
        if (item.topic === topic) {
          const ts = new Date().toLocaleTimeString();
          const content = (item as MessageEvent<{ data: string }>).message.data;
          setMessages((cur) => [...cur, { timestamp: ts, content }]);
        }
      }
    },
    [setTopics, state.data_1.commentTopic],
  );

  useLayoutEffect(() => {
    context.onRender = onRender;
    context.watch("topics");
    context.watch("currentFrame");
    context.watch("colorScheme");
  }, [context, onRender]);

  useEffect(() => {
    renderDone?.();
  }, [renderDone]);

  const send = useCallback(() => {
    const topic = state.data_1.commentTopic;
    if (!topic) return;

    const raw = newMessage.trim();
    if (!raw) return;

    const name = (state.data_1.name ?? "").trim();
    const payload: StringMessage = { data: name ? `${name}: ${raw}` : raw };

    context.publish?.(topic, payload);
    setNewMessage("");
  }, [context, state.data_1.commentTopic, state.data_1.name, newMessage]);

  const onKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const noPath = !state.data_1.commentTopic;
  const noMsgs = messages.length === 0;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {/* Transparent wrapper; framed inner area matches Foxglove surfaces */}
      <Paper
        variant="outlined"
        className="fox-panel-card"
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          p: 1.5,
          gap: 1.25,
          backgroundColor: "transparent",
        }}
      >
        {/* Message frame */}
        <Box
          className="fox-panel-frame"
          sx={{ flex: 1, minHeight: 0, p: 1, position: "relative", overflowY: "auto" }}
        >
          {(noPath || noMsgs) && (
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: "none",
                px: 2,
                backgroundColor: "transparent",
              }}
            >
              <Typography variant="body2" color="text.secondary" align="center">
                {noPath ? "No message path entered" : "Waiting for first message"}
              </Typography>
            </Box>
          )}

          {messages.map((m, i) => {
            const { name, body } = parsePrefixedMessage(m.content);
            const hue = name ? hashHue(name) : undefined;
            return (
              <Box key={i} sx={{ mb: 1, display: "flex", gap: 1 }}>
                <Typography variant="body2" sx={{ whiteSpace: "nowrap", opacity: 0.9 }}>
                  [{m.timestamp}]:
                </Typography>
                <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", flex: 1 }}>
                  {name ? (
                    <>
                      <span
                        style={{
                          color: `hsl(${hue} 70% 60%)`,
                          fontWeight: 600,
                        }}
                      >
                        {name}:
                      </span>{" "}
                      {body}
                    </>
                  ) : (
                    m.content
                  )}
                </Typography>
              </Box>
            );
          })}
          <div ref={endRef} />
        </Box>

        {/* Input row */}
        <Box sx={{ display: "flex", gap: 1, backgroundColor: "transparent" }}>
          <TextField
            variant="outlined"
            size="small"
            fullWidth
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Type your message here..."
            multiline
            minRows={2}
            maxRows={6}
            sx={{
              "& .MuiOutlinedInput-root": {
                backgroundColor: (t) =>
                  t.palette.mode === "dark" ? "rgb(41,41,44)" : "#fff",
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "divider",
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "divider",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: "primary.main",
                  borderWidth: 2,
                },
              },
            }}
          />
          <Button variant="contained" color="primary" onClick={send}>
            Send
          </Button>
        </Box>
      </Paper>
    </ThemeProvider>
  );
}

export function initCommentPanel(context: PanelExtensionContext): () => void {
  ReactDOM.render(<CommentPanel context={context} />, context.panelElement);
  return () => ReactDOM.unmountComponentAtNode(context.panelElement);
}
