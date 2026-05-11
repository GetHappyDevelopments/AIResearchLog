# Softwarespezifikation: LLM Research Flow Designer

## 1. Ziel

Die Software soll es ermöglichen, den Recherche- und Inhaltsworkflow zur Erarbeitung eines Themas durch eine LLM visuell zu modellieren. Nutzer können Prompts, Ergebnisse, Dokumente, Bilder, Start- und Endzeitpunkte sowie Kommentare als eigene Objekte anlegen und diese über gerichtete Verbindungen zu einem Flow verknüpfen.

Das System ist kein Chat-Client, sondern ein Planungs-, Dokumentations- und Nachvollziehbarkeitswerkzeug für LLM-gestützte Rechercheprozesse.

## 2. Zielgruppe

- Forschende, Analysten, Autoren und Redakteure
- Nutzer, die komplexe LLM-Rechercheprozesse planen oder dokumentieren
- Teams, die Promptketten, Quellen, Zwischenergebnisse und finale Dokumente nachvollziehbar speichern möchten

## 3. Kernbegriffe

- **Projekt**: Eine gespeicherte Sammlung aller Objekte, Verbindungen, Metadaten und Kommentare.
- **Objekt / Node**: Ein Element im Workflow, zum Beispiel Prompt, Ausgabe, Dokument, Bild, Start oder Ende.
- **Verbindung / Edge**: Eine gerichtete Beziehung zwischen zwei Objekten.
- **Hauptstrang**: Mindestens ein gültiger Pfad vom Startobjekt zum Endeobjekt.
- **Interner Kommentar**: Freitextnotiz zu einem Objekt, nicht zwingend Teil der sichtbaren Ausgabe.
- **Dokumentverknüpfung**: Referenz auf eine lokale Datei oder eingebettete Projektressource.

## 4. Funktionsumfang

### 4.1 Projektverwaltung

Das Programm muss folgende Projektfunktionen bereitstellen:

- Neues Projekt anlegen
- Projekt speichern
- Projekt unter neuem Namen speichern
- Projekt laden
- Ungespeicherte Änderungen erkennen
- Projektvalidierung ausführen
- Projekt als JSON-Datei speichern
- Optional später: Export als PNG, SVG, PDF oder Markdown-Dokumentation

Ein Projekt enthält:

- Projekt-ID
- Projekttitel
- Beschreibung
- Erstellungsdatum
- Änderungsdatum
- Liste aller Objekte
- Liste aller Verbindungen
- Layoutinformationen der Objekte
- Projektweite Einstellungen

### 4.2 Objektarten

Alle Objektarten können Ursprung und Ziel einer Verbindung sein.

#### 4.2.1 Startobjekt

Das Startobjekt markiert den definierten Beginn des Workflows.

Pflichtfelder:

- ID
- Typ: `start`
- Titel
- Startzeitpunkt

Optionale Felder:

- Beschreibung
- Interner Kommentar

Regeln:

- Ein Projekt muss mindestens ein Startobjekt besitzen.
- Für den Hauptstrang muss mindestens ein Startobjekt mit mindestens einem Endeobjekt verbunden sein.

#### 4.2.2 Endeobjekt

Das Endeobjekt markiert das definierte Ende eines vollständigen Hauptstrangs.

Pflichtfelder:

- ID
- Typ: `end`
- Titel
- Endzeitpunkt

Optionale Felder:

- Beschreibung
- Interner Kommentar

Regeln:

- Ein Projekt muss mindestens ein Endeobjekt besitzen.
- Mindestens ein Endeobjekt muss von einem Startobjekt aus erreichbar sein.

#### 4.2.3 Promptobjekt

Ein Promptobjekt beschreibt eine Eingabe oder Anweisung an eine LLM.

Pflichtfelder:

- ID
- Typ: `prompt`
- Titel
- Prompttext

Optionale Felder:

- Systemkontext
- Modellhinweis
- Ziel des Prompts
- Erwartetes Ausgabeformat
- Tags
- Interner Kommentar

Regeln:

- Ein Prompt kann mehrere Eingänge und mehrere Ausgänge besitzen.
- Ein Prompt kann ohne Folgeobjekt enden, sofern der Hauptstrang an anderer Stelle zum Ende geführt wird.

#### 4.2.4 Ergebnisobjekt

Ein Ergebnisobjekt beschreibt eine Ausgabe, die aus einem Prompt, Dokument, Bild oder anderen Objekt hervorgeht.

