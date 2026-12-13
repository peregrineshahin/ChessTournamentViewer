import { useEffect } from "react";
import { usePopup } from "../context/PopupContext";
import { useEventStore } from "../context/EventContext";

/** Global hotkeys: Esc closes popups, C crosstable/brackets, S settings. */
export function useHotkeys() {
  useEffect(() => {
    const controller = new AbortController();

    window.addEventListener(
      "keydown",
      (e) => {
        const state = usePopup.getState();

        // typing in a field (event search, settings inputs) is not a hotkey
        if (
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement
        )
          return;

        // TODO: cannot test that locally, need a deploy
        if (e.target instanceof HTMLDivElement) {
          const isTwitchInputElement = e.target.getAttribute("role");

          if (isTwitchInputElement) {
            e.stopPropagation();
            return;
          }
        }

        // can add/modify hotkeys there
        if (e.code === "Escape") {
          state.setPopupState("none");
        } else if (e.code === "KeyC") {
          const isCup =
            !!useEventStore.getState().activeEvent?.tournamentDetails
              .cupMatches;
          state.setPopupState(isCup ? "cupBrackets" : "crosstable");
        } else if (e.code === "KeyS") {
          state.setPopupState("settings");
        }
      },
      { signal: controller.signal }
    );

    return () => {
      controller.abort();
    };
  }, []);
}
