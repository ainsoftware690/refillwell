import type { CSSProperties } from "react";
const paths: Record<string, string> = {
  chat:"M3 4h18v13H9l-6 4V4Zm4 5h10m-10 4h6",
  shield:"M12 2l9 4v6c0 5-5 8-9 10-4-2-9-5-9-10V6l9-4Zm-4 10 3 3 5-6",
  receipt: "M5 3h14v18l-3-2-4 2-4-2-3 2V3Zm3 5h8m-8 4h8",
  flask: "M8 2h8m-6 1v6L3 19a2 2 0 0 0 2 3h14a2 2 0 0 0 2-3L14 9V3M7 15h10",
  sliders: "M2 6h8m4 0h8M2 16h12m4 0h4M10 3v6m5 4v6",
  search: "M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15Zm5.5-2 5 5",
  bag: "M4 7h16l1 14H3L4 7Zm4 1V6a4 4 0 0 1 8 0v2",
  heart:
    "M20.5 5.5c-2.6-3-6.5-1.8-8.5 1-2-2.8-5.9-4-8.5-1C-.5 10 6 16 12 21c6-5 12.5-11 8.5-15.5Z",
  eye: "M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12Zm14 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  skin: "M12 21c-6 0-9-3.5-9-8 4.5-.5 7.5 1.5 9 5 1.5-3.5 4.5-5.5 9-5 0 4.5-3 8-9 8Zm0-5c-5-3-5-8 0-13 5 5 5 10 0 13Z",
  hair: "M4 19C9 16 5 6 12 3M7 21c9-4 3-13 11-17M13 21c6-3 3-8 8-12",
  pressure:
    "M2 11C-1 4 7 1 12 7c4-6 12-3 10 3M2 14h5l2-4 4 7 2-4h7M6 17l6 5 6-5",
  drop: "M12 2s-8 9-8 14a8 8 0 0 0 16 0c0-5-8-14-8-14Zm-4 14c0 2 1 3 3 4",
  leaf: "M3 20C1 6 11 4 21 3c0 12-6 18-14 15m-4 3L15 9",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  x: "M5 5l14 14M19 5 5 19",
  chev: "m9 5 7 7-7 7",
  left: "m15 5-7 7 7 7",
  plus: "M12 5v14M5 12h14",
  check: "m3 12 6 6L21 6",
  pill: "m5 11 7-7a5 5 0 0 1 7 7l-7 7a5 5 0 1 1-7-7Zm4-4 7 7",
  menu: "M3 6h18M3 12h18M3 18h18",
};
export function Icon({
  name,
  size = 20,
  style,
}: {
  name: string;
  size?: number;
  style?: CSSProperties;
}) {
  return (
    <svg
      aria-hidden="true"
      style={style}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name] || paths.pill} />
    </svg>
  );
}
