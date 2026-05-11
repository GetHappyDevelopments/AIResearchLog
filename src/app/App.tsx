import { ReactFlowProvider } from "reactflow";
import { FlowCanvas } from "../components/flow/FlowCanvas";
import { AppToolbar } from "../components/toolbar/AppToolbar";
import { ObjectPalette } from "../components/panels/ObjectPalette";
import { SearchFilterPanel } from "../components/panels/SearchFilterPanel";
import { PropertiesPanel } from "../components/panels/PropertiesPanel";
import { ValidationPanel } from "../components/panels/ValidationPanel";
import { useProjectStore } from "../store/projectStore";

export default function App() {
  const projectTitle = useProjectStore((state) => state.project.project.title);
  const isDirty = useProjectStore((state) => state.isDirty);

  return (
    <ReactFlowProvider>
      <div className="app-shell">
        <AppToolbar />
        <main className="workspace">
          <aside className="sidebar sidebar-left">
            <div className="project-block">
              <span className="eyebrow">Projekt</span>
              <strong>{projectTitle}</strong>
              <span className={isDirty ? "dirty-state" : "saved-state"}>{isDirty ? "Ungespeichert" : "Gespeichert"}</span>
            </div>
            <SearchFilterPanel />
            <ObjectPalette />
            <ValidationPanel />
          </aside>
          <section className="canvas-region" aria-label="Flow-Arbeitsfläche">
            <FlowCanvas />
          </section>
          <aside className="sidebar sidebar-right">
            <PropertiesPanel />
          </aside>
        </main>
      </div>
    </ReactFlowProvider>
  );
}
