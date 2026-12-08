/**
 * The Toddle Enhancement Extension's release notes, for teachers.
 *
 * The public home of the extension's release notes, for teachers. The
 * source is public on GitHub (Apache-2.0, from 0.22.0), where every release
 * also has its files; teachers install and update from the Chrome Web Store
 * or Firefox Add-ons, which these notes point to.
 *
 * Adding a release is one edit: put a new entry at the top of `releases`.
 * Each is written from the extension's CHANGELOG.md, in plain words, about
 * what changed for a teacher rather than how it was built. The page gives
 * each one the id `v<version>` (e.g. `#v0.9.0`), which the extension's
 * toolbar menu links to: keep `version` exactly as the extension's manifest
 * has it. `alsoIds` gives older or test versions an anchor of their own, so
 * a link from any version's menu lands somewhere sensible.
 *
 * There are no prices: the extension is free and open source (Apache-2.0).
 */

/** coming: not yet on the store; store: on the Chrome Web Store; early: before it. */
export type ReleaseStatus = "coming" | "store" | "early";

export interface ReleaseSection {
  heading: string;
  items: string[];
}

export interface Release {
  /** As in the extension's manifest, e.g. "0.9.0". The page's anchor is `v` + this. */
  version: string;
  /** A heading when one entry covers several versions, e.g. "0.7.1 and 0.7.0". */
  label?: string;
  status: ReleaseStatus;
  /** ISO date it reached the Chrome Web Store; absent while coming. */
  date?: string;
  /** One or two sentences: what this release is about. */
  summary: string;
  sections: ReleaseSection[];
  /** Further versions this entry stands for, each given its own anchor. */
  alsoIds?: string[];
}

/** The test builds between 0.8.2 and 0.9.0, said once on the page. */
export const testBuilds = {
  from: "0.8.3",
  to: "0.8.13",
  /** Every version in the range, so each has an anchor on the page. */
  versions: [
    "0.8.3",
    "0.8.4",
    "0.8.5",
    "0.8.6",
    "0.8.7",
    "0.8.8",
    "0.8.9",
    "0.8.10",
    "0.8.11",
    "0.8.12",
    "0.8.13",
  ],
  /** Where their changes land. */
  arriveIn: "0.9.0",
} as const;

/**
 * Every test build the extension's repository has tagged since 0.8.2, as
 * `v<version>`. Its toolbar menu links each one to `#v<version>` here, so each
 * must have an anchor on the page: through `testBuilds` or a release's
 * `alsoIds`. tests/seo.test.ts fails the build for any version in this list
 * without one, so when the extension tags a new test build, add it here and
 * to the release it leads to.
 */
export const taggedTestBuilds: readonly string[] = [
  ...testBuilds.versions,
  "0.9.1",
  "0.9.2",
  "0.9.3",
  "0.9.4",
  "0.9.5",
  "0.9.6",
  "0.9.7",
  "0.9.8",
  "0.9.9",
  "0.9.10",
  "0.10.1",
  "0.10.2",
  "0.10.3",
  "0.10.4",
  "0.10.5",
  "0.11.1",
  "0.11.2",
  "0.11.3",
  "0.11.4",
  "0.11.5",
  "0.11.6",
  "0.16.1",
  "0.16.2",
  "0.16.3",
  "0.16.4",
  "0.16.5",
  "0.16.6",
  "0.16.7",
  "0.17.0",
  "0.19.0",
  "0.20.0",
  "0.21.0",
];

