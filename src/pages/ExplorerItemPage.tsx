import { useEffect, useState } from "react";
import { Briefcase, Camera, Heart, Info, Lock, Music, Pin, SquarePlus, Trash2 } from "lucide-react";

import ExExplorerItem from "../lib/components/ExplorerItem/ExExplorerItem";

import type { OnThisPage } from "../shared/documentation/OnThisPageDocumentation";
import PageContent from "../shared/documentation/PageContent";
import ExCanvas from "../shared/components/ExCanvas";
import ExCodeBlock from "../lib/components/CodeBlock/ExCodeBlock";

type ApiFile = {
  id: string;
  name: string;
  type: string;
  hexColor?: string;
  url?: string;
};

export default function ExExplorerItemPage() {
  const section: OnThisPage[] = [
    { name: "Introduction", link: "#intro" },
    { name: "Folders", link: "#folders" },
    { name: "Media Files", link: "#media-files" },
    { name: "Documents", link: "#documents" },
    { name: "Extended File Types", link: "#extended-file-types" },
    { name: "Folder Icon", link: "#folder-icon" },
    { name: "Sizes", link: "#sizes" },
    { name: "Custom Menu", link: "#custom-menu" },
    { name: "Selection", link: "#selection" },
    { name: "Drag to Move", link: "#drag-to-move" },
  ];

  const [selected, setSelected] = useState("selection-a");
  const [loose, setLoose] = useState(["Plan.pdf", "Notes.txt", "Budget.xlsx"]);
  const [folder, setFolder] = useState<ApiFile[]>([]);
  const [media, setMedia] = useState<ApiFile[]>([]);
  const [document, setDocument] = useState<ApiFile[]>([]);
  const [fileFolder, setFileFolder] = useState<ApiFile[]>([]);

  useEffect(() => {
    async function fetchFiles() {
      try {
        const [folderRes, mediaRes, documentRes, fileFolderRes] =
          await Promise.all([
            fetch("/folder.json"),
            fetch("/file-media.json"),
            fetch("/file-document.json"),
            fetch("/file-folder.json"),
          ]);

        const [folderData, mediaData, documentData, fileFolderData] =
          await Promise.all([
            folderRes.json(),
            mediaRes.json(),
            documentRes.json(),
            fileFolderRes.json(),
          ]);

        setFolder(folderData);
        setMedia(mediaData);
        setDocument(documentData);
        setFileFolder(fileFolderData);
      } catch (error) {
        console.error("Failed to load explorer examples.", error);
      }
    }

    fetchFiles();
  }, []);

  return (
    <PageContent section={section}>
      <div className="flex flex-col gap-15">
        <section id="intro" className="grid section-anchor gap-5">
          <div className="space-y-3">
            <h1 className="text-3xl font-semibold tracking-tight">
              Explorer Item
            </h1>
            <p className="leading-7 text-muted">
              Explorer Item provides a consistent visual representation for
              files and folders. It automatically determines the appropriate
              icon, thumbnail, badge, and styling based on MIME type or file
              extension, making it ideal for file managers, cloud storage
              interfaces, uploaders, and document browsers.
            </p>
            <p className="leading-7 text-muted">
              Images are rendered as thumbnails whenever possible, while
              documents, archives, media, source code, and folders receive
              context-aware icons for quick recognition.
            </p>
          </div>
          <div className="grid gap-2 text-sm">
            <p>• Automatic file type detection</p>
            <p>• Image thumbnail preview</p>
            <p>• Intelligent folder icons</p>
            <p>• Supports hundreds of common file extensions</p>
            <p>• Optional custom folder color</p>
            <p>• Ideal for upload managers and file explorers</p>
          </div>
        </section>

        <section id="folders" className="grid section-anchor gap-5">
          <div>
            <h2 className="text-2xl font-semibold">Folders</h2>
            <p className="mt-2 text-muted">
              Folder items automatically render with folder-specific icons and
              optional custom colors. They can represent local directories,
              project workspaces, shared folders, or cloud storage locations.
            </p>
          </div>
          <ExCanvas>
            <div className="grid grid-cols-3 gap-2 md:grid-cols-7">
              {folder.map((item) => (
                <ExExplorerItem
                  key={item.id}
                  id={item.id}
                  name={item.name}
                  type={item.type}
                  hexColor={item.hexColor}
                />
              ))}
            </div>
          </ExCanvas>
          <ExCodeBlock language="html">
            {`<ExExplorerItem
  key={1}
  id={1}
  name="Profile"
  type="folder"
  hexColor="#9CA3AF"
/>`}
          </ExCodeBlock>
        </section>

        <section id="media-files" className="grid section-anchor gap-5">
          <div>
            <h2 className="text-2xl font-semibold">Media Files</h2>
            <p className="mt-2 text-muted">
              Images automatically display thumbnail previews when a valid URL
              is provided. Videos, animations, and other media formats are
              rendered using optimized file icons for consistent visual
              presentation.
            </p>
          </div>
          <ExCanvas>
            <div className="flex flex-wrap gap-5">
              {media.map((item) => (
                <ExExplorerItem
                  key={item.id}
                  id={item.id}
                  name={item.name}
                  type={item.type}
                  url={item.url}
                  hexColor={item.hexColor}
                />
              ))}
            </div>
          </ExCanvas>
        </section>

        <section id="documents" className="grid section-anchor gap-5">
          <div>
            <h2 className="text-2xl font-semibold">Documents</h2>
            <p className="mt-2 text-muted">
              Explorer Item automatically detects office documents, PDFs,
              spreadsheets, presentations, text files, and audio formats,
              displaying recognizable icons that help users identify content at
              a glance.
            </p>
          </div>
          <ExCanvas>
            <div className="grid grid-cols-3 gap-2 md:grid-cols-7">
              {document.map((item) => (
                <ExExplorerItem
                  key={item.id}
                  id={item.id}
                  name={item.name}
                  type={item.type}
                  url={item.url}
                  hexColor={item.hexColor}
                />
              ))}
            </div>
          </ExCanvas>
          <ExCodeBlock language="html">
            {`<ExExplorerItem
  key={1}
  id={1}
  name="Company Profile.pdf"
  type="application/pdf"
  url="https://example.com/files/company-profile.pdf"
/>`}
          </ExCodeBlock>
        </section>

        <section id="extended-file-types" className="grid section-anchor gap-5">
          <div>
            <h2 className="text-2xl font-semibold">
              Extended File Type Support
            </h2>
            <p className="mt-2 text-muted">
              Beyond common file formats, Explorer Item recognizes development
              files, archives, databases, configuration files, templates,
              markdown, JSON, XML, SQL, compressed packages, fonts, and many
              other formats. Icons and labels are resolved automatically using
              MIME types and file extensions.
            </p>
          </div>
          <ExCanvas>
            <div className="grid grid-cols-3 gap-2 md:grid-cols-7">
              {fileFolder.map((item) => (
                <ExExplorerItem
                  key={item.id}
                  id={item.id}
                  name={item.name}
                  type={item.type}
                  url={item.url}
                  hexColor={item.hexColor}
                />
              ))}
            </div>
          </ExCanvas>
        </section>

        <section id="folder-icon" className="grid section-anchor gap-5">
          <div>
            <h2 className="text-2xl font-semibold">Folder Icon</h2>
            <p className="mt-2 text-muted">
              <code>folderIcon</code> puts a symbol in the middle of a folder.
              It scales with the item and turns dark or white to stay readable
              on the folder's color.
            </p>
          </div>
          <ExCanvas>
            <div className="flex flex-wrap items-end gap-4">
              <ExExplorerItem id="icon-work" name="Work" type="folder" folderIcon={<Briefcase />} size="xs" />
              <ExExplorerItem id="icon-photos" name="Photos" type="folder" hexColor="#06B6D4" folderIcon={<Camera />} size="sm" />
              <ExExplorerItem id="icon-default" name="Work" type="folder" folderIcon={<Briefcase />} />
              <ExExplorerItem id="icon-private" name="Private" type="folder" hexColor="#4F46E5" folderIcon={<Lock />} />
              <ExExplorerItem id="icon-music" name="Music" type="folder" hexColor="#1F2937" folderIcon={<Music />} />
              <ExExplorerItem id="icon-family" name="Family" type="folder" hexColor="#F9A8D4" folderIcon={<Heart color="#be123c" />} size="lg" />
            </div>
          </ExCanvas>
          <ExCodeBlock language="tsx">
            {`<ExExplorerItem id="1" name="Work" type="folder" folderIcon={<Briefcase />} />`}
          </ExCodeBlock>
        </section>

        <section id="sizes" className="grid section-anchor gap-5">
          <div>
            <h2 className="text-2xl font-semibold">Sizes</h2>
            <p className="mt-2 text-muted">
              Four sizes scale the icon, the preview and the width of the item
              together. The default is <code>md</code>.
            </p>
          </div>
          <ExCanvas>
            <div className="flex flex-wrap items-end gap-4">
              {(["xs", "sm", "md", "lg"] as const).map((size) => (
                <div key={size} className="flex items-end gap-2">
                  <ExExplorerItem id={`folder-${size}`} name={`Folder ${size}`} type="folder" size={size} />
                  <ExExplorerItem id={`file-${size}`} name="Report.pdf" type="application/pdf" size={size} />
                </div>
              ))}
            </div>
          </ExCanvas>
          <ExCodeBlock language="html">
            {`<ExExplorerItem id="1" name="Documents" type="folder" size="lg" />`}
          </ExCodeBlock>
        </section>

        <section id="custom-menu" className="grid section-anchor gap-5">
          <div>
            <h2 className="text-2xl font-semibold">Custom Menu</h2>
            <p className="mt-2 text-muted">
              Right-click the folder below. <code>menu</code> replaces the
              built-in entries, so each item shows only what it supports. An
              empty list turns the menu off.
            </p>
          </div>
          <ExCanvas>
            <ExExplorerItem
              id="custom-menu-folder"
              name="Projects"
              type="folder"
              menu={[
                { label: "Open in new tab", icon: <SquarePlus />, onSelect: () => {} },
                { label: "Pin to sidebar", icon: <Pin />, onSelect: () => {} },
                { label: "Details", icon: <Info />, onSelect: () => {} },
                { label: "Move to trash", icon: <Trash2 />, color: "danger", separator: true, onSelect: () => {} },
              ]}
            />
          </ExCanvas>
          <ExCodeBlock language="tsx">
            {`<ExExplorerItem
  id="1"
  name="Projects"
  type="folder"
  menu={[
    { label: "Details", icon: <Info />, onSelect: () => showDetails("1") },
    { label: "Move to trash", icon: <Trash2 />, color: "danger", separator: true, onSelect: () => trash("1") },
  ]}
/>`}
          </ExCodeBlock>
        </section>

        <section id="selection" className="grid section-anchor gap-5">
          <div>
            <h2 className="text-2xl font-semibold">Selection</h2>
            <p className="mt-2 text-muted">
              Click to select, double-click to open. <code>selected</code> marks
              the item, and the event in <code>onClick</code> tells whether Ctrl
              or Shift was held. <code>onContextMenu</code> runs before the menu
              opens, so a right click can select the item first.
            </p>
          </div>
          <ExCanvas>
            <div className="flex flex-wrap gap-2">
              {["a", "b", "c"].map((name) => (
                <ExExplorerItem
                  key={name}
                  id={`selection-${name}`}
                  name={`Folder ${name.toUpperCase()}`}
                  type="folder"
                  selected={selected === `selection-${name}`}
                  onClick={() => setSelected(`selection-${name}`)}
                  onContextMenu={setSelected}
                />
              ))}
            </div>
          </ExCanvas>
          <ExCodeBlock language="tsx">
            {`<ExExplorerItem
  id={file.id}
  name={file.name}
  type={file.type}
  selected={selected.has(file.id)}
  onClick={(_, event) => (event?.ctrlKey ? toggle(file.id) : selectOnly(file.id))}
  onDoubleClick={() => open(file)}
  onContextMenu={() => selectOnly(file.id)}
/>`}
          </ExCodeBlock>
        </section>

        <section id="drag-to-move" className="grid section-anchor gap-5">
          <div>
            <h2 className="text-2xl font-semibold">Drag to Move</h2>
            <p className="mt-2 text-muted">
              Drag a file onto the folder. <code>dragItems</code> are the ids
              that move along, so pass all selected ones to move them together;{" "}
              <code>onDropItems</code> makes a folder receive them.{" "}
              <code>ExTableRow</code> takes the same props,{" "}
              <code>ExBreadcrumbsItem</code> can receive items, and{" "}
              <code>useExDragMove</code> does it for any other element. Dragging
              needs a mouse, so also offer the move in a menu.
            </p>
          </div>
          <ExCanvas>
            <div className="flex flex-wrap items-center gap-2">
              <ExExplorerItem
                id="drop-folder"
                name={`Archive (${3 - loose.length})`}
                type="folder"
                menu={[]}
                onDropItems={(names) => setLoose((current) => current.filter((name) => !names.includes(name)))}
              />
              {loose.map((name) => (
                <ExExplorerItem key={name} id={name} name={name} type="" menu={[]} dragItems={[name]} dragLabel={name} />
              ))}
            </div>
          </ExCanvas>
          <ExCodeBlock language="tsx">
            {`const moving = selected.has(item.id) ? [...selected] : [item.id];

<ExExplorerItem
  id={item.id}
  name={item.name}
  type={item.type}
  dragItems={moving}
  dragLabel={moving.length > 1 ? \`\${moving.length} items\` : item.name}
  onDropItems={item.type === "folder" ? (ids) => move(ids, item.id) : undefined}
/>

// Any other element, such as a sidebar link
const { dragProps, over } = useExDragMove({ onDropItems: (ids) => move(ids, folder.id) });
<a {...dragProps} className={over ? "bg-primary-soft" : ""}>{folder.name}</a>`}
          </ExCodeBlock>
        </section>
      </div>
    </PageContent>
  );
}
