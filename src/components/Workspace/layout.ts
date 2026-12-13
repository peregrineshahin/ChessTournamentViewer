import { createElement, type FunctionComponent } from "react";
import type {
  DockviewApi,
  DockviewPanelApi,
  IDockviewPanelProps,
} from "dockview-react";
import { useLayout } from "../../context/LayoutContext";
import {
  LuChartLine,
  LuCpu,
  LuListOrdered,
  LuMessageSquare,
  LuSquareStack,
  LuTrophy,
  LuUsers,
} from "react-icons/lu";
import { GamePanel } from "../BoardWindow/BoardWindow";
import { EnginesPanel } from "../EngineWindow/EngineWindow";
import { KibitzersPanel } from "../EngineWindow/KibitzerSection";
import { GraphWindow } from "../GraphWindow/GraphWindow";
import { ScheduleWindow } from "../ScheduleWindow/ScheduleWindow";
import { ChatPanel } from "../ScheduleWindow/ChatPanel";
import { StandingsWindow } from "../StandingsWindow/StandingsWindow";

export type PanelId =
  | "game"
  | "engines"
  | "kibitzers"
  | "graph"
  | "schedule"
  | "chat"
  | "standings";

/** Props every panel receives; most panels ignore them. */
export type PanelProps = {
  panelApi?: DockviewPanelApi;
  containerApi?: DockviewApi;
};

type PanelDefinition = {
  id: PanelId;
  title: string;
  icon: FunctionComponent;
  component: FunctionComponent<PanelProps>;
  /** keep mounted while hidden behind another tab (iframes, chessground) */
  alwaysRender?: boolean;
  /** can't be closed: the board is the point of the app */
  locked?: boolean;
  /** narrowest the panel's column may get (the board column sets its own) */
  minimumWidth?: number;
};

export const PANELS: PanelDefinition[] = [
  {
    id: "game",
    title: "Board",
    icon: LuSquareStack,
    component: GamePanel,
    alwaysRender: true,
    locked: true,
  },
  // engine cards with the kibitzers underneath
  {
    id: "engines",
    title: "Engines",
    icon: LuCpu,
    component: EnginesPanel,
    minimumWidth: 340,
  },
  {
    id: "kibitzers",
    title: "Kibitzers",
    icon: LuUsers,
    component: KibitzersPanel,
    minimumWidth: 340,
  },
  {
    id: "graph",
    title: "Graph",
    icon: LuChartLine,
    component: GraphWindow,
    minimumWidth: 300,
  },
  {
    id: "schedule",
    title: "Schedule",
    icon: LuListOrdered,
    component: ScheduleWindow,
    minimumWidth: 300,
  },
  {
    id: "chat",
    title: "Chat",
    icon: LuMessageSquare,
    component: ChatPanel,
    minimumWidth: 280,
    alwaysRender: true,
  },
  {
    id: "standings",
    title: "Standings",
    icon: LuTrophy,
    component: StandingsWindow,
    minimumWidth: 300,
  },
];

export const PANEL_BY_ID = Object.fromEntries(
  PANELS.map((panel) => [panel.id, panel])
) as Record<PanelId, PanelDefinition>;

// Dockview hands every panel its api; ours read app state from stores instead.
export const dockviewComponents = Object.fromEntries(
  PANELS.map(({ id, component }) => [
    id,
    (props: IDockviewPanelProps) =>
      createElement(component, {
        panelApi: props.api,
        containerApi: props.containerApi,
      }),
  ])
) as Record<PanelId, FunctionComponent<IDockviewPanelProps>>;

function addPanel(
  api: DockviewApi,
  id: PanelId,
  position?: Parameters<DockviewApi["addPanel"]>[0]["position"],
  inactive?: boolean
) {
  const definition = PANEL_BY_ID[id];
  return api.addPanel({
    id,
    component: id,
    title: definition.title,
    renderer: definition.alwaysRender ? "always" : "onlyWhenVisible",
    tabComponent: definition.locked ? "locked" : undefined,
    minimumWidth: definition.minimumWidth,
    position,
    inactive,
  });
}

/*
 * Default layouts, described as data. A preset is a list of columns (left
 * to right); each column is a list of areas (top to bottom); each area is a
 * group of tabbed panels. `share` is the fraction of the parent: workspace
 * width for a column, column height for an area. The first panel of an
 * area is shown unless `active` says otherwise.
 */
type Area = { panels: PanelId[]; share: number; active?: PanelId };
type Column = { share: number; areas: Area[] };
type Preset = Column[];

const MORE: PanelId[] = ["graph", "schedule", "standings", "chat"];

/** event | game | engines; the shares differ per screen shape */
const threeColumns = (event: number, game: number): Preset => [
  {
    share: event,
    areas: [
      { panels: ["schedule", "chat"], share: 0.7 },
      { panels: ["standings"], share: 0.3 },
    ],
  },
  {
    share: game,
    areas: [
      { panels: ["game"], share: 0.7 },
      { panels: ["graph"], share: 0.3 },
    ],
  },
  {
    share: 0.24,
    areas: [
      { panels: ["engines"], share: 0.6 },
      { panels: ["kibitzers"], share: 0.4 },
    ],
  },
];