/** Newest first. */
export const releases: Release[] = [
  {
    /* GitHub and Firefox: 5 December 2026. Chrome listing: 7 December. */
    version: "0.26.0",
    status: "store",
    date: "2026-12-07",
    summary:
      "The optional Stay in touch form now calls its CampusPass topic Nyuchi Pass updates.",
    sections: [
      {
        heading: "Changed",
        items: [
          "Only the newsletter topic label changed. Existing subscribers remain subscribed to the same topic.",
        ],
      },
      {
        heading: "Security",
        items: [
          "No new permission or request. The optional form still sends the same fields to the same address.",
        ],
      },
    ],
  },
  {
    /* On the Chrome Web Store 2 December 2026. 0.24.0 (the email sign-up)
       arrives with it. */
    version: "0.25.0",
    label: "0.25.0 and 0.24.0",
    status: "store",
    date: "2026-12-02",
    summary:
      "Icons on the sidebar's tabs, more room around every button, and a steadier gradebook: its column arrows, Expand all and export all work as they should. And a way to hear from us, only if you ask.",
    sections: [
      {
        heading: "Added",
        items: [
          "Icons on the sidebar's tabs: Student, Family, Timetable and Teachers, and a teacher's Teaches this student and Class lists, each with an icon above its word, so a tab is known at a glance.",
          "Stay in touch, on the welcome page and in Settings: choose the updates you want (the extension, Nyuchi Learning news, Nyuchi CampusPass) and sign up with your email. Nothing is sent unless you type your email, tick the consent box and press Sign up, and every email lets you unsubscribe.",
        ],
      },
      {
        heading: "Changed",
        items: [
          "One look for every icon button: round, with room around the icon, so each is easier to see and to hit.",
          "More room throughout: space between neighbouring buttons, every button and link easy to click, and cards with room inside them, in the sidebar, the gradebook, the menu and the extension's pages.",
        ],
      },
      {
        heading: "Fixed",
        items: [
          "“Not marked” in the timetable no longer runs under the class's teachers icon.",
          "The gradebook's column arrows answer every click, where some went unnoticed.",
          "Expand all, and an assessment's double arrow, open every column the assessment has, including the ones that appear once its results arrive.",
          "Export to Excel or CSV holds every assessment in view, whatever is expanded on screen: no need to press Expand all first.",
          "The sidebar's tabs for screen readers and the keyboard: the tab row says whose details they are, and the open tab's content is reached with Tab.",
        ],
      },
      {
        heading: "Security",
        items: [
          "Nothing from Toddle is sent anywhere. The only things that leave your browser are feedback you choose to send and, if you sign up, your email and the updates you chose.",
          "Export asks Toddle for the results of the assessments in view that are not loaded yet, with the same read-only question a column arrow asks; the file is made in your browser.",
        ],
      },
    ],
    alsoIds: ["0.24.0"],
  },
  {
    /* On the Chrome Web Store 2 December 2026. */
    version: "0.23.0",
    status: "store",
    date: "2026-12-02",
    summary:
      "The student's whole week in the Timetable tab, a switch for every part of the sidebar, and a settings page that needs no scrolling.",
    sections: [
      {
        heading: "Added",
        items: [
          "This week, in the Timetable tab: under today's blocks, the student's week, Monday to Sunday, each day with its blocks, times, classes and rooms, today marked. A class opens from its name.",
          "A switch for every part: the Family tab, Timetable, Class lists and Flags in the sidebar, and primary teacher names on the home page and on student profiles, each on its own. A school can set any of them for every teacher.",
          "A class's room and timetable: a class opened from a student shows the room it meets in and each time it meets this week.",
        ],
      },
      {
        heading: "Changed",
        items: [
          "Class lists show their students straight away, each class with the students on it, and the sidebar widens to fit them.",
          "A settings page with a sidebar of pages (General, Features, Toddle compatibility, About), each split into tabs, so nothing needs a long scroll.",
          "Quicker to open, and light on the network: the sidebar asks Toddle a moment early for what you are about to open, and never for more than that.",
          "Homeroom advisors are a section of their own, each at full width under the heading.",
        ],
      },
      {
        heading: "Security",
        items: [
          "One new read-only question to Toddle, for the student's week, asked only when the Timetable tab is opened, with what you are already allowed to see. Nothing from Toddle is sent anywhere.",
        ],
      },
    ],
  },
  {
    /* On the Chrome Web Store 2 December 2026. 0.19.0 to 0.21.0 changed
       only the build tools and never reached the store: they arrive with
       this release. */
    version: "0.22.0",
    status: "store",
    date: "2026-12-02",
    summary:
      "Free and open source, for every teacher and every school. The student sidebar opens in tabs, a teacher's class lists are a click away, and a whole group can be emailed at once. The extension now wears Nyuchi Learning's own look.",
    sections: [
      {
        heading: "Added",
        items: [
          "Tabs in the student sidebar: Student (details and flags), Family (contacts and family accounts), Timetable (today's blocks) and Teachers (every class with its teachers). The header and the class they are in now stay above the tabs, and the tab you choose stays chosen for the next student.",
          "Class lists. Open a teacher from the sidebar, choose Class lists, and see each of their classes and the students on it, with Email and Copy emails for the whole class. Nothing is asked of Toddle until you click.",
          "Email everyone at once, or copy all their addresses: a student's homeroom advisors, their contacts and their family accounts, as a class's teachers already could. Each address once.",
          "Firefox. The extension is on Firefox Add-ons too (Firefox 140 or newer), and every release reaches it the same day.",
        ],
      },
      {
        heading: "Changed",
        items: [
          "Free for everyone. Every feature is free for every teacher and every school: no licence, no key, no plan. If you bought a licence before, everything stays on, and you can ask for a refund at support@nyuchi.com.",
          "Open source. The extension's code is public under the Apache License 2.0, so anyone can check exactly what it does.",
          "A new look. The sidebar, the menu and the extension's pages use Nyuchi Learning's own design (Mzizi), with larger, easier-to-read text.",
          "Primary teacher names sit at the end of each class's row on the home page, in clearer, larger text.",
        ],
      },
      {
        heading: "Removed",
        items: [
          "The licence page, licence keys and claim links. The update forgets any licence your browser had kept.",
        ],
      },
      {
        heading: "Security",
        items: [
          "A smaller extension. Nothing on a website can message the extension any more, and it no longer contacts the licence server: the only thing that leaves your browser is feedback you choose to send.",
          "Class lists use two new read-only questions to Toddle, asked only when you click, with what you are already allowed to see. They ask for names and school emails only: no contacts, flags or grades.",
          "Reviewed before release. Every change had a security review; it found nothing that lets a page, a website or another extension reach student data.",
        ],
      },
    ],
    alsoIds: ["0.19.0", "0.20.0", "0.21.0"],
  },
  {
    /* 0.18.0 reached the Chrome Web Store on 2 December 2026, after a long
       review; 0.17.0's changes arrive with it. */
    version: "0.18.0",
    label: "0.18.0 and 0.17.0",
    status: "store",
    date: "2026-12-02",
    summary:
      "A student's flags in the gradebook open Toddle's own popup again, and the gradebook keeps your place.",
    sections: [
      {
        heading: "Fixed",
        items: [
          "With the student sidebar on, clicking a student's flag icons in the gradebook opens Toddle's own flag popup again; the rest of the student opens the sidebar.",
          "The gradebook keeps its place: showing a student's flags or opening the sidebar no longer throws the grid back to the top.",
        ],
      },
      {
        heading: "Security",
        items: [
          "No change to what the extension reads, stores or sends. Every release now has a security review, and its notes say what it found.",
        ],
      },
    ],
    alsoIds: [
      "0.17.0",
      "0.16.1",
      "0.16.2",
      "0.16.3",
      "0.16.4",
      "0.16.5",
      "0.16.6",
      "0.16.7",
    ],
  },
  {
    /* Approved by the Chrome Web Store on 2 November 2026 and published by
       the owner on 3 November. The test builds after 0.15.0 open these
       notes: their changes reached the store here. From this release every
       entry has a Security section (the owner, 2 November 2026). */
    version: "0.16.0",
    status: "store",
    date: "2026-11-03",
    summary:
      "Every main feature is now a module you can switch on or off, each with its own settings, and a school can choose modules for all its teachers. Expanded gradebook columns line up all the way to the right.",
    sections: [
      {
        heading: "Added",
        items: [
          "Each feature has its own card in the toolbar menu: Flag visibility, the student sidebar, My classes, teacher names, the gradebook tools and the Attendance dashboard details. A module's settings sit inside its card: Show student flags, the gradebook's Export, and the Attendance dashboard's Students and Excusals tabs. Switch a module off and its settings go with it; your choices are kept for when you switch it back on. Everything starts switched on.",
          "Flag visibility can be left to Toddle. Switch the Flag visibility module off and the extension leaves student flags entirely to Toddle.",
          "Schools can choose modules for every teacher. A school's IT can switch any module on or off for all its teachers, in the same Chrome policy as the school's licence. Those modules show locked in the menu, \"Set by your school\"; the rest stay your own choice.",
        ],
      },
      {
        heading: "Fixed",
        items: [
          "Expanded gradebook columns line up with their labels all the way to the right, on the widest gradebooks too.",
        ],
      },
      {
        heading: "Security",
        items: [
          "Reviewed before release; nothing found. Every change in 0.16.0 had a security review before it shipped. It found no way for Toddle's page, another website or another extension to change your switches, unlock a licensed feature, or reach student data.",
          "What a school's policy can and cannot do. It is read only from Chrome's managed policy, which only your school's IT can set. It can switch modules on or off; it cannot unlock anything that needs a licence, and it cannot switch the extension itself off for you.",
          "Nothing new leaves your browser. No new permissions, no new websites, no new network requests. The extension still reads Toddle only in your own browser and sends nothing about you or your students anywhere.",
        ],
      },
    ],
    alsoIds: [
      "0.15.1",
      "0.15.2",
      "0.15.3",
      "0.15.4",
      "0.15.5",
      "0.15.6",
      "0.15.7",
    ],
  },
  {
    /* Approved by the Chrome Web Store on 2 November 2026 and published by
       the owner. The test builds after 0.14.0 open these notes: their
       changes reached the store here. */
    version: "0.15.0",
    status: "store",
    date: "2026-11-02",
    summary:
      "Expanded gradebook columns line up with their labels again, and compatibility reports are easier to read. Nothing else changes for you.",
    sections: [
      {
        heading: "Fixed",
        items: [
          "After you expand a tool or an assessment, each label in the header sits over its own column, and the lines between columns are back. Before, the labels sat a little narrower than the columns below them and drifted further off the further right you went.",
          "Collapsing leaves Toddle's header exactly as it was.",
        ],
      },
      {
        heading: "Changed",
        items: [
          "A compatibility report you send now starts with one plain sentence saying what works and what Toddle changed, and it reaches us reliably. It still carries nothing about you or your students.",
        ],
      },
    ],
    alsoIds: ["0.14.1", "0.14.2"],
  },
  {
    /* Approved by the Chrome Web Store on 30 October 2026 and published by
       the owner. The test builds after 0.13.0 open these notes: their
       changes reached the store here. */
    version: "0.14.0",
    status: "store",
    date: "2026-10-30",
    summary:
      "The gradebook's expand buttons are back. Toddle changed how it builds the gradebook's column headers, and the buttons that open a single standard or a single assessment had gone. Nothing else changes for you.",
    sections: [
      {
        heading: "Fixed",
        items: [
          "The › button beside a tool (a rubric, a checklist, learning goals or standards) opens just that tool's columns, and the » button on an assessment opens all of its tools, as before.",
          "After Expand all, the column labels sit over the right columns again: the header widens with the columns below it.",
        ],
      },
    ],
    alsoIds: ["0.13.1", "0.13.2", "0.13.3", "0.13.4", "0.13.5"],
  },
  {
    /* Published on the Chrome Web Store on 29 October 2026: approved that
       morning and published by the owner, confirmed by the store's update
       service serving 0.13.0. */
    version: "0.13.0",
    status: "store",
    date: "2026-10-29",
    summary:
      "Licence claim links work. In 0.12.0, opening the link from a licence email and clicking Add it to Chrome could say the licence server could not be reached, and the licence was not added. Nothing else changes, and a licence already added keeps working.",
    sections: [
      {
        heading: "Fixed",
        items: [
          "Opening a licence link from your email and clicking Add it to Chrome now adds the licence. If a link did not work for you in 0.12.0 and it was sent less than 72 hours ago, open it again; otherwise ask us for a new one.",
        ],
      },
    ],
  },
  {
    /* The owner confirmed it was published on the Chrome Web Store on
       29 October 2026. The test builds after 0.10.0 open these notes: their
       changes reached the store here. */
    version: "0.12.0",
    status: "store",
    date: "2026-10-29",
    summary:
      "The gradebook exports to Excel, licence emails carry a link instead of a key, a school's licence is set for every teacher by its IT, and the extension tells you when a change to Toddle affects one of its features. If your school's teachers pasted the school's key, IT needs to set it up the new way, or the licensed features stop with this update.",
    sections: [
      {
        heading: "Export to Excel",
        items: [
          "The gradebook's export now saves an Excel workbook, gradebook-expanded.xlsx, that opens looking like the table on screen: a row per student, a column per criterion, each cell in its submission-status or grade-scale colour, the headings frozen with the students' names, and a filter on every column.",
          "Comments are written in full, wrapped, with the row tall enough to read them, where the table on screen cuts them short. A second sheet, Details, lists every result on its own row, for filtering or a pivot table.",
          "Export Excel is the main button; CSV beside it still saves the same gradebook-expanded.csv as before. Both need a licence, as the CSV did, and both are made in your browser. Nothing from Toddle can run as a formula in either.",
        ],
      },
      {
        heading: "Your licence, with nothing to copy",
        items: [
          "Licence emails now carry a link instead of a key. Open it in Chrome, click Add it to Chrome, and the extension is licensed. Chrome's sync takes it to your other computers.",
          "Opened the link somewhere else? Paste it into the new Add your licence card on the licence page. The link works once, for 72 hours.",
          "Keys from earlier emails can still be pasted, and individual keys work as before.",
        ],
      },
      {
        heading: "A school's licence, set by IT",
        items: [
          "Your school's IT can now set the school's licence for every teacher through Chrome policy (in Google Admin, or by Windows or macOS policy). Teachers on a managed browser are licensed without seeing or pasting the key, and the licence page says Provided by your school.",
          "A school licence key can no longer be typed or pasted in, and one pasted in an earlier version is removed. If your school's teachers pasted the key, IT needs to set the policy, or the licensed features stop on this update.",
        ],
      },
      {
        heading: "When Toddle changes",
        items: [
          "Toddle changes its pages without notice. Each feature now checks, in your own Toddle tab as you use it, that it still finds what it needs, and the licence page's Toddle compatibility card shows each one as working, working with something changed, or paused because Toddle changed. The toolbar menu shows the same in one line.",
          "A feature that Toddle's change breaks pauses cleanly instead of showing anything half-drawn.",
          "Copy report or Send report shares what changed in Toddle's page, masked, with no student data: no names, emails, marks, comments or ids. It goes through the same feedback form as Send feedback, only when you press Send report, or by itself if you switch on Automatically send compatibility reports, which is off unless you do.",
        ],
      },
      {
        heading: "Also changed",
        items: [
          "The extension's look and icons are now its own, so a Toddle redesign no longer changes them, and nothing looks different today.",
          "The student sidebar is a little wider, so a student's day, class and room fit with less wrapping.",
          "The gradebook's expand arrows cope with more of the ways Toddle labels its columns, and pause, saying so, when they cannot find them.",
          "Security findings from code scanning are fixed, and the 0.11.0 security fix is included.",
        ],
      },
      {
        heading: "Test builds",
        items: [
          "Versions 0.10.1 to 0.10.5 and 0.11.1 to 0.11.6 were test builds for schools piloting the extension. Their changes reach the Chrome Web Store in this release.",
        ],
      },
    ],
    alsoIds: [
      "0.10.1",
      "0.10.2",
      "0.10.3",
      "0.10.4",
      "0.10.5",
      "0.11.1",
      "0.11.2",
      "0.11.3",
      "0.11.4",
      "0.11.5",
      "0.11.6",
    ],
  },
  {
    /* No date: the CHANGELOG does not give the day 0.11.0 reached the store.
       Add it when it is confirmed. The test builds after 0.10.0 open these
       notes; their own changes are in neither 0.10.0 nor 0.11.0. */
    version: "0.11.0",
    status: "store",
    summary:
      "A security fix: a licence key that was cancelled or refunded can no longer be made to work again by editing it. Nothing else changes for teachers, and every key that works today keeps working.",
    sections: [
      {
        heading: "Fixed",
        items: [
          "A cancelled licence key could be made to work again by typing it slightly differently. A key must now be in exactly the form it was issued in; spaces before or after it are still ignored. A key stored in any other form stops working the next time Toddle loads.",
          "Only a licence is accepted as a licence. The signed list of cancelled keys can no longer pass for a key. Keys issued so far keep working.",
        ],
      },
      {
        heading: "Test builds",
        items: [
          "Versions 0.10.1 to 0.10.5 and 0.11.1 to 0.11.6 were test builds for schools piloting the extension. Their changes are not in this release; they reached the Chrome Web Store in 0.12.0.",
        ],
      },
    ],
  },
  {
    version: "0.10.0",
    status: "store",
    date: "2026-10-13",
    summary:
      "Student flags in the sidebar keep more of their formatting, a licence for a school whose web address uses letters outside English is recognised, and a fix that keeps one unusual flag from freezing Toddle.",
    sections: [
      {
        heading: "Student flags in the sidebar",
        items: [
          "More of a flag's formatting comes through: headings now read as headings, and quotes, code, tables and dividing lines are drawn as they were written, alongside the lists, bold and links the sidebar already showed.",
          "Links in a flag still open only if they are ordinary secure web addresses; any other link keeps its words but can't be followed.",
        ],
      },
      {
        heading: "Fixed",
        items: [
          "A flag holding one very long heading line could leave the Toddle tab frozen for many seconds when its student's sidebar opened. It now opens at once.",
          "A licence for a school whose web address uses letters outside English, such as schüle.de, matches the teacher's Toddle account.",
        ],
      },
      {
        heading: "Behind the scenes",
        items: [
          "Every change to the extension is now checked for known weaknesses in the code it uses, and scanned for security problems, before it can be released.",
        ],
      },
    ],
    alsoIds: [
      "0.9.1",
      "0.9.2",
      "0.9.3",
      "0.9.4",
      "0.9.5",
      "0.9.6",
      "0.9.7",
      "0.9.8",
      "0.9.9",
      "0.9.10",
    ],
  },
  {
    version: "0.9.0",
    status: "store",
    date: "2026-10-07",
    summary:
      "Everything since 0.8.2, in one release: student flags you control with one switch, a sidebar that tells you more about the people around a student, a licence that follows your Chrome account, and the extension rebuilt so that Toddle's own page can't reach into it.",
    sections: [
      {
        heading: "Student flags: shown, or concealed",
        items: [
          "The switch is now “Show student flags”. On, Toddle's flags look exactly as Toddle shows them: the extension leaves them alone.",
          "Off, for when your screen is shown to a class, a parent or a visitor, every flag across Toddle is concealed: a faint grey smudge with no colour, and no title, icon or count anyone can read from across the room.",
          "Nothing on the page brings a flag back: not hovering, not clicking. The one way to see them is “Show flags” in the student sidebar, which shows that one student's flags until you close the sidebar or move to another student. It is never saved.",
          "If you are updating from 0.8.2, where flags were hidden by default, or you had hidden them yourself, they stay concealed after the update, so nothing appears on a shared screen that you had covered. A new install starts with flags shown.",
        ],
      },
      {
        heading: "The student sidebar",
        items: [
          "Click a teacher's name anywhere in the sidebar to see who they are: their photo where Toddle has one, their title and role, their email and a button to message them in Toddle. Opened from a student, it also shows the classes they teach that student and today's lessons together.",
          "A class now always names its course, and its subjects and grades where Toddle gives them.",
          "Email the primary teachers of a student's classes at once: “Primary teachers of today's classes” and “Primary teachers of all classes” list each teacher once, all ticked, ready to email or copy.",
          "A class's teachers sit beside every class, to email together or copy their addresses.",
          "Today's timetable is its own part, with “No classes today” or a Retry button when it can't load, and the rest of the panel never waits for it. The student's email sits under their name: click to copy it.",
          "In School setup, Toddle's admin portal, the sidebar steps aside, so a click on a student does what Toddle does.",
          "Clearer buttons (“Message the family”, “Not marked”), Toddle's own icons, quick tooltips, and email links that copy the address when no email app opens.",
        ],
      },
      {
        heading: "My classes, the gradebook and the Attendance dashboard",
        items: [
          "My classes switches on and off at once, and stays right at schools with long course lists.",
          "The gradebook tools and the Attendance dashboard's details are rebuilt, and look and work as before. Grade scale colours from your school's Toddle now show in the expanded columns.",
          "The Attendance dashboard's Excusals tab gets the same details as the Students tab: each student's year group and, today, the class they are in right now with its primary teacher. A new “Time out” column, its header lined up over its values, says how long each excusal keeps a student out: “1 day”, the school days, or the real times from the day's timetable.",
          "A switch for every feature in the toolbar menu, grouped by where it works, with a master switch that turns everything off.",
        ],
      },
      {
        heading: "Easier to read",
        items: [
          "Text and icons are the right size again. Toddle sets its page's base font size to 10px, which shrank everything the extension drew on Toddle to 62.5% of its size: 7.5px text and 10px icons. They now match Toddle's own text.",
          "A flag's text keeps the shape it was written in: paragraphs, line breaks, headings, lists, bold, italic, code and links (https only), instead of running together as one long paragraph. It is built as page elements, never inserted as HTML.",
        ],
      },
      {
        heading: "Your licence, and buying one",
        items: [
          "Your licence follows your Chrome account. Enter a key once and Chrome's own sync carries it to every computer signed in to the same Chrome account. The newest key wins, and removing it on one computer removes it on all of them. The key is never sent to Nyuchi.",
          "Both plans are in the extension: the welcome page and the licence page show Individual and Organisation, each with its own checkout, and your key arrives by email. “See plans” in the toolbar menu opens them.",
          "If you have an individual licence, the extension offers the upgrade to your school's licence instead, with a code that takes money off the organisation licence. Your school's key then replaces yours on every computer.",
          "For IT teams who load the extension unpacked: each release's unpacked copy now carries the Chrome Web Store's extension ID, so a synced licence reaches it too. The first time you load it, it replaces an older unpacked copy's ID, so a licence entered there needs entering once more.",
        ],
      },
      {
        heading: "Built to keep Toddle's page out",
        items: [
          "The flags switch, the student sidebar, My classes and teacher names, the gradebook's toolbar and controls, and the Attendance dashboard's details now run in the extension's own part of the browser, inside closed shadow roots that no script on Toddle's page can read or click into. Whether each one runs is decided by your switches and licence, never by Toddle's page.",
          "Each rebuilt part was given its own security review on 6 October 2026, as were flag visibility and the sidebar's new staff and class views. Everything they found is fixed, each with a test. The Security page has the details.",
          "Everything it reads, including what is new in this release, comes from Toddle, as you, and stays in your browser; the data handling page lists each read. The extension sends nothing new anywhere. The one change is Chrome's: it now syncs your licence key through your own Chrome account, never to Nyuchi.",
        ],
      },
    ],
  },
  {
    version: "0.8.2",
    status: "store",
    date: "2026-10-01",
    summary:
      "The student sidebar from anywhere in Toddle, with where a student is right now and their day at a glance.",
    sections: [
      {
        heading: "What's new",
        items: [
          "Click any student, anywhere in Toddle (a photo, a name, the gradebook's student column, the class portfolio, the Attendance dashboard), and the sidebar opens at once.",
          "A “Now” card: the student's attendance code for the block happening now, and where they should be (block, class, room and teacher). Below it, their classes in two tabs: Today, in time order with each period's code, and All.",
          "Click a class for its block, room and course, and every teacher with their title and email. Message buttons open Toddle's own chat with a teacher, the student or the family.",
          "The homeroom advisor, the school's Student Group and Room number, and contacts with their relationship, phone and email.",
          "On the Attendance dashboard's Students tab, each student's year group and the class they are in right now, with the current block's column outlined.",
        ],
      },
      {
        heading: "Licences and security",
        items: [
          "A licence is for a person or a school, checked against the account signed in to Toddle. A cancelled key stops working after a daily check that sends nothing about you.",
          "Every finding of the security review of 1 October 2026 is fixed, each with a test.",
        ],
      },
    ],
  },
  {
    version: "0.8.1",
    status: "store",
    date: "2026-10-01",
    summary: "A welcome page, and feedback straight from the menu.",
    sections: [
      {
        heading: "What's new",
        items: [
          "A welcome page opens once, when you install: what the extension does, what is free and what needs a licence, your switches, and a place for a licence key.",
          "Send feedback from the toolbar menu. Only what you type, and the version number, is sent, and only when you press Send.",
          "The toolbar menu meets WCAG 2.2 AA: readable contrast, a visible focus ring, and switches that say in words when they need a licence.",
          "Fixes: expanded columns are no longer empty at schools that show student IDs, students without an email are included, and the sidebar shows a student's own grade.",
        ],
      },
    ],
  },
  {
    version: "0.8.0",
    status: "store",
    date: "2026-10-01",
    summary: "The Toddle home page, made about your own classes.",
    sections: [
      {
        heading: "What's new",
        items: [
          "My classes: a third option in the home page's course filter, for only the classes you teach.",
          "The primary teacher beside every class, on the home page and on a student's profile.",
          "The first student sidebar, and a toolbar menu with your licence and a switch for each feature.",
          "The gradebook opens one assessment tool at a time, and its type filter follows Toddle's own two levels.",
        ],
      },
    ],
  },
  {
    version: "0.7.1",
    label: "0.7.1 and 0.7.0",
    status: "store",
    date: "2026-09-30",
    summary:
      "The first version on the Chrome Web Store, and licences. The flag switch stayed free; the gradebook columns and CSV export were what a licence bought.",
    sections: [
      {
        heading: "What's new",
        items: [
          "Individual and organisation licences, checked on your own machine, so activating a key contacts nothing.",
        ],
      },
    ],
    alsoIds: ["0.7.0"],
  },
  {
    version: "0.6.0",
    label: "0.6.0 and earlier",
    status: "early",
    date: "2026-09-28",
    summary:
      "Where it started: the gradebook, expanded. These early builds came before the Chrome Web Store.",
    sections: [
      {
        heading: "What it did",
        items: [
          "Every assessment tool expands into one column per standard, criterion or item: rubrics of every kind, checklists, scores, comments, grade scales and learning goals.",
          "The flag switch, for a gradebook on a projector, leaving students' names alone. (An earlier “Present mode” that replaced names was dropped: a gradebook of anonymous rows is no use to a teacher.)",
          "CSV export, made in your browser. Write operations are blocked, so the extension can never change a gradebook.",
        ],
      },
    ],
    alsoIds: ["0.5.0", "0.4.3"],
  },
];

/** The newest release, for links such as "What's new in 0.9.0". */
export const latestRelease = releases[0];

/** "1 October 2026", as the legal pages write dates. */
export function releaseDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
