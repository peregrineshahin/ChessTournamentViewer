import { useState, type ReactNode } from "react";
import { Schedule } from "./Schedule";
import { useEventStore } from "@/context/EventContext";
import { Select, Button } from "@douyinfe/semi-ui";
import { LuDownload } from "react-icons/lu";
import { toTitleCaseTCEC } from "@/utils";
import { Spinner } from "../Loading";
import type { PanelProps } from "../Workspace/layout";

type ScheduleWindowProps = PanelProps & {
  /** extra controls at the start of the toolbar (tablet Schedule/Chat tabs) */
  toolbarStart?: ReactNode;
};

export const ScheduleWindow = ({ toolbarStart }: ScheduleWindowProps) => {
  const engines = useEventStore((state) => state.engines);
  const activeEvent = useEventStore((state) => state.activeEvent);
  const activeGame = useEventStore((state) => state.activeGame);

  const isEventRunning = useEventStore(
    (state) => state.activeEvent?.tournamentDetails.schedule.present
  );
  const activeProvider = useEventStore((state) => state.activeProvider);

  const eventDownloadUrl =
    activeProvider === "ccc"
      ? `https://ccc-api.gcp-prod.chess.com/public/download/pgn/event/${activeEvent?.tournamentDetails.tNr}`
      : isEventRunning
        ? undefined
        : `https://ctv.yoshie2000.de/tcec/loglive/archive/${toTitleCaseTCEC(activeEvent?.tournamentDetails.tNr ?? "")}.log.xz`;

  const [selectedEngineId, setSelectedEngineId] = useState<string>("");

  const [previousEvent, setPreviousEvent] = useState(activeEvent);
  if (activeEvent !== previousEvent) {
    setPreviousEvent(activeEvent);
    setSelectedEngineId("");
  }

  return (
    <div className="panel scheduleWindow">
      <div className="panelToolbar">
        {toolbarStart}
        <Select
          onChange={(value) => setSelectedEngineId(value as string)}
          multiple={false}
          style={{ width: 170 }}
          value={selectedEngineId}
          optionList={[
            { value: "", label: "All engines" },
            ...engines.map((engine) => ({
              value: engine.id,
              label: engine.name,
              showTick: false,
            })),
          ]}
        />
        <div className="spacer" />
        {eventDownloadUrl && (
          <a target="_blank" href={eventDownloadUrl}>
            <Button title="Download event PGN / log">
              <LuDownload />
            </Button>
          </a>
        )}
      </div>

      <div className="panelBody">
        {activeEvent && activeGame ? (
          <Schedule selectedEngineId={selectedEngineId} />
        ) : (
          <div className="sectionSpinner">
            <Spinner />
          </div>
        )}
      </div>
    </div>
  );
};