const PRESETS = {
  /** 16:9 and wider: the original proportions */
  wide: threeColumns(0.36, 0.4),
  /** 16:10 and squarer: the board column needs more of the width */
  wideSquare: threeColumns(0.3, 0.46),
  /** short screens: the board gets the whole column, graph moves aside */
  wideShort: [
    {
      share: 0.26,
      areas: [
        { panels: ["schedule", "chat"], share: 0.55 },
        { panels: ["standings", "graph"], share: 0.45, active: "graph" },
      ],
    },
    { share: 0.5, areas: [{ panels: ["game"], share: 1 }] },
    {
      share: 0.24,
      areas: [
        { panels: ["engines"], share: 0.6 },
        { panels: ["kibitzers"], share: 0.4 },
      ],
    },
  ],
  /** narrower windows: game | engines, everything else tabbed */
  narrow: [
    {
      share: 0.64,
      areas: [
        { panels: ["game"], share: 0.7 },
        { panels: MORE, share: 0.3 },
      ],
    },
    {
      share: 0.36,
      areas: [
        { panels: ["engines"], share: 0.6 },
        { panels: ["kibitzers"], share: 0.4 },
      ],
    },
  ],
  narrowShort: [
    { share: 0.64, areas: [{ panels: ["game"], share: 1 }] },
    {
      share: 0.36,
      areas: [
        { panels: ["engines"], share: 0.6 },
        { panels: ["kibitzers", ...MORE], share: 0.4 },
      ],
    },
  ],
} satisfies Record<string, Preset>;

const matches = (query: string) => window.matchMedia(query).matches;

function pickPreset(): Preset {
  const short = matches("(max-height: 819px)");
  if (!matches("(min-width: 1280px)")) {
    // landscape tablets/laptops: full-height board, graph tabbed aside;
    // portrait: the graph fits under the board
    return short || matches("(orientation: landscape)")
      ? PRESETS.narrowShort
      : PRESETS.narrow;
  }
  if (short) return PRESETS.wideShort;
  return matches("(max-aspect-ratio: 17/10)")
    ? PRESETS.wideSquare
    : PRESETS.wide;
}

/** Build the default layout for this window from its preset. */
export function buildDefaultLayout(api: DockviewApi) {
  api.clear();
  const preset = pickPreset();
  const head = (column: Column) => column.areas[0].panels[0];

  // columns first, left to right...
  preset.forEach((column, i) =>
    addPanel(
      api,
      head(column),
      i === 0
        ? undefined
        : { referencePanel: head(preset[i - 1]), direction: "right" }
    )
  );

  // ...then each column's areas, top to bottom, with their tabs
  for (const column of preset) {
    column.areas.forEach((area, i) => {
      const [first, ...tabs] = area.panels;
      if (i > 0) {
        addPanel(api, first, {
          referencePanel: column.areas[i - 1].panels[0],
          direction: "below",
        });
      }
      for (const id of tabs) {
        addPanel(
          api,
          id,
          { referencePanel: first, direction: "within" },
          area.active !== id
        );
      }
    });
  }

  for (const column of preset) {
    const columnGroup = api.getPanel(head(column))?.group;
    columnGroup?.api.setSize({ width: column.share * api.width });
    for (const area of column.areas) {
      api
        .getPanel(area.panels[0])
        ?.group.api.setSize({ height: area.share * api.height });
    }
  }

  api.getPanel("game")?.api.setActive();
  pinBoardGroup(api);
}

/**
 * The board sits on the background without a tab strip or frame. Its group
 * is locked so other panels can dock beside it but never as tabs over it.
 */
export function pinBoardGroup(api: DockviewApi) {
  const group = api.getPanel("game")?.group;
  if (!group) return;
  group.header.hidden = true;
  group.locked = true;
  group.element.classList.add("boardGroup");
}

/** Re-open a closed panel next to the panel it usually lives with. */
export function openPanel(api: DockviewApi, id: PanelId) {
  const existing = api.getPanel(id);
  if (existing) {
    existing.api.setActive();
    return;
  }

  type Direction = "within" | "left" | "right" | "above" | "below";
  // Where each panel goes back to, in order of preference.
  const homes: Record<PanelId, [PanelId, Direction][]> = {
    game: [
      ["graph", "above"],
      ["engines", "left"],
    ],
    engines: [
      ["kibitzers", "above"],
      ["game", "right"],
    ],
    kibitzers: [
      ["engines", "below"],
      ["graph", "within"],
    ],
    graph: [
      ["game", "below"],
      ["standings", "within"],
    ],
    schedule: [
      ["chat", "within"],
      ["standings", "above"],
      ["game", "left"],
    ],
    chat: [
      ["schedule", "within"],
      ["standings", "within"],
    ],
    standings: [
      ["schedule", "below"],
      ["graph", "within"],
    ],
  };

  const home = homes[id].find(([other]) => api.getPanel(other));
  if (home) {
    addPanel(api, id, { referencePanel: home[0], direction: home[1] });
  } else if (api.panels.length > 0) {
    addPanel(api, id, { direction: "right" });
  } else {
    addPanel(api, id);
  }
}

export function resetLayout() {
  const api = useLayout.getState().api;
  if (api) buildDefaultLayout(api);
}
