import { ShareImageFrame } from "@/components/share/ShareImageFrame";
import type { ModelFailureRates, RegistrationYearFailureRate } from "@/lib/api/models";
import { formatPercent } from "@/lib/format";
import { inspectionYears, pageName } from "@/lib/model/modelPage";
import { strings } from "@/strings";

export function ModelShareImage({ failureRates }: { failureRates: ModelFailureRates }) {
  const { registrationYearTotal, years } = failureRates;
  const name = pageName(failureRates);
  return (
    <ShareImageFrame>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 60, letterSpacing: -2 }}>{name}</div>
        <div style={{ marginTop: 8, fontSize: 32, color: "#666666" }}>
          {strings.shareImage.failed(inspectionYears(years))}
        </div>
      </div>
      {registrationYearTotal && <RateBars name={name} total={registrationYearTotal} />}
    </ShareImageFrame>
  );
}

type RateBarsProps = {
  name: string;
  total: RegistrationYearFailureRate;
};

function RateBars({ name, total }: RateBarsProps) {
  const { failureRate, averageFailureRate } = total;
  const highestRate = Math.max(failureRate, averageFailureRate);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      <RateBar label={name} rate={failureRate} highestRate={highestRate} color="#257de0" />
      <RateBar
        label={strings.registrationYears.averageCarOfTheseYears}
        rate={averageFailureRate}
        highestRate={highestRate}
        color="#8a8a8a"
      />
    </div>
  );
}

type RateBarProps = {
  label: string;
  rate: number;
  highestRate: number;
  color: string;
};

function RateBar({ label, rate, highestRate, color }: RateBarProps) {
  const longestBar = 860;
  const width = Math.round((rate / highestRate) * longestBar);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ fontSize: 28, color: "#666666" }}>{label}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ width, height: 44, borderRadius: 8, backgroundColor: color }} />
        <div style={{ fontSize: 52 }}>{formatPercent(rate)}</div>
      </div>
    </div>
  );
}
