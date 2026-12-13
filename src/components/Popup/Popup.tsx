import { useCallback } from "react";
import { useEventStore } from "../../context/EventContext";
import { usePopup } from "../../context/PopupContext";
import { Settings } from "./Settings";
import { Crosstable } from "./Crosstable";
import { Modal } from "./Modal";
import "./Popup.css";
import CupBrackets from "./CupBrackets";

export const Popup = () => {
  const activeEvent = useEventStore((state) => state.activeEvent);
  const popupState = usePopup((state) => state.popupState);
  const setPopupState = usePopup((state) => state.setPopupState);
  const close = useCallback(() => setPopupState("none"), [setPopupState]);

  switch (popupState) {
    case "settings":
      return (
        <Modal title="Settings" onClose={close}>
          <Settings />
        </Modal>
      );

    case "crosstable":
      return activeEvent ? (
        <Modal
          title="Crosstable"
          subtitle={activeEvent.tournamentDetails.name}
          size="large"
          onClose={close}
        >
          <Crosstable />
        </Modal>
      ) : null;

    case "cupBrackets":
      // brackets keep their full-screen view for now (still WIP)
      return activeEvent ? (
        <div className="popup">
          <CupBrackets />
        </div>
      ) : null;

    default:
      return null;
  }
};
