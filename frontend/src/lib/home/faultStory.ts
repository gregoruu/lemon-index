import { type Direction, directionBetween, directionTo, type Highlights } from "@/lib/car/carView";

export type StoryPose = {
  direction: Direction;
  highlights: Highlights;
};

export function storyPose(groupCodes: string[], progress: number): StoryPose {
  const lastIndex = groupCodes.length - 1;
  const position = Math.min(lastIndex, Math.max(0, progress * groupCodes.length - 0.5));
  const index = Math.min(lastIndex, Math.floor(position));
  const nextIndex = Math.min(lastIndex, index + 1);
  const part = turningPart(position - index);
  const current = groupCodes[index];
  const next = groupCodes[nextIndex];
  const direction = directionBetween(directionTo(current), directionTo(next), part);
  const highlights = index === nextIndex ? { [current]: 1 } : { [current]: 1 - part, [next]: part };
  return { direction, highlights };
}

function turningPart(part: number): number {
  const stillAtBothEnds = 0.25;
  const turning = (part - stillAtBothEnds) / (1 - 2 * stillAtBothEnds);
  const limited = Math.min(1, Math.max(0, turning));
  return limited * limited * (3 - 2 * limited);
}