Pflichtfelder:

- ID
- Typ: `result`
- Titel
- Ergebnisart: `text`, `document`, `image`, `mixed`, `other`

Optionale Felder:

- Ausgabetext
- Zusammenfassung
- Qualitätsbewertung
- Quelle / Ursprung
- Interner Kommentar

Regeln:

- Wenn die Ergebnisart `document` ist, muss mindestens eine Dokumentverknüpfung vorhanden sein.
- Wenn die Ergebnisart `image` ist, kann alternativ ein Bildobjekt verknüpft werden.

#### 4.2.5 Dokumentobjekt

Ein Dokumentobjekt beschreibt eine Datei oder einen textuellen Artefaktbestandteil.

Pflichtfelder:

- ID
- Typ: `document`
- Titel
- Dokumentreferenz

Dokumentreferenz:

- Lokaler Dateipfad
- Relativer Projektpfad
- URI
- Eingebettete Ressource im Projektordner

Optionale Felder:

- Dateityp
- Beschreibung
- Version
- Autor
- Interner Kommentar

Regeln:

- Die Software muss anzeigen, ob die referenzierte Datei erreichbar ist.
- Fehlende Dateien dürfen das Laden des Projekts nicht verhindern, müssen aber sichtbar markiert werden.

#### 4.2.6 Bildobjekt

Ein Bildobjekt beschreibt ein Bild als eigenes Workflowelement.

Pflichtfelder:

- ID
- Typ: `image`
- Titel
- Bildreferenz

Optionale Felder:

- Beschreibung
- Alt-Text
- Quelle
- Auflösung
- Interner Kommentar

Regeln:

- Bildobjekte können mit Prompts, Ergebnissen, Dokumenten, Start- oder Endeobjekten verbunden werden.
- Fehlende Bilddateien werden sichtbar markiert.

#### 4.2.7 Kommentarobjekt optional

Interne Kommentare sind primär Felder an jedem Objekt. Optional kann später ein eigener Objekttyp `note` ergänzt werden, wenn Kommentare selbst im Flow sichtbar verknüpft werden sollen.

## 5. Verbindungen

Verbindungen sind gerichtete Kanten zwischen Objekten.

Pflichtfelder:

- ID
- Quellobjekt-ID
- Zielobjekt-ID

Optionale Felder:

- Titel
- Beschreibung
- Verbindungstyp: `input`, `output`, `reference`, `derivation`, `context`, `other`
- Interner Kommentar

Regeln:

- N:M-Verbindungen sind erlaubt.
- Ein Objekt kann beliebig viele eingehende und ausgehende Verbindungen haben.
- Selbstverbindungen sind standardmäßig nicht erlaubt.
- Zyklen sind erlaubt, wenn sie nicht den einzigen Hauptstrang blockieren.
- Der Flow muss nach einem Objekt nicht fortgeführt werden.
- Mindestens ein gültiger Pfad muss von einem Startobjekt zu einem Endeobjekt führen.

## 6. Validierungsregeln

Die Validierung prüft:

- Mindestens ein Startobjekt vorhanden
- Mindestens ein Endeobjekt vorhanden
- Mindestens ein Pfad von Start zu Ende vorhanden
- Alle Verbindungen verweisen auf existierende Objekte
- Dokument-Ergebnisse besitzen eine Dokumentverknüpfung
- Dokumentobjekte besitzen eine Dokumentreferenz
- Bildobjekte besitzen eine Bildreferenz
- IDs sind eindeutig
- Pflichtfelder sind gefüllt

Warnungen:

- Objekt ohne Verbindung
- Objekt ohne ausgehende Verbindung
- Nicht erreichbares Dokument
- Nicht erreichbares Bild
- Mehrere Start- oder Endeobjekte
- Zyklen im Graph

Fehler verhindern nicht zwingend das Speichern, sollen aber deutlich angezeigt werden.

## 7. Benutzeroberfläche

### 7.1 Hauptlayout

Die Anwendung besteht aus:

- Linke Seitenleiste: Objektpalette und Projektstruktur
- Zentrale Arbeitsfläche: visueller Flow-Editor
- Rechte Seitenleiste: Eigenschaften des ausgewählten Objekts oder der Verbindung
- Obere Toolbar: Dateiaktionen, Validierung, Zoom, Undo/Redo
- Untere Statusleiste: Projektstatus, Validierungshinweise, Speicherstatus

### 7.2 Objektpalette

Nutzer können folgende Objekte per Button oder Drag-and-Drop anlegen:

