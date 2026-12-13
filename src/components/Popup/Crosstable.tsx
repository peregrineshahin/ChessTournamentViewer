import "./Crosstable.css";
import { useEventStore } from "../../context/EventContext";
import { memo } from "react";
import { EngineLogo } from "../EngineWindow/EngineLogo";
import H2hStats from "./H2hStats";

export const Crosstable = memo(() => {
  const activeEvent = useEventStore((state) => state.activeEvent);
  const engines = useEventStore((state) => state.engines) ?? [];

  if (!activeEvent) return null;

  const allGames = [
    ...activeEvent.tournamentDetails.schedule.past,
    ...(activeEvent.tournamentDetails.schedule.present
      ? [activeEvent.tournamentDetails.schedule.present]
      : []),
    ...activeEvent.tournamentDetails.schedule.future,
  ];

  const crosstableClass = engines.length === 2 ? "twoEngines" : "";

  return (
    <table className={`crosstable ${crosstableClass}`}>
      <tbody>
        <tr>
          {/* closing is in the dialog header */}
          <td className="corner" />
          {engines.map((engine, i) => (
            <td key={engine.id}>
              #{i + 1}. {engine.name}
            </td>
          ))}
        </tr>
        {engines.map((engine, i) => (
          <tr key={engine.id}>
            <td>
              <div className="crosstableEngine">
                <EngineLogo engine={engine} size={32} />
                <div>
                  <p className="engineName">
                    #{i + 1}. {engine.name}
                  </p>
                  <p className="engineStats">
                    {engine.points} / {engine.playedGames} ({engine.perf}%)
                  </p>
                </div>
              </div>
            </td>
            {engines.map((engine2) => {
              if (engine.id === engine2.id) {
                return (
                  <td key={engine2.id} className="selfCell">
                    –
                  </td>
                );
              }
              return (
                <td key={engine2.id}>
                  <H2hStats
                    engine={engine}
                    engine2={engine2}
                    allGames={allGames}
                  />
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
});
