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
import { LocaleProvider } from "@douyinfe/semi-ui";
import en_US from "@douyinfe/semi-ui/lib/es/locale/source/en_US";
import { TopBar } from "./components/EventListWindow/EventListWindow";
import { Popup } from "./components/Popup/Popup";
import { Workspace } from "./components/Workspace/Workspace";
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
        <TopBar />
        <Workspace />
      </div>
    </LocaleProvider>
  );
}

export default App;
