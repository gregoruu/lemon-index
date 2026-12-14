import type { Metadata } from "next";
import { strings } from "@/strings";

export const metadata: Metadata = {
  title: strings.title,
  description: strings.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="et">
      <body>
        {children}
        <footer>
          <a href="https://andmed.eesti.ee/datasets/maismaasoidukite-tehnoulevaatused-eestis">
            {strings.source}
          </a>
        </footer>
      </body>
    </html>
  );
}