- Start
- Ende
- Prompt
- Ergebnis
- Dokument
- Bild

### 7.3 Flow-Editor

Der Flow-Editor muss unterstützen:

- Objekte verschieben
- Objekte verbinden
- Verbindungen löschen
- Mehrfachauswahl
- Zoom und Pan
- Objektduplikation
- Kontextmenü
- Visuelle Unterscheidung der Objekttypen
- Hervorhebung des Hauptstrangs
- Anzeige von Validierungsfehlern direkt am Objekt

Empfohlene Bibliothek:

- React Flow für Web/Desktop-App

### 7.4 Eigenschaftenpanel

Beim Auswählen eines Objekts werden die typabhängigen Felder angezeigt.

Gemeinsame Felder:

- Titel
- Beschreibung
- Interner Kommentar
- Tags

Typabhängige Felder:

- Prompttext bei Promptobjekten
- Ergebnisart und Inhalt bei Ergebnisobjekten
- Datei-/Dokumentreferenz bei Dokumentobjekten
- Bildreferenz und Alt-Text bei Bildobjekten
- Startzeitpunkt bei Startobjekten
- Endzeitpunkt bei Endeobjekten

### 7.5 Dokument- und Bildverknüpfung

Die Anwendung muss erlauben:

- Datei auswählen
- Datei relativ zum Projekt speichern oder referenzieren
- Datei öffnen
- Dateistatus prüfen
- Verknüpfung entfernen

Für eine erste Version genügt eine lokale Dateireferenz.

## 8. Speicherformat

Projekte werden als JSON gespeichert.

Beispiel:

```json
{
  "schemaVersion": "1.0.0",
  "project": {
    "id": "project_001",
    "title": "Recherche Workflow",
    "description": "LLM-gestützter Inhaltsworkflow",
    "createdAt": "2026-05-06T10:00:00.000Z",
    "updatedAt": "2026-05-06T10:30:00.000Z"
  },
  "nodes": [
    {
      "id": "node_start_1",
      "type": "start",
      "title": "Recherchebeginn",
      "description": "",
      "comment": "",
      "position": { "x": 100, "y": 100 },
      "data": {
        "startTime": "2026-05-06T10:00:00.000Z"
      }
    },
    {
      "id": "node_prompt_1",
      "type": "prompt",
      "title": "Thema strukturieren",
      "description": "",
      "comment": "Interner Hinweis",
      "position": { "x": 360, "y": 100 },
      "data": {
        "promptText": "Erstelle eine Gliederung zum Thema...",
        "systemContext": "",
        "expectedOutput": "Markdown-Gliederung"
      }
    },
    {
      "id": "node_result_1",
      "type": "result",
      "title": "Gliederung",
      "description": "",
      "comment": "",
      "position": { "x": 620, "y": 100 },
      "data": {
        "resultType": "document",
        "summary": "Erste Gliederung",
        "documentRefs": ["docs/gliederung.md"]
      }
    },
    {
      "id": "node_end_1",
      "type": "end",
      "title": "Workflow abgeschlossen",
      "description": "",
      "comment": "",
      "position": { "x": 900, "y": 100 },
      "data": {
        "endTime": "2026-05-06T10:30:00.000Z"
      }
    }
  ],
  "edges": [
    {
      "id": "edge_1",
      "source": "node_start_1",
      "target": "node_prompt_1",
      "type": "derivation",
      "label": ""
    },
    {
      "id": "edge_2",
      "source": "node_prompt_1",
      "target": "node_result_1",
      "type": "output",
      "label": ""
    },
    {
      "id": "edge_3",
      "source": "node_result_1",
      "target": "node_end_1",
      "type": "derivation",
      "label": ""
    }
  ],
  "settings": {
    "mainPathHighlight": true,
    "snapToGrid": true
  }
}
```

## 9. Technische Realisierung

### 9.1 Empfohlener Stack

Für eine lokale Desktop-orientierte erste Version:

- TypeScript
- React
- Vite
- React Flow
- Zustand oder Redux Toolkit für State Management
- Zod für Schema-Validierung
- Electron oder Tauri für Dateisystemzugriff

Für eine reine Web-Prototyp-Version:

- TypeScript
- React
- Vite
- React Flow
- Zustand
- Zod
- Browser File System Access API

Empfehlung für Codex-Umsetzung:

Erst als Web-App mit Vite und React Flow implementieren. Danach bei Bedarf in Tauri oder Electron einbetten.

