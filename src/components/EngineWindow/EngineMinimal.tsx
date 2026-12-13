import { memo, useState } from "react";
import { useLiveInfo } from "../../context/LiveInfoContext";
import { type EngineColor } from "../../LiveInfo";
import { EngineLogo } from "./EngineLogo";
import "./EngineMinimal.css";
import { SkeletonBlock, SkeletonText } from "../Loading";
import { useInterval } from "../../hooks/useInterval";
import { MdInfoOutline } from "react-icons/md";
import { Tooltip } from "@douyinfe/semi-ui";
import { formatTime } from "@/utils";

type EngineCardProps = {
  color: EngineColor;
  className?: string;
  /** hide eval + clock (e.g. engine cards, where the player bars show them) */
  hideOutput?: boolean;
};

const EngineMinimal = memo(
  ({ color, className, hideOutput }: EngineCardProps) => {
    const engine = useLiveInfo(
      (state) => state.liveEngineData[color].engineInfo
    );

    const [score, setScore] = useState<string>();
    const [time, setTime] = useState<number>(1);
    const [toMove, setToMove] = useState(false);

    useInterval((state) => {
      const wtime = state.liveInfos.white.liveInfo?.info.timeLeft;
      const btime = state.liveInfos.black.liveInfo?.info.timeLeft;
      setTime(
        Number(color === "white" ? wtime : color === "black" ? btime : "1") || 1
      );
      setScore(state.liveInfos[color].liveInfo?.info.score);

      const result = state.game.getHeaders()["Result"];
      const running = !result || result === "*";
      setToMove(
        running &&
          state.currentMoveNumber === -1 &&
          (color === "white" || color === "black") &&
          state.game.turn() === color[0]
      );
    });

    const loading = !score || !engine || !time;

    const name = engine.name ? engine.name : color;
    const version = engine.version || engine.config.version;
    const optionNames = Object.keys(engine.config.options);

    return (
      <div
        className={`engineMinimal ${loading ? "loading" : ""} ${toMove ? "toMove" : ""} ${className ?? ""}`}
      >
        {engine ? (
          <EngineLogo engine={engine} size={30} />
        ) : (
          <SkeletonBlock width={32} height={32} style={{ margin: 6 }} />
        )}

        <div className="engineDetails">
          <div className="engineDetailsRow">
            <div className="engineName">{name}</div>
            <Tooltip
              content={
                <div className="engineOptionsTooltip">
                  {optionNames.map((option) => (
                    <div key={option}>
                      {option}: {engine.config.options[option]}
                    </div>
                  ))}
                </div>
              }
            >
              <MdInfoOutline className="engineInfoIcon" />
            </Tooltip>
          </div>
          <div className="engineDetailsRow engineVersion" title={version}>
            {version}
          </div>
        </div>

        {!hideOutput && (
          <div className="engineOutput">
            <div className="engineEvaluation" title="Evaluation">
              {loading ? <SkeletonText width="40px" /> : score}
            </div>
            {/* kibitzers analyse without a clock */}
            {(color === "white" || color === "black") && (
              <div className="engineTime" title="Time left">
                {loading ? <SkeletonText width="64px" /> : formatTime(time)}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
);

export { EngineMinimal };
