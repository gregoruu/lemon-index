import { strings } from "@/strings";

export default function Home() {
  return (
    <main>
      <h1>{strings.title}</h1>
      <p>{strings.description}</p>
    </main>
  );
}
