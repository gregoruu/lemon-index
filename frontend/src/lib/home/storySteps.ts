export function shownStep(stepCount: number, progress: number): number {
  return Math.min(stepCount - 1, Math.max(0, Math.floor(progress * stepCount)));
}
