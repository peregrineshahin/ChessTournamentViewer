import { Button } from "@douyinfe/semi-ui";
import { LuGrid3X3, LuNetwork } from "react-icons/lu";
import { StandingsTable } from "./StandingsTable";
import CupMatchupsTable from "./CupMatchupsTable";
import { useEventStore } from "../../context/EventContext";
import { Spinner } from "../Loading";
import { usePopup } from "../../context/PopupContext";

export function StandingsWindow() {
  const activeEvent = useEventStore((state) => state.activeEvent);
  const activeGame = useEventStore((state) => state.activeGame);
  const setPopupState = usePopup((state) => state.setPopupState);
  const isCup = !!activeEvent?.tournamentDetails.cupMatches;

  return (
    <div className="panel standingsWindow">
      {activeEvent && activeGame ? (
        <>
          <div className="panelToolbar">
            <span className="toolbarTitle">
              {isCup
                ? "Matchups"
                : `${activeEvent.tournamentDetails.engines.length} engines`}
            </span>
            <div className="spacer" />
            {!isCup ? (
              <Button
                onClick={() => setPopupState("crosstable")}
                title="View head-to-head results between all engines"
              >
                <LuGrid3X3 /> Crosstable
              </Button>
            ) : (
              <Button
                onClick={() => setPopupState("cupBrackets")}
                title="View cup brackets"
              >
                <LuNetwork /> Brackets
              </Button>
            )}
          </div>
          <div className="panelBody">
            {isCup ? <CupMatchupsTable /> : <StandingsTable />}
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
        </>
      ) : (
        <div className="sectionSpinner">
          <Spinner />
        </div>
      )}
    </div>
  );
}
