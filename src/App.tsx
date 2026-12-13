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
import { useMediaQuery } from "react-responsive";
import { TopBar } from "./components/EventListWindow/EventListWindow";
import { Popup } from "./components/Popup/Popup";
import { Workspace } from "./components/Workspace/Workspace";
import { MobileLayout } from "./components/Workspace/MobileLayout";
import { TabletLayout } from "./components/Workspace/TabletLayout";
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

/*
 * Same breakpoints as the original app: phones below 775px, tablets up to
 * 1280px (and touch tablets up to 1400px, e.g. iPad Pro landscape), the
 * dockable dashboard on desktops and laptops above that.
 */
const PHONE = "(max-width: 774px)";
const TABLET = "(max-width: 1279px), (pointer: coarse) and (max-width: 1399px)";

function App() {
  useTournamentConnection();
  useHotkeys();
  const isPhone = useMediaQuery({ query: PHONE });
  const isTablet = useMediaQuery({ query: TABLET });
  const layout = isPhone ? "phone" : isTablet ? "tablet" : "desktop";

  return (
    <LocaleProvider locale={en_US}>
      <div className={`app ${layout}`}>
        <Popup />
        <TopBar showLayoutMenu={layout === "desktop"} />
        {layout === "phone" && <MobileLayout />}
        {layout === "tablet" && <TabletLayout />}
        {layout === "desktop" && <Workspace />}
      </div>
    </LocaleProvider>
  );
}

export default App;
