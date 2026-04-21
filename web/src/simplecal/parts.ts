export const PARTS = {
  // Layout
  root: "root",
  page: "page",
  topRail: "top-rail",
  topRailTrailing: "top-rail-trailing",
  sideNav: "side-nav",
  sideNavItem: "side-nav-item",
  sideNavHead: "side-nav-head",
  booking: "booking",
  bookingChat: "booking-chat",
  bookingRight: "booking-right",
  stage: "stage",

  // Inset card chat panel
  chatCard: "chat-card",
  chatCardHost: "chat-card-host",
  chatCardDivider: "chat-card-divider",
  chatCardBody: "chat-card-body",
  chatCardFooter: "chat-card-footer",

  // Text + markup
  eyebrow: "eyebrow",
  mark: "mark",
  markAccent: "mark-accent",
  token: "token",
  chip: "chip",
  chipDot: "chip-dot",
  chipDismiss: "chip-dismiss",

  // Buttons / inputs
  button: "button",
  duration: "duration",
  durationOption: "duration-option",
  input: "input",
  inputField: "input-field",
  inputCaret: "input-caret",
  field: "field",
  fieldValue: "field-value",
  fieldHelp: "field-help",

  // Messages
  message: "message",
  messageHead: "message-head",
  messageBody: "message-body",

  // Host / booking
  host: "host",
  hostAvatar: "host-avatar",
  hostName: "host-name",
  hostBlurb: "host-blurb",
  summary: "summary",
  summaryDot: "summary-dot",
  summaryLead: "summary-lead",
  summaryTrail: "summary-trail",

  // Cards
  card: "card",
  cardPadded: "card-padded",
  centerCard: "center-card",
  sectionHead: "section-head",
  sectionHeadTitle: "section-head-title",
  sectionHeadRight: "section-head-right",

  // Calendar
  calendar: "calendar",
  calHeader: "cal-header",
  calGutter: "cal-gutter",
  calBody: "cal-body",
  calDayHead: "cal-day-head",
  calDayDate: "cal-day-date",
  calHourRow: "cal-hour-row",
  calTodayRule: "cal-today-rule",
  calSlot: "cal-slot",
  calSlotLabel: "cal-slot-label",
  calSlotLabel2: "cal-slot-label-2",
  weekHead: "week-head",
  weekHeadRight: "week-head-right",

  // Footer / misc
  footerStrip: "footer-strip",
  footerField: "footer-field",
  footerDivider: "footer-divider",
  footerActions: "footer-actions",

  // Mobile
  phone: "phone",
  phoneStatus: "phone-status",
  mobileBar: "mobile-bar",
  bottomNav: "bottom-nav",
  bottomNavItem: "bottom-nav-item",

  // Typing indicator
  pulseDots: "pulse-dots",
  pulseDot: "pulse-dot",

  // Utility
  divider: "divider",
  toggle: "toggle",
  toggleThumb: "toggle-thumb",
} as const;

export type PartName = (typeof PARTS)[keyof typeof PARTS];
