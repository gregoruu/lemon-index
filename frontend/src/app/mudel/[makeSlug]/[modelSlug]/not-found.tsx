import Link from "next/link";
import { strings } from "@/strings";

export default function ModelNotFound() {
  return (
    <main className="space-y-4">
      <h1>{strings.modelNotFound.heading}</h1>
      <Link href="/">{strings.modelNotFound.homeLink}</Link>
    </main>
  );
}
