import { FileDown, FolderOpen, Plus, Save, ShieldCheck } from "lucide-react";
import { ChangeEvent, useRef } from "react";
import { projectTemplates, ProjectTemplateId } from "../../domain/templates";
import { parseProject, downloadProject, downloadMarkdownExport } from "../../io/projectSerializer";
import { useProjectStore } from "../../store/projectStore";

export function AppToolbar() {
  const inputRef = useRef<HTMLInputElement>(null);
  const project = useProjectStore((state) => state.project);
  const newProject = useProjectStore((state) => state.newProject);
  const loadTemplate = useProjectStore((state) => state.loadTemplate);
  const loadProject = useProjectStore((state) => state.loadProject);
  const validate = useProjectStore((state) => state.validate);
  const setProjectMeta = useProjectStore((state) => state.setProjectMeta);

  const handleLoad = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const content = await file.text();
      loadProject(parseProject(content));
    } catch (error) {
      alert(error instanceof Error ? error.message : "Projekt konnte nicht geladen werden.");
    } finally {
      event.target.value = "";
    }
  };

  return (
    <header className="app-toolbar">
      <div className="brand">
        <strong>LLM Research Flow Designer</strong>
        <span>Recherche-Workflows für LLM-Projekte</span>
      </div>
      <label className="project-title-input">
        <span>Titel</span>
        <input value={project.project.title} onChange={(event) => setProjectMeta({ title: event.target.value })} />
      </label>
      <div className="toolbar-actions">
        <select
          className="template-select"
          defaultValue=""
          title="Projektvorlage laden"
          onChange={(event) => {
            if (event.target.value) {
              loadTemplate(event.target.value as ProjectTemplateId);
              event.target.value = "";
            }
          }}
        >
          <option value="">Vorlage</option>
          {projectTemplates.map((template) => (
            <option key={template.id} value={template.id}>
              {template.title}
            </option>
          ))}
        </select>
        <button onClick={newProject} title="Neues Projekt">
          <Plus size={17} />
          Neu
        </button>
        <button onClick={() => inputRef.current?.click()} title="Projekt laden">
          <FolderOpen size={17} />
          Laden
        </button>
        <button onClick={() => downloadProject(project)} title="Projekt speichern">
          <Save size={17} />
          Speichern
        </button>
        <button onClick={() => downloadMarkdownExport(project)} title="Markdown exportieren">
          <FileDown size={17} />
          Markdown
        </button>
        <button onClick={validate} title="Projekt validieren">
          <ShieldCheck size={17} />
          Prüfen
        </button>
      </div>
      <input ref={inputRef} className="hidden-input" type="file" accept="application/json,.json" onChange={handleLoad} />
    </header>
  );
}
