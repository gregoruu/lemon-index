import Link from "next/link";
import { strings } from "@/strings";

export default function MakeNotFound() {
  return (
    <main className="space-y-4">
      <h1>{strings.makeNotFound.heading}</h1>
      <Link href="/">{strings.makeNotFound.homeLink}</Link>
    </main>
  );
}
