import type { Metadata } from "next";
import { strings } from "@/strings";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    template: `%s | ${strings.title}`,
    default: strings.title,
  },
  description: strings.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="mx-auto max-w-6xl p-4 text-ink">
        {children}
        <footer className="mt-8 text-sm">
          <a href="https://andmed.eesti.ee/datasets/maismaasoidukite-tehnoulevaatused-eestis">
            {strings.source}
          </a>
        </footer>
      </body>
    </html>
  );
}
