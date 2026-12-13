import { EngineLogo } from "./EngineLogo";
import { useLiveInfo } from "../../context/LiveInfoContext";
import type { EngineColor } from "../../LiveInfo";

export function KibitzerTableHeader({ color }: { color: EngineColor }) {
  const engineInfo = useLiveInfo((state) => state.liveInfos[color].engineInfo);

  return (
    <span className="engineHeader">
      <EngineLogo engine={engineInfo} key={color} />
      <span className="engineName" title={engineInfo.name}>
        {engineInfo.name}
      </span>
    </span>
  );
}
