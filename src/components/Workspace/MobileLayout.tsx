import { useState, type FunctionComponent } from "react";
import { GamePanel } from "../BoardWindow/BoardWindow";
import { EngineWindowMobile } from "../EngineWindow/EngineWindowMobile";
import { useActiveKibitzers } from "../../hooks/useActiveKibitzers";
import { GraphWindow } from "../GraphWindow/GraphWindow";
import { ScheduleWindow } from "../ScheduleWindow/ScheduleWindow";
import { StandingsWindow } from "../StandingsWindow/StandingsWindow";
import { ChatPanel } from "../ScheduleWindow/ChatPanel";
import "./MobileLayout.css";

function MobileEngines() {
  const activeKibitzers = useActiveKibitzers();
  return (
    <div className="panel">
      <EngineWindowMobile activeKibitzers={activeKibitzers} />
    </div>
  );
}

type Section = { id: string; title: string; component: FunctionComponent };

const SECTIONS: Section[] = [
  { id: "engines", title: "Engines", component: MobileEngines },
  { id: "graph", title: "Graph", component: GraphWindow },
  { id: "schedule", title: "Schedule", component: ScheduleWindow },
  { id: "standings", title: "Standings", component: StandingsWindow },
  { id: "chat", title: "Chat", component: ChatPanel },
];

/**
 * Phones: board first (full width, with player bars and a move strip),
 * then one section at a time behind a sticky tab bar.
 */
export function MobileLayout() {
  const [section, setSection] = useState(SECTIONS[0].id);

  return (
    <main className="mobileLayout">
      <section className="mobileGame">
        <GamePanel variant="inline" />
      </section>

      <nav className="mobileTabs" role="tablist">
        {SECTIONS.map(({ id, title }) => (
          <button
            key={id}
            role="tab"
            aria-selected={section === id}
            className={section === id ? "active" : ""}
            onClick={() => setSection(id)}
          >
            {title}
          </button>
        ))}
      </nav>

      {SECTIONS.map(({ id, component: Component }) => (
        <section
          key={id}
          className={`mobileSection mobileSection-${id}`}
          hidden={section !== id}
        >
          <Component />
        </section>
      ))}
    </main>
  );
}
