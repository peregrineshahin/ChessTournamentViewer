import { useState } from "react";
import { GamePanel } from "../BoardWindow/BoardWindow";
import { EngineWindowMobile } from "../EngineWindow/EngineWindowMobile";
import { GraphWindow } from "../GraphWindow/GraphWindow";
import { ScheduleWindow } from "../ScheduleWindow/ScheduleWindow";
import { ChatPanel } from "../ScheduleWindow/ChatPanel";
import { StandingsWindow } from "../StandingsWindow/StandingsWindow";
import { useActiveKibitzers } from "../../hooks/useActiveKibitzers";
import "./TabletLayout.css";

const SCHEDULE_TABS = ["Schedule", "Chat"] as const;

/**
 * Tablets: the original tablet design as a scrolling page. Board and moves
 * next to the engine comparison table, then graph, schedule/chat and
 * standings at full width.
 */
export function TabletLayout() {
  const activeKibitzers = useActiveKibitzers();
  const [scheduleTab, setScheduleTab] =
    useState<(typeof SCHEDULE_TABS)[number]>("Schedule");

  // Schedule / Chat switch, shown in the toolbar like the original
  const scheduleTabs = (
    <div className="segmented" role="tablist">
      {SCHEDULE_TABS.map((tab) => (
        <button
          key={tab}
          role="tab"
          aria-selected={scheduleTab === tab}
          className={scheduleTab === tab ? "active" : ""}
          onClick={() => setScheduleTab(tab)}
        >
          {tab}
        </button>
      ))}
    </div>
  );

  return (
    <main className="tabletLayout">
      <div className="tabletTop">
        <section className="tabletCard tabletGame">
          <GamePanel />
        </section>
        <section className="tabletCard tabletEngines">
          <EngineWindowMobile activeKibitzers={activeKibitzers} />
        </section>
      </div>

      <section className="tabletCard tabletGraph">
        <GraphWindow />
      </section>

      <section className="tabletCard tabletSchedule">
        <div className="tabletCardBody" hidden={scheduleTab !== "Schedule"}>
          <ScheduleWindow toolbarStart={scheduleTabs} />
        </div>
        <div className="tabletCardBody panel" hidden={scheduleTab !== "Chat"}>
          <div className="panelToolbar">{scheduleTabs}</div>
          <ChatPanel />
        </div>
      </section>

      <section className="tabletCard tabletStandings">
        <h4 className="tabletCardTitle">Standings</h4>
        <StandingsWindow />
      </section>
    </main>
  );
}
