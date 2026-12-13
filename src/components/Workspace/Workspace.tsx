import { useEffect, useState } from "react";
import {
  DockviewDefaultTab,
  DockviewReact,
  themeAbyssSpaced,
  type DockviewReadyEvent,
  type DockviewTheme,
  type GetTabContextMenuItemsParams,
  type IDockviewHeaderActionsProps,
  type IDockviewPanelHeaderProps,
  type IWatermarkPanelProps,
} from "dockview-react";
import "dockview-react/dist/styles/dockview.css";
import "./Workspace.css";
import { LuMaximize2, LuMinimize2, LuLayoutDashboard } from "react-icons/lu";
import { Button } from "@douyinfe/semi-ui";
import {
  buildDefaultLayout,
  dockviewComponents,
  pinBoardGroup,
  resetLayout,
} from "./layout";
import { useLayout } from "../../context/LayoutContext";

// bump when the default layout changes in a way old saves should not keep
const LAYOUT_STORAGE_KEY = "S|layout.v7";

const theme: DockviewTheme = {
  ...themeAbyssSpaced,
  name: "ctv",
  gap: 8,
  tabGroupIndicator: "none",
};

function loadLayout() {
  try {
    const raw = localStorage.getItem(LAYOUT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveLayout(layout: unknown) {
  try {
    localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(layout));
  } catch {
    // storage full or blocked: the layout simply isn't remembered
  }
}

function onReady({ api }: DockviewReadyEvent) {
  const saved = loadLayout();
  let restored = false;
  if (saved) {
    try {
      api.fromJSON(saved);
      // drop panels from older versions that no longer exist
      restored = api.panels.length > 0;
    } catch {
      restored = false;
    }
  }
  if (!restored) buildDefaultLayout(api);
  else pinBoardGroup(api);

  let saveTimer: ReturnType<typeof setTimeout> | undefined;
  api.onDidLayoutChange(() => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => saveLayout(api.toJSON()), 300);
  });

  const sync = () => useLayout.getState().syncOpenPanels();
  api.onDidAddPanel(sync);
  api.onDidRemovePanel(sync);
  api.onDidLayoutFromJSON(sync);

  useLayout.getState().setApi(api);
}

function GroupActions({ api, containerApi }: IDockviewHeaderActionsProps) {
  const [maximized, setMaximized] = useState(api.isMaximized());

  useEffect(() => {
    const disposable = containerApi.onDidMaximizedGroupChange(() =>
      setMaximized(api.isMaximized())
    );
    return () => disposable.dispose();
  }, [api, containerApi]);

  return (
    <div className="groupActions">
      <button
        className="groupAction"
        title={maximized ? "Restore" : "Maximize"}
        onClick={() => (maximized ? api.exitMaximized() : api.maximize())}
      >
        {maximized ? <LuMinimize2 /> : <LuMaximize2 />}
      </button>
    </div>
  );
}

/** Tab without a close button (and no middle-click close) for the board. */
function LockedTab(props: IDockviewPanelHeaderProps) {
  return <DockviewDefaultTab {...props} hideClose />;
}

const tabComponents = { locked: LockedTab };

/**
 * Right-click on a tab. Dragging a tab onto another panel does the same
 * (hovering near an edge highlights the half it will take); this is the
 * discoverable way.
 */
function tabContextMenu({ panel, group }: GetTabContextMenuItemsParams) {
  const sharesGroup = group.panels.length > 1;
  return [
    {
      label: "Split right",
      disabled: !sharesGroup,
      action: () => panel.api.moveTo({ group, position: "right" }),
    },
    {
      label: "Split down",
      disabled: !sharesGroup,
      action: () => panel.api.moveTo({ group, position: "bottom" }),
    },
    "separator" as const,
    "maximize" as const,
    "float" as const,
    "separator" as const,
    "close" as const,
  ];
}

function Watermark(_props: IWatermarkPanelProps) {
  return (
    <div className="workspaceEmpty">
      <LuLayoutDashboard size={40} />
      <div>All panels are closed</div>
      <Button onClick={resetLayout}>Restore default layout</Button>
    </div>
  );
}

export function Workspace() {
  // onReady hands the api to the layout store. No unmount cleanup: StrictMode's
  // simulated unmount would wipe the api dockview just handed us.
  return (
    <DockviewReact
      className="workspace"
      theme={theme}
      components={dockviewComponents}
      tabComponents={tabComponents}
      rightHeaderActionsComponent={GroupActions}
      watermarkComponent={Watermark}
      onReady={onReady}
      singleTabMode="default"
      getTabContextMenuItems={tabContextMenu}
    />
  );
}
