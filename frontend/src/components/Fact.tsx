type FactProps = {
  label: string;
  value: string;
};

export function Fact({ label, value }: FactProps) {
  return (
    <div>
      <dt className="text-ink-secondary">{label}</dt>
      <dd className="mt-0.5 text-base font-medium tabular-nums">{value}</dd>
    </div>
  );
}