### 9.2 Architektur

Vorgeschlagene Modulstruktur:

```text
src/
  app/
    App.tsx
    layout/
  domain/
    projectTypes.ts
    validation.ts
    graph.ts
  store/
    projectStore.ts
  components/
    flow/
      FlowCanvas.tsx
      nodes/
        StartNode.tsx
        EndNode.tsx
        PromptNode.tsx
        ResultNode.tsx
        DocumentNode.tsx
        ImageNode.tsx
    panels/
      ObjectPalette.tsx
      PropertiesPanel.tsx
      ValidationPanel.tsx
    toolbar/
      AppToolbar.tsx
  io/
    projectSerializer.ts
    fileReferences.ts
  styles/
    app.css
```

### 9.3 Domainmodell

```ts
type NodeType = "start" | "end" | "prompt" | "result" | "document" | "image";

type ResultType = "text" | "document" | "image" | "mixed" | "other";

interface FlowNodeBase {
  id: string;
  type: NodeType;
  title: string;
  description?: string;
  comment?: string;
  tags?: string[];
  position: { x: number; y: number };
}

interface FlowEdge {
  id: string;
  source: string;
  target: string;
  type?: "input" | "output" | "reference" | "derivation" | "context" | "other";
  label?: string;
  comment?: string;
}

interface ProjectFile {
  schemaVersion: string;
  project: {
    id: string;
    title: string;
    description?: string;
    createdAt: string;
    updatedAt: string;
  };
  nodes: FlowNode[];
  edges: FlowEdge[];
  settings: ProjectSettings;
}
```

## 10. Hauptfunktionen für Version 1

Version 1 muss enthalten:

- Projekt neu, laden, speichern
- Visueller Flow-Editor
- Alle sechs Objektarten
- N:M-Verbindungen
- Eigenschaftenpanel
- Interne Kommentare pro Objekt
- Dokumentverknüpfung bei Dokumentobjekten und Dokument-Ergebnissen
- Bildverknüpfung bei Bildobjekten
- Start- und Endzeitpunkte
- Validierung des Hauptstrangs
- JSON-Speicherformat

Version 1 muss nicht enthalten:

- Direkte Ausführung von LLM-Prompts
- Mehrbenutzerbetrieb
- Cloud-Synchronisation
- Rollen- und Rechteverwaltung
- Automatische Dokumentanalyse
- Versionshistorie einzelner Objekte

## 11. Akzeptanzkriterien

Ein Projekt gilt als korrekt umgesetzt, wenn:

- Nutzer ein neues Projekt erstellen können.
- Nutzer Start-, Ende-, Prompt-, Ergebnis-, Dokument- und Bildobjekte anlegen können.
- Jedes Objekt einen internen Kommentar speichern kann.
- Promptobjekte Prompttexte speichern können.
- Ergebnisobjekte als Ausgabe oder Dokument definiert werden können.
- Dokument-Ergebnisse eine Dokumentverknüpfung erzwingen oder als Fehler markieren.
- Dokumentobjekte mit einer Datei verknüpft werden können.
- Bildobjekte mit einer Bilddatei verknüpft werden können.
- Jedes Objekt als Ursprung und Ziel einer Verbindung nutzbar ist.
- N:M-Verbindungen möglich sind.
- Ein Objekt ohne ausgehende Verbindung erlaubt ist.
- Die Validierung erkennt, ob mindestens ein Pfad von Start zu Ende existiert.
- Das Projekt gespeichert und wieder geladen werden kann.
- Nach dem Laden bleiben Objekte, Verbindungen, Kommentare und Positionen erhalten.

## 12. Validierungsalgorithmus

Für die Hauptstrangprüfung:

1. Sammle alle Startobjekte.
2. Sammle alle Endeobjekte.
3. Erzeuge aus den Verbindungen eine Adjazenzliste.
4. Führe für jedes Startobjekt eine Breitensuche oder Tiefensuche aus.
5. Sobald ein Endeobjekt erreicht wird, ist der Hauptstrang gültig.
6. Wenn kein Endeobjekt erreicht wird, ist das Projekt invalid.

Die Prüfung ignoriert Sackgassen, solange mindestens ein gültiger Start-Ende-Pfad existiert.

## 13. Bedienlogik

Typischer Ablauf:

