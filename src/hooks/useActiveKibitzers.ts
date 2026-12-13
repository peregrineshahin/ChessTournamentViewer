import { useState } from "react";
import { shallow } from "zustand/shallow";
import { useInterval } from "./useInterval";

type KibitzerColor = "green" | "blue" | "red";

/** Kibitzer slots that currently have an engine attached. */
export function useActiveKibitzers() {
  const [activeKibitzers, setActiveKibitzers] = useState<KibitzerColor[]>([]);

  useInterval((state) => {
    const active = (["green", "blue", "red"] as const).filter(
      (color) => state.liveInfos[color].engineInfo.name !== ""
    );
    setActiveKibitzers((previous) =>
      shallow(active, previous) ? previous : active
    );
  });

  return activeKibitzers;
}
