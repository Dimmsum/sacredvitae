const paths = {
  book: "M3.5 5H9.5A2.5 2.5 0 0 1 12 7.5V20A2 2 0 0 0 10 18H3.5Z M20.5 5H14.5A2.5 2.5 0 0 0 12 7.5V20A2 2 0 0 1 14 18H20.5Z",
  calendar: "M5.5 5H18.5A2 2 0 0 1 20.5 7V18A2 2 0 0 1 18.5 20H5.5A2 2 0 0 1 3.5 18V7A2 2 0 0 1 5.5 5Z M3.5 10H20.5 M8 3V7 M16 3V7",
  camera: "M4 8H7.5L9 6H15L16.5 8H20V19H4Z M12 10.5A3 3 0 1 0 12 16.5A3 3 0 1 0 12 10.5Z",
  edit: "M4 20L5 16L16 5A2.1 2.1 0 0 1 19 8L8 19Z M14 7L17 10",
  trash: "M4 7H20 M9 7V4H15V7 M6 7L7 20H17L18 7 M10 11V16 M14 11V16",
  archive: "M3.5 4.5H20.5V9H3.5Z M5 9V19.5H19V9 M10 13H14",
  restore: "M4 10H15A5 5 0 0 1 15 20H9 M8 6L4 10L8 14",
  copy: "M9 9H20V20H9Z M5 15H4V4H15V5",
  mail: "M4 6H20V18H4Z M4 7L12 13L20 7",
  arrow: "M5 12H19 M13 6L19 12L13 18",
  search: "M11 4A7 7 0 1 0 11 18A7 7 0 1 0 11 4Z M20 20L16.2 16.2",
  clock: "M12 3.5A8.5 8.5 0 1 0 12 20.5A8.5 8.5 0 1 0 12 3.5Z M12 7.5V12L15 14",
  pin: "M12 21C12 21 5 14.5 5 9.5A7 7 0 0 1 19 9.5C19 14.5 12 21 12 21Z M12 7A2.5 2.5 0 1 0 12 12A2.5 2.5 0 1 0 12 7Z",
  sprout: "M12 21V11 M12 13C12 9 9 7 5 7C5 11 8 13 12 13Z M12 11C12 7.5 14.5 5 19 5C19 9 16.5 11 12 11Z",
  people: "M9 5A3.2 3.2 0 1 0 9 11.4A3.2 3.2 0 1 0 9 5Z M3.5 19C4 15.5 6.3 14 9 14C11.7 14 14 15.5 14.5 19 M16.5 6.5A2.5 2.5 0 1 1 16.5 11.5 M17 14.2C19.2 14.6 20.3 16.2 20.5 18.5",
};

export type IconName = keyof typeof paths;

export function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}><path d={paths[name]} /></svg>;
}
