import { ROADMAP, SKILLS } from "./data";
import { Rows, Tag } from "./components/ui";
import { FileIcon } from "./components/Icons";
import { iconCls } from "./components/Desktop";

// Contents of a desktop folder: every file whose `parent` is the folder's id.
function FolderView({ parent, onOpen }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-x-2 gap-y-4">
      {FILES.filter((f) => f.parent === parent).map((f) => (
        <button key={f.id} type="button" data-hover className={iconCls} onClick={(e) => onOpen(f.id, e.currentTarget)}>
          <FileIcon type={f.icon || f.name.split(".").pop()} />
          {f.name}
        </button>
      ))}
    </div>
  );
}

/**
 * Every "file" on the desktop.
 *   id    – key used by the dock / windows
 *   name  – file name shown on the desktop and in the window title bar
 *   title – heading inside the window
 *   icon  – optional icon override (cloud | txt | pdf | net | cli | folder | dir | download); otherwise taken from the extension
 *   hide  – not shown on the desktop (opened from elsewhere)
 *   parent – id of the folder this file lives in (also set hide: true)
 *   view  – static content component; apps (map, sim, weather…) are rendered in App.jsx
 *   width – optional window width
 */
export const FILES = [
  {
    id: "about",
    name: "about.txt",
    title: "About me",
    view: () => (
      <>
        <p>
          I&apos;m Anuraj Rijal, studying for the Cisco CCNA (200-301). I build
          and troubleshoot networks in labs: VLANs, routing, ACLs, and wireless.
        </p>
        <p>Just trying to be better.</p>
      </>
    ),
  },
  {
    id: "projects",
    name: "projects.app",
    title: "Projects and labs",
    icon: "folder",
    width: "min(820px,96vw)",
  },
  {
    id: "ccna",
    name: "ccna_practice.app",
    title: "CCNA Practice app",
    icon: "download",
  },
  {
    id: "builder",
    name: "network_builder.app",
    title: "Network builder",
    icon: "net",
    width: "min(860px,96vw)",
  },
  {
    id: "netfolder",
    name: "network_tools",
    title: "Network tools",
    icon: "dir",
    width: "min(440px,94vw)",
    view: (props) => <FolderView parent="netfolder" {...props} />,
  },
  {
    id: "map",
    name: "network_map.app",
    title: "Lab topology",
    icon: "net",
    hide: true,
    parent: "netfolder",
  },
  {
    id: "cisco",
    name: "cisco_certs.info",
    title: "Cisco certifications",
    hide: true,
  },
  {
    id: "sim",
    name: "network_sim.app",
    title: "Network simulator",
    icon: "net",
    hide: true,
    parent: "netfolder",
    width: "min(700px,96vw)",
  },
  { id: "weather", name: "weather.app", title: "Weather", icon: "cloud" },
  {
    id: "load",
    name: "loadout.app",
    title: "Loadout",
    icon: "cli",
    width: "min(880px,96vw)",
  },
  { id: "term", name: "ios_terminal.app", title: "IOS terminal", icon: "cli" },
  {
    id: "subnet",
    name: "subnet_calc.app",
    title: "Subnet calculator",
    icon: "net",
  },
  {
    id: "skills",
    name: "skills.txt",
    title: "CCNA skills",
    view: () => SKILLS.map((s) => <Tag key={s}>{s}</Tag>),
  },
  {
    id: "cert",
    name: "roadmap.pdf",
    title: "Cert roadmap",
    icon: "pdf",
    view: () => <Rows rows={ROADMAP} />,
  },
  {
    id: "contact",
    name: "contact.txt",
    title: "Contact",
    view: () => (
      <>
        <p>
          Email: <a href="mailto:anurajrijal78@gmail.com">anurajrijal78@gmail.com</a>
        </p>
        <p>
          <a href="https://www.linkedin.com/in/anurajrijal/?isSelfProfile=true">
            LinkedIn
          </a>{" "}
          &nbsp; <a href="https://github.com/anurajrijal">GitHub</a>
        </p>
      </>
    ),
  },
];

export const FILE_BY_ID = Object.fromEntries(FILES.map((f) => [f.id, f]));
