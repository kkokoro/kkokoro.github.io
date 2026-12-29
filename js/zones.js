export const ZONES = [
  {
    id: "street",
    name: "01 / Main Street",
    camPos: [0, 5.5, 16],
    target: [0, 1.2, 0],
    tag: "Tokyo · Identity",
    title: "The Daily Spill",
    body: "A connected universe for notes, fits, audio, and life in Japan. Click any glowing prop in a room to open real posts.",
    objects: [
      { kind: "lampPost", pos: [0, 0, 0], label: "Signal Lamp" }
    ]
  },
  {
    id: "studio",
    name: "02 / Creative Studio",
    camPos: [16, 4.8, 11],
    target: [16, 1.2, -2],
    tag: "Projects · AI · Web",
    title: "Workbenches & Prototypes",
    body: "Interactive builds, experiments, and client case studies.",
    objects: [
      { kind: "desk", pos: [16, 0, -2], label: "AI Experiment Deck" }
    ]
  },
  {
    id: "apartment",
    name: "03 / Apartment",
    camPos: [-16, 4.6, 11],
    target: [-16, 1.2, -2],
    tag: "Journal · Japan Life",
    title: "Everyday Notes",
    body: "Morning coffee logs, neighborhood walks, and voice memos.",
    objects: [
      { kind: "notebook", pos: [-16, 0, -2], label: "Spilled Journal" }
    ]
  },
  {
    id: "gallery",
    name: "04 / Gallery",
    camPos: [0, 5.2, -14],
    target: [0, 1.4, -22],
    tag: "Fashion · Lookbooks",
    title: "Archive & Frames",
    body: "Streetwear edits, photography series, and visual studies.",
    objects: [
      { kind: "rack", pos: [0, 0, -22], label: "Lookbook Rail" }
    ]
  },
  {
    id: "cinema",
    name: "05 / Cinema",
    camPos: [18, 4.8, -14],
    target: [18, 1.2, -22],
    tag: "YouTube · TikTok · Reels",
    title: "Screening Room",
    body: "Video diaries and short clips embedded on demand.",
    objects: [
      { kind: "screen", pos: [18, 0, -22], label: "Video Reel" }
    ]
  },
  {
    id: "about",
    name: "06 / About Room",
    camPos: [-18, 4.8, -14],
    target: [-18, 1.2, -22],
    tag: "Mari · Contact",
    title: "Receipt & Links",
    body: "Background, roles, and ways to reach out.",
    objects: [
      { kind: "receipt", pos: [-18, 0, -22], label: "Index Card" }
    ]
  }
];
