import S1Overview from './S1Overview'
import S2Calls from './S2Calls'
import S3Review from './S3Review'
import S4Finance from './S4Finance'
import S5Work from './S5Work'
import S6Messages from './S6Messages'
import S7Compliance from './S7Compliance'

// One registry for the chapter controls, copy, deep links and product compositions.
export const chapters = [
  {
    id: "dashboard",
    label: "Overview",
    title: "Build your own dashboard",
    body: "Add the operational widgets your role watches, drop the ones you do not, and arrange them on your board. Arrivals, readiness, PDAs, certificates and tasks sit in one view.",
    component: S1Overview,
  },
  {
    id: "calls",
    label: "Port calls",
    title: "Every call in one queue",
    body: "See every scheduled call across lines with arrival window, berth status, pre-arrival readiness and assigned agent on one row. Filter directly for calls missing an agent or waiting on a berth.",
    component: S2Calls,
  },
  {
    id: "review",
    label: "Review flow",
    title: "Check-gated voyage sign-off",
    body: "Configure internal sign-off stages by role, from Draft through Marine Operations, Shorex and Commercial review to Publish. Automated and manual checks show what must be cleared before each owner signs off, and edits after sign-off reopen the stage.",
    component: S3Review,
  },
  {
    id: "finance",
    label: "Finance",
    title: "From PDA to FDA, line by line",
    body: "The proforma estimate, signed departure report and draft final account stay linked on the same call. Every variance sits beside the operational driver that changed it.",
    component: S4Finance,
  },
  {
    id: "work",
    label: "Work",
    title: "Wheelhouse, tied to the call",
    body: "Switch between Board, Pipeline, Calendar, Timeline, Table and To-do with every card linked straight to its port call, voyage or vessel. Teams work on the record instead of copying tasks into another tool.",
    component: S5Work,
  },
  {
    id: "messages",
    label: "Messages",
    title: "Every thread on its call",
    body: "Cruise line, port agent and shore operators coordinate in a thread attached to the call, with files and live call facts beside the conversation and internal notes kept private to your workspace.",
    component: S6Messages,
  },
  {
    id: "compliance",
    label: "Compliance",
    title: "Certificates tracked by expiry",
    body: "Track vessel certificates including SMC, ISSC, PSSC and P&I alongside tour operator permits and insurance. Upcoming expiries flag up ahead of time, and renewals supersede older records cleanly.",
    component: S7Compliance,
  },
] as const
