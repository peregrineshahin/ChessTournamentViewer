import { create } from "zustand";
import type { DockviewApi } from "dockview-react";
import { zustandHmrFix } from "./ZustandHMRFix";

type LayoutContext = {
  api: DockviewApi | null;
  openPanels: string[];
  setApi: (api: DockviewApi | null) => void;
  syncOpenPanels: () => void;
};

export const useLayout = create<LayoutContext>((set, get) => ({
  api: null,
  openPanels: [],
  setApi(api) {
    set({ api });
    get().syncOpenPanels();
  },
  syncOpenPanels() {
    const api = get().api;
    set({ openPanels: api ? api.panels.map((panel) => panel.id) : [] });
  },
}));

zustandHmrFix("layoutContext", useLayout);
