"use client";

import { useState, type FormEvent } from "react";
import type { Interview } from "@/lib/interviews/store";
import {
  errorClasses,
  failureClasses,
  inputClasses,
  labelClasses,
} from "./formStyles";

type InterviewApiResponse = {
  ok?: boolean;
  interview?: Interview;
  errors?: Record<string, string>;
};

const interviewDateTimeFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

function formatScheduledAt(value: string): string {
  return interviewDateTimeFormat.format(new Date(value));
}

export default function InterviewsPanel({
  applicationId,
  interviews,
  onAdded,
  onDeleted,
}: {
  applicationId: string;
  interviews: Interview[];
  onAdded: (interview: Interview) => void;
  onDeleted: (interviewId: string) => void;
}) {
  const [stage, setStage] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string> | null>(null);
  const [requestFailed, setRequestFailed] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setErrors(null);
    setRequestFailed(false);

    let response: Response;
    try {
      response = await fetch(`/api/applications/${applicationId}/interviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage, scheduledAt, notes }),
      });
    } catch {
      setRequestFailed(true);
      setSaving(false);
      return;
    }

    let body: InterviewApiResponse | null = null;
    try {
      body = (await response.json()) as InterviewApiResponse;
    } catch {
      body = null;
    }

    const created = body?.interview;
    if (response.status === 201 && body?.ok === true && created) {
      onAdded(created);
      setStage("");
      setScheduledAt("");
      setNotes("");
      setSaving(false);
      return;
    }

    if (response.status === 400 && body?.errors) {
      setErrors(body.errors);
      setSaving(false);
      return;
    }

    setRequestFailed(true);
    setSaving(false);
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    setDeleteFailed(false);

    let response: Response;
    try {
      response = await fetch(`/api/interviews/${id}`, { method: "DELETE" });
    } catch {
      setDeleteFailed(true);
      setDeletingId(null);
      return;
    }

    if (response.status === 200) {
      onDeleted(id);
      setDeletingId(null);
      return;
    }

    setDeleteFailed(true);
    setDeletingId(null);
  }

  return (
    <section className="mt-4 border-t border-zinc-200 pt-3 dark:border-zinc-800">
      <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
        Interviews
      </h3>

      {interviews.length === 0 && (
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          No interviews yet.
        </p>
      )}

      {interviews.length > 0 && (
        <ul className="mt-2 space-y-2">
          {interviews.map((interview) => (
            <li
              key={interview.id}
              className="flex items-center justify-between gap-2 text-sm"
            >
              <span className="text-zinc-950 dark:text-zinc-50">
                {interview.stage}
                <span className="text-zinc-500 dark:text-zinc-400">
                  {" "}
                  — {formatScheduledAt(interview.scheduledAt)}
                </span>
              </span>
              <button
                type="button"
                onClick={() => handleDelete(interview.id)}
                disabled={deletingId === interview.id}
                className="shrink-0 rounded-full border border-red-600 px-3 py-1 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-500 dark:text-red-400 dark:hover:bg-red-950"
              >
                {deletingId === interview.id ? "Deleting..." : "Delete"}
              </button>
            </li>
          ))}
        </ul>
      )}

      {deleteFailed && (
        <p role="alert" className={`${failureClasses} mt-2`}>
          Could not delete this interview. Please try again.
        </p>
      )}

      <form onSubmit={handleAdd} noValidate className="mt-3">
        {requestFailed && (
          <p role="alert" className={failureClasses}>
            Request failed: the interview was not saved. Please try again.
          </p>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`interview-stage-${applicationId}`}
              className={labelClasses}
            >
              Stage
            </label>
            <input
              id={`interview-stage-${applicationId}`}
              name="stage"
              type="text"
              value={stage}
              onChange={(event) => setStage(event.target.value)}
              placeholder="e.g. Phone screen"
              className={inputClasses}
            />
            {errors?.stage && <p className={errorClasses}>{errors.stage}</p>}
          </div>

          <div>
            <label
              htmlFor={`interview-date-${applicationId}`}
              className={labelClasses}
            >
              Date
            </label>
            <input
              id={`interview-date-${applicationId}`}
              name="scheduledAt"
              type="datetime-local"
              value={scheduledAt}
              onChange={(event) => setScheduledAt(event.target.value)}
              className={inputClasses}
            />
            {errors?.scheduledAt && (
              <p className={errorClasses}>{errors.scheduledAt}</p>
            )}
          </div>
        </div>

        <div className="mt-3">
          <label
            htmlFor={`interview-notes-${applicationId}`}
            className={labelClasses}
          >
            Notes (optional)
          </label>
          <textarea
            id={`interview-notes-${applicationId}`}
            name="notes"
            rows={2}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            className={inputClasses}
          />
          {errors?.notes && <p className={errorClasses}>{errors.notes}</p>}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="mt-3 rounded-full border border-zinc-300 px-4 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          {saving ? "Adding..." : "Add interview"}
        </button>
      </form>
    </section>
  );
}
