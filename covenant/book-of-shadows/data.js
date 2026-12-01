// Book of Shadows data: the ONLY file agents update. Layout lives in index.html.
// Hermes rewrites this each morning (see attic/claw.md).
// Keep it valid JavaScript: one assignment to window.BOOK_DATA.
window.BOOK_DATA = {
  placeholder: true,               // set to false only after CONSECRATION-CHECKLIST.md is done
  updated: "2026-12-01T06:30:00",
  operator: "High Priestess",          // how the Book of Shadows greets you
  system: { status: "nominal", note: "All of the coven answering" }, // nominal | degraded | offline (shown as wards holding / weakened / broken)

  priorities: [
    { title: "Finish chapter 14 revision", project: "grimoire", done: false },
    { title: "Record hook test for Channel A", project: "crystal-ball", done: false },
    { title: "Answer 3 flagged community questions", project: "circle", done: true }
  ],

  calendar: [
    { time: "09:00", end: "09:30", title: "Team stand-up" },
    { time: "11:00", end: "12:00", title: "Cover designer call" },
    { time: "14:30", end: "15:00", title: "Podcast guest prep" },
    { time: "16:00", end: "17:00", title: "Office hours (community)" }
  ],

  queue: [
    { title: "Approve thumbnail v2 for 'Plot Twists'", mins: 10 },
    { title: "Review OpenClaw editorial pass, ch. 12", mins: 25 },
    { title: "Reply to narrator about audiobook timeline", mins: 5 },
    { title: "Outline next week's video batch", mins: 45 }
  ],

  kdp: {
    period: "Last 30 days",
    royalties: 1842.37, royaltiesPrev: 1610.12,
    unitsSold: 412, kenpPages: 96210,
    top: [ { title: "Book One", units: 188 }, { title: "Book Two", units: 131 }, { title: "Novella", units: 93 } ],
    trend: [52, 48, 61, 58, 70, 66, 74, 69, 81, 77, 85, 90]
  },

  youtube: {
    period: "Last 28 days",
    channels: [
      { name: "Channel A", views: 48200, viewsPrev: 41100, subs: 12840, subsDelta: 310 },
      { name: "Channel B", views: 9650,  viewsPrev: 11020, subs: 3120,  subsDelta: 42 }
    ],
    trend: [30, 34, 31, 40, 44, 41, 52, 49, 55, 60, 58, 66]
  },

  community: {
    members: 1284, membersDelta: 37, activeThisWeek: 412,
    hotTopics: ["Outlining a series", "Pacing the midpoint", "Launch week ads"],
    flaggedOpen: 2
  },

  quotes: [
    "Light the candle, then write the page.",
    "Every finished book is a spell cast forward.",
    "Intention first, then ink.",
    "Protect the morning; that's where the pages live.",
    "A small charm done daily outlasts a grand ritual done once.",
    "The story is the magic. Everything else is housekeeping."
  ]
};