1. Nutzer erstellt ein Projekt.
2. Nutzer setzt ein Startobjekt mit Startzeitpunkt.
3. Nutzer legt Prompts an.
4. Nutzer verbindet Prompts mit Ergebnissen, Dokumenten oder Bildern.
5. Nutzer verknüpft Dokumente oder Bilder mit lokalen Dateien.
6. Nutzer ergänzt interne Kommentare.
7. Nutzer setzt ein Endeobjekt mit Endzeitpunkt.
8. Nutzer verbindet mindestens einen Hauptstrang bis zum Ende.
9. Nutzer validiert das Projekt.
10. Nutzer speichert das Projekt.

## 14. Nichtfunktionale Anforderungen

- Die Anwendung muss ohne Server lokal nutzbar sein.
- Projekte müssen menschenlesbar als JSON gespeichert werden.
- Die Benutzeroberfläche muss auch bei 100 Objekten noch bedienbar bleiben.
- Fehler und Warnungen müssen verständlich angezeigt werden.
- Speicherung darf keine Verbindungen oder Kommentare verlieren.
- Das Datenmodell muss erweiterbar sein.
- Die Anwendung soll auf Deutsch beschriftet sein.

## 15. Umsetzung mit Codex 5.5

Codex 5.5 soll iterativ vorgehen:

1. Projektstruktur mit Vite, React und TypeScript erstellen.
2. Domainmodell und Zod-Schema implementieren.
3. Beispielprojekt als Fixture anlegen.
4. Store für Nodes, Edges und Projektmetadaten implementieren.
5. React-Flow-Canvas mit Custom Nodes erstellen.
6. Objektpalette und Eigenschaftenpanel bauen.
7. Verbindungslogik und N:M-Beziehungen aktivieren.
8. Validierungsmodul mit Hauptstrangprüfung implementieren.
9. Speichern/Laden über JSON ergänzen.
10. Dokument- und Bildreferenzen einbauen.
11. UI-Zustände für Fehler, Warnungen und Speicherstatus ergänzen.
12. Tests für Validierung und Serialisierung schreiben.

## 16. Codex-Auftrag für die Implementierung

Der folgende Auftrag kann direkt als Implementierungsanweisung verwendet werden:

```text
Erstelle eine lokale TypeScript/React-Anwendung namens "LLM Research Flow Designer".

Nutze Vite, React Flow, Zustand und Zod. Implementiere einen visuellen Workflow-Editor für LLM-Rechercheprozesse. Es gibt die Objekttypen Start, Ende, Prompt, Ergebnis, Dokument und Bild. Alle Objekte können Quelle oder Ziel gerichteter Verbindungen sein. N:M-Verbindungen sind erlaubt. Ein Objekt darf ohne ausgehende Verbindung bleiben, solange mindestens ein Hauptstrang von einem Startobjekt zu einem Endeobjekt existiert.

Jedes Objekt besitzt Titel, Beschreibung, internen Kommentar, Position und typabhängige Daten. Promptobjekte speichern Prompttexte. Ergebnisobjekte können Text, Dokument, Bild, Gemischt oder Sonstiges sein. Wenn ein Ergebnis als Dokument markiert ist, muss es mindestens eine Dokumentreferenz besitzen. Dokumentobjekte und Bildobjekte müssen Dateireferenzen speichern können. Start- und Endeobjekte speichern jeweils einen definierten Zeitpunkt.

Implementiere Projekt speichern und laden als JSON. Bewahre Nodes, Edges, Kommentare, typabhängige Daten und Layoutpositionen. Implementiere eine Validierung, die Pflichtfelder, ungültige Verbindungen und mindestens einen erreichbaren Start-Ende-Pfad prüft. Zeige Fehler und Warnungen in der Oberfläche an.

Baue eine deutschsprachige Oberfläche mit linker Objektpalette, zentralem Flow-Canvas, rechtem Eigenschaftenpanel, oberer Toolbar und Statusleiste. Schreibe fokussierte Tests für Validierung, Serialisierung und Hauptstrangprüfung.
```

## 17. Erweiterungen für spätere Versionen

Mögliche Erweiterungen:

- Direkte Ausführung einzelner Prompts über eine LLM-API
- Vergleich mehrerer Ergebnisversionen
- Automatische Dokumentzusammenfassung
- Export als Markdown-Rechercheprotokoll
- Export als Diagramm
- Projektvorlagen
- Objektversionierung
- Suche und Filter
- Hauptstrang manuell markieren
- Mehrere benannte Flows innerhalb eines Projekts
- Quellen- und Literaturverwaltung
- Kollaboratives Arbeiten

