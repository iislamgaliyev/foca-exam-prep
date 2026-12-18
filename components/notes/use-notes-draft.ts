"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { saveNotes, type SaveNotesResult } from "@/app/actions/notes";
import { AUTOSAVE_DELAY_MS, sameNotes, type NoteKey } from "@/lib/notes";
import type { NoteFields } from "@/lib/progress";

const SAVE_FAILED = "Couldn't save your notes. Check your connection; your text is kept here.";

export type NotesSaveStatus = "saved" | "unsaved" | "saving" | "error";

export interface NotesDraft {
  /** What the editor shows. */
  values: NoteFields;
  /** What the server last confirmed. */
  saved: NoteFields;
  status: NotesSaveStatus;
  error: string | null;
  /** When the server last confirmed a save in this page visit. */
  savedAt: Date | null;
  setField: (key: NoteKey, value: string) => void;
  /** Saves now instead of waiting for the typing pause (also retries after an error). */
  saveNow: () => void;
  /**
   * Fills an empty field with a suggested draft (autosaved like typing).
   * Only the first call per page visit does anything, so a field the user
   * cleared isn't refilled. Returns whether the draft was used.
   */
  prefill: (key: NoteKey, text: string) => boolean;
}

type Saved = Extract<SaveNotesResult, { ok: true }>;

/**
 * Editor state of a topic's three notes with autosave: a save is sent
 * AUTOSAVE_DELAY_MS after typing stops, when the page is hidden and when the
 * editor goes away. Saves go one at a time; edits made while one is on its
 * way are sent right after. After a failed save nothing is retried until the
 * next edit or `saveNow`, and leaving the page asks for confirmation.
 */
export function useNotesDraft(topicId: string, initial: NoteFields, onSaved: (result: Saved) => void): NotesDraft {
  const [values, setValues] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<Date | null>(null);

  const valuesRef = useRef(initial);
  const savedRef = useRef(initial);
  const inFlight = useRef(false);
  const failed = useRef(false);
  const timer = useRef<number | null>(null);
  const prefilled = useRef(false);
  const onSavedRef = useRef(onSaved);
  onSavedRef.current = onSaved;

  const cancelTimer = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  };

  const flush = useCallback(() => {
    cancelTimer();
    if (inFlight.current || sameNotes(valuesRef.current, savedRef.current)) return;
    const sending = valuesRef.current;
    inFlight.current = true;
    setSaving(true);
    saveNotes({ topicId, ...sending })
      .then((result) => {
        if (!result.ok) {
          failed.current = true;
          setError(result.error);
          return;
        }
        failed.current = false;
        savedRef.current = sending;
        setSaved(sending);
        setSavedAt(new Date(result.savedAt));
        setError(null);
        onSavedRef.current(result);
      })
      .catch(() => {
        failed.current = true;
        setError(SAVE_FAILED);
      })
      .finally(() => {
        inFlight.current = false;
        setSaving(false);
        // Typed while this save was on its way: send that too (not after a failure).
        if (!failed.current && !sameNotes(valuesRef.current, savedRef.current)) flush();
      });
  }, [topicId]);

  const setField = useCallback(
    (key: NoteKey, value: string) => {
      const next = { ...valuesRef.current, [key]: value };
      valuesRef.current = next;
      setValues(next);
      failed.current = false;
      cancelTimer();
      timer.current = window.setTimeout(flush, AUTOSAVE_DELAY_MS);
    },
    [flush],
  );

  const prefill = useCallback(
    (key: NoteKey, text: string) => {
      if (prefilled.current) return false;
      prefilled.current = true;
      if (!text.trim() || valuesRef.current[key].trim()) return false;
      setField(key, text);
      return true;
    },
    [setField],
  );

  // Save when the page is hidden (tab switch, closing on mobile) and when the editor goes away.
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") flush();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [flush]);

  const dirty = !sameNotes(values, saved);

  // Ask before leaving while something isn't saved yet.
  useEffect(() => {
    if (!dirty && !saving) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty, saving]);

  const status: NotesSaveStatus = saving ? "saving" : error ? "error" : dirty ? "unsaved" : "saved";
  return { values, saved, status, error, savedAt, setField, saveNow: flush, prefill };
}
