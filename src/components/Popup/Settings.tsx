import "./Settings.css";
import { memo, useState } from "react";
import { saveSettings } from "../../LocalStorage";
import { usePopup } from "../../context/PopupContext";
import { useSettings } from "../../context/KibitzerSettings";
import { Button, Checkbox, InputNumber } from "@douyinfe/semi-ui";

export const Settings = memo(() => {
  const settings = useSettings();

  const [hash, setHash] = useState(settings.kibitzerSettings.hash);
  const [threads, setThreads] = useState(settings.kibitzerSettings.threads);
  const [enableKibitzer, setEnableKibitzer] = useState(
    settings.kibitzerSettings.enableKibitzer
  );

  const [showCoordinates, setShowCoordinates] = useState(
    settings.showCoordinates
  );

  const setPopupState = usePopup((state) => state.setPopupState);

  function applySettings() {
    saveSettings({ hash, threads, enableKibitzer, showCoordinates });

    settings.setShowCoordinates(showCoordinates);
    settings.setKibitzerSettings({ hash, threads, enableKibitzer });

    if (showCoordinates !== settings.showCoordinates) location.reload();
    else setPopupState("none");
  }

  return (
    <div className="settings">
      <section className="settingsSection">
        <h4>Kibitzer</h4>
        <Checkbox
          onChange={(e) => setEnableKibitzer(!!e.target.checked)}
          defaultChecked={enableKibitzer}
        >
          Enable kibitzer
        </Checkbox>

        <div className="settingsInputs">
          <div className="input">
            <label htmlFor="hash">Hash (MB)</label>
            <InputNumber
              id="hash"
              value={hash}
              min={1}
              onChange={(value) => setHash(Number(value))}
            />
          </div>
          <div className="input">
            <label htmlFor="threads">Threads</label>
            <InputNumber
              id="threads"
              value={threads}
              min={1}
              onChange={(value) => setThreads(Number(value))}
            />
          </div>
        </div>
        <small>
          The Threads setting only applies to native kibitzers, not to Stockfish
          WASM.
        </small>
      </section>

      <section className="settingsSection">
        <h4>Native kibitzers</h4>
        <small>
          To use a local UCI engine as a kibitzer, download{" "}
          <a
            href="https://github.com/Yoshie2000/ChessTournamentViewer/blob/main/native_kibitzer.py"
            target="_blank"
          >
            native_kibitzer.py
          </a>{" "}
          and run it with
        </small>
        <pre>python native_kibitzer.py /path/to/uci/engine</pre>
      </section>

      <section className="settingsSection">
        <h4>Display</h4>
        <Checkbox
          onChange={(e) => setShowCoordinates(!!e.target.checked)}
          defaultChecked={showCoordinates}
        >
          Show board coordinates
        </Checkbox>
      </section>

      <footer className="settingsFooter">
        <Button onClick={() => setPopupState("none")}>Cancel</Button>
        <Button className="primaryButton" onClick={applySettings}>
          Apply
        </Button>
      </footer>
    </div>
  );
});
