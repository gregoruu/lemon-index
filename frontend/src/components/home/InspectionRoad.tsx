import type { ReactNode, Ref } from "react";
import { strings } from "@/strings";

type InspectionRoadProps = {
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
};

export function InspectionRoad({ ref, children }: InspectionRoadProps) {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden pt-9 pb-32 [--lane-height:4rem] sm:[--lane-height:6rem]"
    >
      <div className="relative h-[calc(2*var(--lane-height)+0.75rem)] bg-[#e6e6e3]">
        <div className="absolute inset-x-0 top-1/2 h-[3px] bg-[repeating-linear-gradient(90deg,white_0_46px,transparent_46px_92px)]" />
        <div className="absolute inset-y-0 left-1/2 w-24 -translate-x-1/2 bg-linear-to-r from-transparent via-chart-model/35 to-transparent" />
        {children}
        <Gate />
      </div>
    </div>
  );
}

function Gate() {
  return (
    <div className="absolute -top-9 -bottom-3 left-1/2 z-20 w-24 -translate-x-1/2 border-x-6 border-neutral-900">
      <div className="-mx-1.5 h-8 rounded-t-lg bg-neutral-900 text-center text-[11px] leading-8 font-medium text-white">
        {strings.home.line.gate}
      </div>
    </div>
  );
}
