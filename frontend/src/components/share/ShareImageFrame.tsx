import type { ReactNode } from "react";
import { strings } from "@/strings";

export function ShareImageFrame({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 64,
        backgroundColor: "#ffd21f",
        color: "#191919",
      }}
    >
      {children}
      <div style={{ fontSize: 28 }}>{strings.title}</div>
    </div>
  );
}
