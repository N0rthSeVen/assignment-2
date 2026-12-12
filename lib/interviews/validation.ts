export type InterviewData = {
  stage: string;
  scheduledAt: string;
  notes: string;
};

export type InterviewInput = {
  stage: string;
  scheduledAt: string;
  notes: string;
};

export type InterviewFieldErrors = {
  stage?: string;
  scheduledAt?: string;
  notes?: string;
};

export type InterviewValidationResult =
  | { ok: true; data: InterviewData }
  | { ok: false; errors: InterviewFieldErrors };

const MAX_STAGE_LENGTH = 200;
const MAX_NOTES_LENGTH = 2000;
const SCHEDULED_AT_PATTERN = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/;

export function parseScheduledAt(value: string): Date {
  if (value.length === 10) {
    return new Date(`${value}T00:00:00Z`);
  }
  return new Date(`${value}:00Z`);
}

export function validateInterview(
  input: InterviewInput
): InterviewValidationResult {
  const errors: InterviewFieldErrors = {};
  const stage = input.stage.trim();
  const scheduledAt = input.scheduledAt.trim();
  const notes = input.notes.trim();

  if (stage.length === 0) {
    errors.stage = "Stage is required.";
  } else if (stage.length > MAX_STAGE_LENGTH) {
    errors.stage = `Stage must be at most ${MAX_STAGE_LENGTH} characters.`;
  }

  if (scheduledAt.length === 0) {
    errors.scheduledAt = "Scheduled date is required.";
  } else if (
    !SCHEDULED_AT_PATTERN.test(scheduledAt) ||
    Number.isNaN(Date.parse(scheduledAt))
  ) {
    errors.scheduledAt =
      "Scheduled date must be a valid date in YYYY-MM-DD or YYYY-MM-DDTHH:MM format.";
  }

  if (notes.length > MAX_NOTES_LENGTH) {
    errors.notes = `Notes must be at most ${MAX_NOTES_LENGTH} characters.`;
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      stage,
      scheduledAt,
      notes,
    },
  };
}
