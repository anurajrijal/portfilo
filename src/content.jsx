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
 *   icon  – optional icon override (cloud | txt | pdf | net | cli | folder | dir | download | momo | video | film | image | game | bin); otherwise taken from the extension
 *   hide  – not shown on the desktop (opened from elsewhere)
 *   parent – id of the folder this file lives in (also set hide: true)
 *   url   – external site; clicking the icon opens it in a new tab instead of a window
 *   view  – static content component; apps (map, sim, weather…) are rendered in App.jsx
 *   width – optional window width
 */
export const FILES = [
  {
    id: "about",
    name: "about.txt",
    title: "About me",
    view: ({ lang }) =>
      lang === "ne" ? (
        <>
          <p>
            म अनुराज रिजाल, Cisco CCNA (200-301) को तयारी गर्दैछु। म ल्याबमा
            नेटवर्क बनाउँछु र समस्या समाधान गर्छु: VLAN, routing, ACL र wireless।
          </p>
          <p>अझ राम्रो बन्ने प्रयासमा छु।</p>
        </>
      ) : (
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
    id: "momo",
    name: "momo_karkhana.app",
    title: "Momo Karkhana",
    icon: "momo",
    url: "https://momokarkhana.vercel.app/",
  },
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
    id: "youtube",
    name: "youtube.app",
    title: "YouTube",
    icon: "video",
    url: "https://www.youtube.com/@thor.killer",
  },
  { id: "quiz", name: "subnet_quiz.app", title: "Subnetting quiz", icon: "net" },
  { id: "cards", name: "flashcards.app", title: "Flashcards and port quiz", icon: "txt" },
  { id: "videos", name: "videos", title: "Videos", icon: "folder", width: "min(640px,96vw)" },
  { id: "gallery", name: "gallery", title: "Gallery", icon: "folder", width: "min(640px,96vw)" },
  { id: "notepad", name: "notepad.app", title: "Notepad", icon: "txt" },
  { id: "snake", name: "snake.app", title: "Snake", icon: "game", width: "min(400px,96vw)" },
  { id: "bin", name: "recycle_bin", title: "Recycle bin", icon: "bin", width: "min(440px,94vw)" },
  {
    id: "study",
    name: "study",
    title: "Study",
    icon: "folder",
    width: "min(440px,94vw)",
    view: (props) => <FolderView parent="study" {...props} />,
  },
  {
    id: "games",
    name: "games",
    title: "Games",
    icon: "folder",
    width: "min(440px,94vw)",
    view: (props) => <FolderView parent="games" {...props} />,
  },
  {
    id: "extras",
    name: "extras",
    title: "Extras",
    icon: "folder",
    width: "min(440px,94vw)",
    view: (props) => <FolderView parent="extras" {...props} />,
  },
  {
    id: "help",
    name: "help.txt",
    title: "How to use this site",
    hide: true,
    view: ({ lang }) =>
      lang === "ne" ? (
        <>
          <p>कुनै आइकनमा क्लिक गरेर विन्डो खोल्नुहोस्। शीर्षक पट्टी तानेर विन्डो सार्न सकिन्छ।</p>
          <p>अगाडिको विन्डो बन्द गर्न Esc थिच्नुहोस्। तलको डकबाट छिटो खोल्न सकिन्छ।</p>
          <p>— ले विन्डो सानो बनाउँछ र डकमाथिको बटनले फिर्ता ल्याउँछ। वालपेपरको लागि डेस्कटपमा राइट-क्लिक गर्नुहोस्।</p>
          <p>ios_terminal.app मा help टाइप गरेर कमान्डबाट साइट चलाउन सकिन्छ।</p>
        </>
      ) : (
        <>
          <p>Click an icon to open it in a window. Drag a window by its title bar to move it.</p>
          <p>Press Esc to close the front window. The dock at the bottom opens the main apps.</p>
          <p>Use — to minimize a window and the buttons above the dock to bring it back. Right-click the desktop for wallpapers.</p>
          <p>In ios_terminal.app, type help to control the site with commands.</p>
        </>
      ),
  },
  {
    id: "contact",
    name: "contact.txt",
    title: "Contact",
    view: ({ lang }) => (
      <>
        <p>
          {lang === "ne" ? "इमेल" : "Email"}: <a href="mailto:anurajrijal78@gmail.com">anurajrijal78@gmail.com</a>
        </p>
        <p>
          <a href="https://www.linkedin.com/in/anurajrijal/">
            LinkedIn
          </a>{" "}
          &nbsp; <a href="https://github.com/anurajrijal">GitHub</a> &nbsp;{" "}
          <a href="https://www.youtube.com/@thor.killer">YouTube</a>
        </p>
      </>
    ),
  },
];

// What lives inside each desktop folder. Move an id between lists to reorganise;
// an app that is in no list shows on the desktop.
const FOLDERS = {
  netfolder: ["builder", "sim", "map", "subnet"],
  study: ["quiz", "cards", "skills", "cert", "ccna"],
  games: ["momo", "snake"],
  extras: ["notepad", "weather", "load", "bin"],
};
for (const f of FILES) {
  const parent = Object.keys(FOLDERS).find((k) => FOLDERS[k].includes(f.id));
  if (parent) Object.assign(f, { parent, hide: true });
  if (f.id === "youtube") f.hide = true; // the videos folder covers it; the terminal can still open it
}

export const FILE_BY_ID = Object.fromEntries(FILES.map((f) => [f.id, f]));
