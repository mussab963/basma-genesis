import { createContext, useContext, type ButtonHTMLAttributes } from "react";
import { emblem, type Recipe } from "../model";
export const Dispatch = createContext<(command: string) => void>(() => {});
export const paths: Record<string, string> = {
  arrow: "M20 12H4m6-6-6 6 6 6",
  back: "M4 12H20m-6-6 6 6-6 6",
  menu: "M2 7h20M8 16h14",
  close: "M5 5l14 14M19 5 5 19",
  sound: "M2 10v4m5-9v14M12 2v20m5-15v10m5-7v4",
  mute: "M2 10v4m5-9v14M12 7v10m5-7 5 5m0-5-5 5",
  archive: "M3 4h18v5H3zM5 9v11h14V9M10 13h4",
  save: "M5 3h14v18l-7-5-7 5z",
  share:
    "M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm12 7a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM9 11l6-4m-6 6 6 4",
  down: "M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4",
  fusion: "M10 12a6 6 0 1 0 .01-.1M14 12a6 6 0 1 1-.01-.1",
  spin: "M6 15C-5 9 9 6 15 8S26 15 12 16m3-3-3 3 3 3M12 3v3m0 13v2",
  play: "M7 4v16l13-8z",
  pause: "M8 5v14M16 5v14",
  light:
    "M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
  scan: "M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M2 12h20",
  layers: "M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5",
  redo: "M3 4v6h6M3 10a9 9 0 1 1 1 7",
  plus: "M4 12h16M12 4v16",
  minus: "M4 12h16",
  tick: "M4 12l5 5L20 6",
  edit: "M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4",
  movie: "M3 9V4h6M3 15v5h6m6 0h6v-5m0-6V4h-6M10 9l5 3-5 3z",
  gear: "M2 7h6m5 0h9M2 17h10m5 0h5M8 4h5v6H8zM12 14h5v6h-5z",
  home: "M3 11l9-8 9 8v10h-6v-7H9v7H3z",
  trash: "M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
};

export function Brand() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 50 52"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.85"
      strokeLinecap="round"
    >
      <path d="M4 20C9 0 34 -2 44 13M3 28C3 6 32 2 40 17c5 9 1 19 6 22M5 37c8-8-2-19 14-24C30 9 38 18 38 26c0 9 2 14 4 18M9 42c9-10 0-23 14-25 8-1 10 6 10 11 0 6 1 14 5 19M14 46c10-12 1-22 9-24 7-2 3 14 9 27M20 49c3-5 4-13 3-21M26 50l-1-4M46 19l1 9" />
    </svg>
  );
}
export function Halo() {
  return (
    <svg viewBox="-250 -250 500 500" fill="none" aria-hidden="true">
      <circle r="210" stroke="#e6b893" strokeOpacity=".15" strokeWidth=".5" />
      <circle
        r="222"
        stroke="#c2ada0"
        opacity=".34"
        strokeWidth="4"
        strokeDasharray=".62 7.13"
      />
      <circle
        r="225"
        stroke="#e7c3a6"
        opacity=".45"
        strokeWidth="10"
        strokeDasharray="1 175.715"
      />
      <path
        d="M212 60A220 220 0 0 1 153 158M-217 -36A220 220 0 0 1 -168 -142"
        stroke="#ff640e"
        strokeWidth="1.3"
      />
      <g fill="#ff6300">
        <circle cx="-168" cy="-142" r="3" />
        <circle cx="153" cy="158" r="3" />
      </g>
    </svg>
  );
}
export function Icon({ name, size = 21 }: { name: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function Button({
  go,
  icon,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { go: string; icon?: string }) {
  const dispatch = useContext(Dispatch);
  return (
    <button type="button" data-go={go} onClick={() => dispatch(go)} {...props}>
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}
export function Action({ go, label }: { go: string; label: string }) {
  return (
    <Button go={go} className="primary">
      {label} <Icon name="arrow" size={24} />
    </Button>
  );
}
export function Tool({
  go,
  icon,
  label,
  on,
}: {
  go: string;
  icon: string;
  label: string;
  on?: boolean;
}) {
  return (
    <Button
      go={go}
      className={"icon " + (on ? "on" : "")}
      title={label}
      aria-label={label}
      icon={icon}
    />
  );
}
export function Label({ text }: { text: string }) {
  return (
    <div className="eyebrow" dir="ltr">
      {text}
    </div>
  );
}
// The same procedural SVG powers the interface and downloadable vector artwork.
export function mark(a: Recipe, color?: string) {
  return { __html: emblem(a, color) };
}
