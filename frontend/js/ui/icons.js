const paths = {
  play: "M9 6l10 6-10 6zM22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0",
  shield: "M12 2L3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6",
  tasks:
    "M9 5H5a2 2 0 0 0-2 2v12q0 2 2 2h14q2 0 2-2V7a2 2 0 0 0-2-2h-4M9 3h6v4H9zM8 13l3 3 5-5",
  broadcast: "M3 9h5l12-5v16L8 15H3zM8 9v6l2 6H6l-2-6",
  pause: "M8 5v14M16 5v14",
  layers: "M12 3 2 8l10 5 10-5zM2 12l10 5 10-5M2 16l10 5 10-5",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  box: "M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10",
  type: "M4 7V4h16v3M12 4v16M8 20h8",
  palette:
    "M21 11a9 9 0 1 0-10 10q4 0 2-4t4-3q4 0 4-3M6 12h.5M9 7h.5M14 6h.5M17 10h.5",
  spark: "M10 3q1 9 9 10-8 1-9 9-1-8-8-9 8-1 8-10M19 2v6M16 5h6",
  shapes:
    "M7 3 2 11h10zM14 14h7v7h-7zM10 18a4 4 0 1 1-8 0 4 4 0 1 1 8 0M21 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  pointer: "M4 3l6 17 2-7 7-3zM13 13l7 7",
  form: "M4 5h16v14H4zM8 9h8M8 13h4",
  toggle:
    "M8 6h8a6 6 0 1 1 0 12H8A6 6 0 1 1 8 6M18 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  table: "M3 4h18v16H3zM3 10h18M3 15h18M10 10v10",
  bell: "M4 17q2-2 2-8a6 6 0 0 1 12 0q0 6 2 8zM10 21h4",
  compass: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 8l-3 5-5 3 3-5z",
  panels: "M4 15H2V3h15v2M7 8h15v13H7z",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M2 12h1M21 12h1M12 2v1M12 21v1M5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1",
  moon: "M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11",
  monitor: "M3 4h18v13H3zM12 17v3M8 20h8",
  menu: "M3 6h18M3 12h18M3 18h18",
  list: "M3 6h1M8 6h13M3 12h1M8 12h13M3 18h1M8 18h13",
  plus: "M5 12h14M12 5v14",
  close: "M6 6l12 12M6 18 18 6",
  check: "M4 12l5 5L20 6",
  right: "M9 6l6 6-6 6",
  left: "M15 6l-6 6 6 6",
  down: "M6 9l6 6 6-6",
  up: "M6 15l6-6 6 6",
  arrow: "M5 12h14M13 6l6 6-6 6",
  expand: "M14 4h6v6M10 20H4v-6M14 10l6-6M4 20l6-6",
  more: "M5 12h.4M12 12h.4M19 12h.4",
  mail: "M2 5h20v14H2zM2 5l10 8L22 5",
  calendar: "M3 5h18v16H3zM7 3v4M17 3v4M3 10h18",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2",
  upload: "M4 16v4h16v-4M12 15V3M6 9l6-6 6 6",
  download: "M4 16v4h16v-4M12 3v12M6 9l6 6 6-6",
  edit: "M4 16 17 3l4 4L8 20H4zM14 6l4 4",
  trash: "M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7M14 10v7",
  file: "M5 3h10l5 5v13H5zM14 3v6h6M9 13h7M9 17h5",
  book: "M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 0-5-2-10 0zM12 6v14",
  cap: "M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7",
  user: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21q0-7 8-7t8 7",
  chart: "M4 3v17h17M9 15v-4M14 15V5M19 15V9",
  home: "M3 10l9-8 9 8v11h-7v-7h-4v7H3z",
  message: "M3 4h18v14H9l-6 4zM8 9h8M8 13h4",
  send: "M2 10 22 2l-8 20-3-9zM11 13 22 2",
  copy: "M8 8h13v13H8zM4 15H3V3h12v1",
  lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3",
  eye: "M2 12Q12-4 22 12 12 28 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  filter: "M3 4h18l-7 9v6l-4 2v-8z",
  sort: "M7 20V4L3 8M7 4l4 4M17 4v16l-4-4M17 20l4-4",
  logout: "M10 3H4v18h6M9 12h12l-5-5M21 12l-5 5",
  refresh: "M20 10a8 8 0 1 0-1 6M20 4v6h-6",
  alert: "M12 3 2 21h20zM12 10v4M12 17v.3",
  info: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5M12 8v.1",
  success: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6",
  folder: "M2 5h8l2 3h10v12H2z",
  pin: "M7 3h10l-1 8 3 4H5l3-4zM12 15v7",
  save: "M3 3h14l4 4v14H3zM8 3v6h8V3M8 21v-7h8v7",
  star: "M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z",
  heart: "M12 21 4 13Q-2 3 8 4l4 3 4-3q10-1 4 9z",
  qr: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h4v4h-3M14 20v1",
  settings: "M3 6h6M13 6h8M3 18h9M16 18h5M9 3h4v6H9zM12 15h4v6h-4z",
  sidebar: "M3 4h18v16H3zM9 4v16",
  keyboard: "M2 5h20v14H2zM6 9h1M10 9h1M14 9h1M18 9h.1M7 14h10",
  command:
    "M9 9H6a3 3 0 1 1 3-3v12a3 3 0 1 1-3-3h12a3 3 0 1 1-3 3V6a3 3 0 1 1 3 3z",
};
import { html } from "../core/dom.js";
export const icons = Object.keys(paths);
/** Draw a decorative icon. The parent supplies its accessible name. */
export function icon(name, size = 20) {
  return html`<svg
    aria-hidden="true"
    width="${size}"
    height="${size}"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path d="${paths[name]}" />
  </svg>`;
}
