const icons = {
  logo: <><path d="m12 2.7 8.4 4.7v9.1L12 21.3l-8.4-4.8V7.4L12 2.7Z"/><path d="m3.6 7.4 8.4 4.9 8.4-4.9M12 12.3v9M7.7 5.1l8.5 4.8"/></>,
  dashboard: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  box: <><path d="M21 8.1v7.8a2 2 0 0 1-1 1.7l-7 4a2 2 0 0 1-2 0l-7-4a2 2 0 0 1-1-1.7V8.1a2 2 0 0 1 1-1.7l7-4a2 2 0 0 1 2 0l7 4a2 2 0 0 1 1 1.7Z"/><path d="m3.3 7 8.7 5 8.7-5M12 12v10M7.5 4.4l9 5.2"/></>,
  "empty-box": <><rect x="3" y="6" width="18" height="15" rx="2"/><path d="M3 10h18M9 15h6M7 6V3h10v3"/></>,
  basket: <><path d="M3 10h18l-2 9a2 2 0 0 1-2 1.5H7A2 2 0 0 1 5 19l-2-9Zm4 0 4-7m6 7-4-7M10 14v3m4-3v3M2 10h20"/></>,
  plus: <><path d="M12 5v14M5 12h14"/></>,
  search: <><circle cx="10.8" cy="10.8" r="6.3"/><path d="m16 16 4.3 4.3"/></>,
  image: <><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></>,
  chevron: <><path d="m6 9 6 6 6-6"/></>,
  "chevron-right": <><path d="m9 6 6 6-6 6"/></>,
  alert: <><path d="M10.3 4.5a2 2 0 0 1 3.4 0l7.9 13.8a1.8 1.8 0 0 1-1.5 2.7H3.9a1.8 1.8 0 0 1-1.5-2.7L10.3 4.5ZM12 9v4m0 3.7v.1"/></>,
  edit: <><path d="m15.5 5.5 3 3M5 19l4-.8L20 7.3a2.1 2.1 0 0 0-3-3L6 15.2 5 19Z"/></>,
  x: <><path d="m6 6 12 12M18 6 6 18"/></>,
  check: <><path d="m5 12 4 4L19 6"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8v.1"/></>,
  coffee: <><path d="M4 7h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V7Zm13 1h1.5a2.5 2.5 0 0 1 0 5H17M3 21h17M8 3v1m4-1v1"/></>,
  milk: <><path d="M7 3h10v5l2 3v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9l2-3V3Zm0 5h10M5 11h14M9 15h6"/></>,
  bottle: <><path d="M9 3h6v5l3 3v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-8l3-3V3Zm0 3h6M6 13h12m-12 4h12"/></>,
  cup: <><path d="M3 7h18M6 7l2 14h8l2-14M6 7l1-4h10l1 4M8 13h8"/></>,
  leaf: <><path d="M20 4C11 4 5 6 5 13a6 6 0 0 0 6 6c7 0 9-6 9-15ZM4 20l10-10"/></>,
  lid: <><path d="M5 10a7 7 0 0 1 14 0m-16 4h18v3H3zM8 10h8"/></>,
  tissue: <><rect x="3" y="10" width="18" height="10" rx="2"/><path d="M8 14h8M10 10l-2-5 7-2 2 7"/></>,
};

export default function Icon({ name, className }) {
  const paths = Object.hasOwn(icons, name) ? icons[name] : icons.box;
  return (
    <span className={className} data-icon={name}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {paths}
      </svg>
    </span>
  );
}
