import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "@douyinfe/semi-ui";
import { MdOutlineClose } from "react-icons/md";
import "./Modal.css";

type ModalProps = {
  title: string;
  subtitle?: string;
  size?: "small" | "large";
  onClose: () => void;
  children: ReactNode;
};

export function Modal({
  title,
  subtitle,
  size = "small",
  onClose,
  children,
}: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    dialogRef.current?.focus();
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="modalBackdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className={`modal ${size}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
      >
        <header className="modalHeader">
          <div className="modalTitles">
            <h3>{title}</h3>
            {subtitle && <span className="modalSubtitle">{subtitle}</span>}
          </div>
          <Button className="closeButton" onClick={onClose} title="Close (Esc)">
            <MdOutlineClose />
          </Button>
        </header>
        <div className="modalBody">{children}</div>
      </div>
    </div>
  );
}
