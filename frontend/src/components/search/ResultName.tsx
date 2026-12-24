type ResultNameProps = {
  make: string;
  name: string;
};

export function ResultName({ make, name }: ResultNameProps) {
  return (
    <span className="min-w-0 flex-1 text-base text-ink">
      <span className="text-ink-secondary">{make}</span> <span className="font-medium">{name}</span>
    </span>
  );
}
