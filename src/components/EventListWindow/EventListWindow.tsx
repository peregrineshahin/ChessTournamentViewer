import { memo, useCallback } from "react";
import { useEventStore, type ProviderKey } from "../../context/EventContext";
import {
  LuCheck,
  LuGithub,
  LuPanelsTopLeft,
  LuRotateCcw,
  LuSettings,
} from "react-icons/lu";
import { EventList } from "./EventList";
import { usePopup } from "../../context/PopupContext";
import { Button, Dropdown } from "@douyinfe/semi-ui";
import { useLayout } from "../../context/LayoutContext";
import { PANELS, openPanel, resetLayout } from "../Workspace/layout";
import "./TopBar.css";

function LiveBadge() {
  const isLive = useEventStore((state) => {
    const present = state.activeEvent?.tournamentDetails.schedule.present;
    const gameNr = state.activeGame?.gameDetails.gameNr;
    return (
      !!present && gameNr !== undefined && present.gameNr === String(gameNr)
    );
  });
  const gameNr = useEventStore((state) => state.activeGame?.gameDetails.gameNr);

  if (gameNr === undefined) return null;
  return isLive ? (
    <span className="statusBadge live" title="Watching the live game">
      <span className="liveDot" /> Live
    </span>
  ) : (
    <span className="statusBadge" title="Viewing a finished game">
      Game {gameNr}
    </span>
  );
}

function LayoutMenu() {
  const api = useLayout((state) => state.api);
  const openPanels = useLayout((state) => state.openPanels);

  const togglePanel = (id: (typeof PANELS)[number]["id"]) => {
    if (!api) return;
    const panel = api.getPanel(id);
    if (panel) panel.api.close();
    else openPanel(api, id);
  };

  return (
    <Dropdown
      trigger="click"
      position="bottomRight"
      clickToHide={false}
      render={
        <Dropdown.Menu className="layoutMenu">
          <Dropdown.Title>Panels</Dropdown.Title>
          {PANELS.map(({ id, title, icon: Icon, locked }) => {
            const open = locked || openPanels.includes(id);
            return (
              <Dropdown.Item
                key={id}
                icon={<Icon />}
                onClick={locked ? undefined : () => togglePanel(id)}
                className={(open ? "isOpen" : "") + (locked ? " isLocked" : "")}
              >
                <span className="layoutMenuLabel">{title}</span>
                <LuCheck className="layoutMenuCheck" />
              </Dropdown.Item>
            );
          })}
          <Dropdown.Divider />
          <Dropdown.Item icon={<LuRotateCcw />} onClick={resetLayout}>
            Reset layout
          </Dropdown.Item>
          <div className="layoutMenuHint">
            Drag a tab onto another panel to stack it there or split the space
            (aim for an edge). Drag the gaps to resize. Right-click a tab for
            more.
          </div>
        </Dropdown.Menu>
      }
    >
      <Button title="Panels & layout" className="iconButton">
        <LuPanelsTopLeft />
      </Button>
    </Dropdown>
  );
}

export const TopBar = memo(
  ({ showLayoutMenu = true }: { showLayoutMenu?: boolean }) => {
    const activeEvent = useEventStore((state) => state.activeEvent);
    const activeProvider = useEventStore((state) => state.activeProvider);
    const setActiveProvider = useEventStore((state) => state.setActiveProvider);

    const setPopupState = usePopup((state) => state.setPopupState);

    const eventName = activeEvent?.tournamentDetails.name;

    const handleProviderClick = useCallback(
      (provider: ProviderKey) => {
        setActiveProvider(provider);
        setTimeout(() => {
          useEventStore.getState().requestEvent();
        }, 10);
      },
      [setActiveProvider]
    );

    return (
      <header className="topBar">
        <div className="brand">
          <div className="brandText">
            <span className="brandName">Chess Tournament Viewer</span>
            <span className="eventName" title={eventName}>
              {eventName ?? "Loading event…"}
            </span>
          </div>
          <LiveBadge />
        </div>

        <div className="topBarControls">
          <div className="eventPicker">
            <EventList />
          </div>
          <div className="segmented providerTabs" role="tablist">
            {(["tcec", "ccc"] as const).map((provider) => (
              <button
                key={provider}
                role="tab"
                aria-selected={activeProvider === provider}
                className={activeProvider === provider ? "active" : ""}
                disabled={activeProvider === provider}
                onClick={() => handleProviderClick(provider)}
                title={provider === "tcec" ? "TCEC Live" : "CCC Live"}
              >
                {provider.toUpperCase()}
              </button>
            ))}
          </div>
          {showLayoutMenu && <LayoutMenu />}
          <Button
            className="iconButton"
            onClick={() => setPopupState("settings")}
            title="Settings"
          >
            <LuSettings />
          </Button>
          <a
            className="githubLink"
            href="https://github.com/Yoshie2000/ChessTournamentViewer"
            target="_blank"
            rel="noreferrer"
            title="Contribute or report issues on GitHub"
          >
            <LuGithub />
          </a>
        </div>
      </header>
    );
  }
);

/** @deprecated use TopBar */
export const EventListWindow = TopBar;
