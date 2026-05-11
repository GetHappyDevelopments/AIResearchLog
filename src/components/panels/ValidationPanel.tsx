import { AlertTriangle, CheckCircle2, CircleAlert } from "lucide-react";
import { useProjectStore } from "../../store/projectStore";

export function ValidationPanel() {
  const validation = useProjectStore((state) => state.validation);

  return (
    <section className="panel validation-panel">
      <h2>Validierung</h2>
      <div className={validation.isValid ? "validation-summary ok" : "validation-summary error"}>
        {validation.isValid ? <CheckCircle2 size={18} /> : <CircleAlert size={18} />}
        <span>{validation.isValid ? "Projekt gültig" : "Projekt enthält Fehler"}</span>
      </div>
      <div className="message-list">
        {validation.messages.length === 0 ? (
          <p className="muted">Keine Hinweise.</p>
        ) : (
          validation.messages.map((message) => (
            <div key={message.id} className={`validation-message ${message.severity}`}>
              <AlertTriangle size={15} />
              <span>{message.message}</span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
