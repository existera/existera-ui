import { useState } from "react";
import { Download, Info, Trash2 } from "lucide-react";
import ExCodeBlock from "../lib/components/CodeBlock/ExCodeBlock";
import ExContextMenu from "../lib/components/ContextMenu/ExContextMenu";
import type { ExContextMenuPosition } from "../lib/components/ContextMenu/props/ExContextMenuProps";
import ExCanvas from "../shared/components/ExCanvas";
import type { OnThisPage } from "../shared/documentation/OnThisPageDocumentation";
import PageContent from "../shared/documentation/PageContent";

const section: OnThisPage[] = [
  { name: "Introduction", link: "#intro" },
  { name: "Basic Usage", link: "#basic-usage" },
  { name: "Keyboard", link: "#keyboard" },
];

export default function ContextMenuPage() {
  const [position, setPosition] = useState<ExContextMenuPosition | null>(null);
  const [chosen, setChosen] = useState("");
  return (
    <PageContent section={section}>
      <div className="flex flex-col gap-15">
        <section id="intro" className="grid gap-2 section-anchor">
          <h2 className="text-3xl font-semibold">Context Menu</h2>
          <p>
            A menu that opens at a point of the window, usually where someone right-clicked. <code>ExExplorerItem</code> and{" "}
            <code>ExTreeView</code> have one built in; use <code>ExContextMenu</code> for anything else, such as table rows.
          </p>
        </section>

        <section id="basic-usage" className="grid gap-5 section-anchor">
          <div>
            <h3 className="text-2xl font-semibold">Basic Usage</h3>
            <p className="text-muted">
              Keep the position in state: set it on a right click and clear it in <code>onClose</code>. One menu can serve a whole list.
            </p>
          </div>
          <ExCanvas>
            <button
              type="button"
              className="w-full rounded-lg border border-dashed border-border p-8 text-sm text-muted"
              onContextMenu={(event) => {
                event.preventDefault();
                setPosition({ x: event.clientX, y: event.clientY });
              }}>
              {chosen ? `You chose ${chosen}` : "Right-click here"}
            </button>
            <ExContextMenu
              aria-label="File actions"
              position={position}
              onClose={() => setPosition(null)}
              items={[
                { label: "Download", icon: <Download />, onSelect: () => setChosen("Download") },
                { label: "Details", icon: <Info />, onSelect: () => setChosen("Details") },
                { label: "Delete", icon: <Trash2 />, color: "danger", separator: true, onSelect: () => setChosen("Delete") },
              ]}
            />
          </ExCanvas>
          <ExCodeBlock language="tsx">
            {`const [position, setPosition] = useState<ExContextMenuPosition | null>(null);

<button
  onContextMenu={(event) => {
    event.preventDefault();
    setPosition({ x: event.clientX, y: event.clientY });
  }}>
  Report.pdf
</button>
<ExContextMenu
  aria-label="File actions"
  position={position}
  onClose={() => setPosition(null)}
  items={[
    { label: "Download", icon: <Download />, onSelect: download },
    { label: "Delete", icon: <Trash2 />, color: "danger", separator: true, onSelect: remove },
  ]}
/>`}
          </ExCodeBlock>
        </section>

        <section id="keyboard" className="grid gap-2 section-anchor">
          <h3 className="text-2xl font-semibold">Keyboard</h3>
          <p className="text-muted">
            The first entry gets the focus. Arrow keys, Home, End and first letters move through the menu; Escape and Tab close it and return
            the focus. A click elsewhere, scrolling and resizing also close it.
          </p>
        </section>
      </div>
    </PageContent>
  );
}
