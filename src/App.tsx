import {
  CategoryScale,
  Chart,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from "chart.js";
import "./App.css";
import { EngineWindow } from "./components/EngineWindow/EngineWindow";
import { EventListWindow } from "./components/EventListWindow/EventListWindow";
import { GraphWindow } from "./components/GraphWindow/GraphWindow";
import { StandingsWindow } from "./components/StandingsWindow/StandingsWindow";

import { BoardWindow } from "./components/BoardWindow/BoardWindow";
import { ScheduleWindow } from "./components/ScheduleWindow/ScheduleWindow";
import { Popup } from "./components/Popup/Popup";

import { LocaleProvider } from "@douyinfe/semi-ui";
import en_US from "@douyinfe/semi-ui/lib/es/locale/source/en_US";
import { useTournamentConnection } from "./hooks/useTournamentConnection";
import { useHotkeys } from "./hooks/useHotkeys";

Chart.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);
Chart.defaults.font.family = '"Noto Sans", system-ui, sans-serif';
Chart.defaults.color = "#a1a1a1";

function App() {
  useTournamentConnection();
  useHotkeys();

  return (
    <LocaleProvider locale={en_US}>
      <div className="app">
        <Popup />

        <EventListWindow />

        <EngineWindow />

        <BoardWindow />

        <StandingsWindow />

        <GraphWindow />

        <ScheduleWindow />

        <p className="githubPlug">
          Contribute or report issues on{" "}
          <a
            href="https://github.com/Yoshie2000/ChessTournamentViewer"
            target="_blank"
          >
            GitHub
          </a>
        </p>
      </div>
    </LocaleProvider>
  );
}

export default App;
