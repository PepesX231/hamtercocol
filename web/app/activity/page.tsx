import { Menu } from "@/components/home26/Menu";
import { LegacyRuntime } from "@/components/LegacyRuntime";

// Not yet rewritten as React components: the original page runs here (see components/LegacyRuntime.tsx).
export default function Page() {
  return (
    <main>
      <Menu still />
      <LegacyRuntime view="activity" />
    </main>
  );
}
