import { useCallback, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "./index";
import {
  chatAppendAssistantDelta,
  chatAppendUser,
  chatClear,
  chatFinishAssistant,
  chatSetParsed,
  chatStartAssistant,
  setChatDraft,
} from "./bookingSlice";
import type { ParsedAvailability } from "../types";

export type ChatStreamStatus = "idle" | "streaming" | "error" | "disabled";

export interface UseChatStreamResult {
  status: ChatStreamStatus;
  error: string | null;
  send: (message: string) => Promise<void>;
  cancel: () => void;
  reset: () => void;
}

interface StreamEvent {
  type: string;
  text?: string;
  parse?: {
    windows: Array<{ days: number[]; startMin: number; endMin: number }>;
    durationMins?: number;
    tone?: string;
    note?: string;
  };
  usage?: Record<string, number>;
}

function nowTime(): string {
  const d = new Date();
  return `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function useChatStream(): UseChatStreamResult {
  const dispatch = useAppDispatch();
  const hostSlug = useAppSelector((s) => s.booking.hostSlug);
  const durationMins = useAppSelector((s) => s.booking.durationMins);
  const history = useAppSelector((s) => s.booking.chatMessages);

  const [status, setStatus] = useState<ChatStreamStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStatus("idle");
  }, []);

  const reset = useCallback(() => {
    cancel();
    setError(null);
    setStatus("idle");
    dispatch(chatClear());
  }, [cancel, dispatch]);

  const send = useCallback(
    async (message: string) => {
      const text = message.trim();
      if (!text) return;

      cancel();
      setError(null);
      setStatus("streaming");

      dispatch(chatAppendUser({ text, time: nowTime() }));
      dispatch(chatStartAssistant({ time: nowTime() }));

      const controller = new AbortController();
      abortRef.current = controller;

      const payload = {
        hostSlug,
        durationMins,
        history: history.map((m) => ({ role: m.role, text: m.text })),
        message: text,
      };

      let resp: Response;
      try {
        resp = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
      } catch (err) {
        if (controller.signal.aborted) return;
        dispatch(chatAppendAssistantDelta("(network error)"));
        dispatch(chatFinishAssistant());
        setStatus("error");
        setError(err instanceof Error ? err.message : "network error");
        return;
      }

      if (resp.status === 503) {
        dispatch(chatAppendAssistantDelta("(chat disabled — set SIMPLECAL_ANTHROPIC_API_KEY)"));
        dispatch(chatFinishAssistant());
        setStatus("disabled");
        setError("chat endpoint returned 503 — no API key configured");
        return;
      }
      if (!resp.ok || !resp.body) {
        dispatch(chatAppendAssistantDelta(`(error: HTTP ${resp.status})`));
        dispatch(chatFinishAssistant());
        setStatus("error");
        setError(`HTTP ${resp.status}`);
        return;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          while (true) {
            const sepIdx = buffer.indexOf("\n\n");
            if (sepIdx === -1) break;
            const frame = buffer.slice(0, sepIdx);
            buffer = buffer.slice(sepIdx + 2);
            processFrame(frame, (ev) => {
              if (ev.type === "text" && ev.text) {
                dispatch(chatAppendAssistantDelta(ev.text));
              } else if (ev.type === "parse" && ev.parse) {
                const parsed: ParsedAvailability = {
                  windows: ev.parse.windows ?? [],
                  durationMins: ev.parse.durationMins,
                  tone: ev.parse.tone as ParsedAvailability["tone"],
                  note: ev.parse.note,
                };
                dispatch(chatSetParsed(parsed));
              } else if (ev.type === "error" && ev.text) {
                setError(ev.text);
              }
            });
          }
        }
        dispatch(chatFinishAssistant());
        dispatch(setChatDraft(""));
        setStatus("idle");
      } catch (err) {
        if (controller.signal.aborted) return;
        dispatch(chatFinishAssistant());
        setStatus("error");
        setError(err instanceof Error ? err.message : "stream error");
      } finally {
        abortRef.current = null;
      }
    },
    [cancel, dispatch, hostSlug, durationMins, history],
  );

  return { status, error, send, cancel, reset };
}

function processFrame(frame: string, onEvent: (ev: StreamEvent) => void) {
  const lines = frame.split("\n");
  let dataStr = "";
  for (const line of lines) {
    if (line.startsWith("data:")) {
      dataStr += line.slice(5).trimStart();
    }
  }
  if (!dataStr) return;
  try {
    const ev = JSON.parse(dataStr) as StreamEvent;
    onEvent(ev);
  } catch {
    // skip non-JSON data frames
  }
}
