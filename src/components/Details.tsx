import { useContext } from "react";
import { Dispatch, Button, Icon } from "./Controls";
import { explain, topics, two, type Recipe } from "../model";
import type { View } from "../runtime";
export function Title({
  text,
  highlight,
}: {
  text: string;
  highlight: number;
}) {
  return (
    <h1 tabIndex={-1}>
      {text.split(" ").map((word, i) => (
        <span key={i}>
          {i > 0 ? " " : ""}
          <span className="revealWord">
            {i === highlight ? <em>{word}</em> : word}
          </span>
        </span>
      ))}
    </h1>
  );
}
export function PrintMeter({
  a,
  step,
  answered,
}: {
  a: Recipe;
  step: number;
  answered: boolean[];
}) {
  const val = [
    a.d,
    a.e,
    a.r + a.j,
    Math.hypot(...a.orb[0]) * 5,
    a.p / 22,
    a.f,
    a.l,
    a.s.length ? a.s[8]?.[1] || 1 : 0,
  ];
  return (
    <div className="progress">
      <strong>{topics[step]}</strong>
      <div className="progressIndex" dir="ltr">
        <span>
          {two(step + 1)} <span>/ 08</span>
        </span>
        <svg
          viewBox="-27 -30 54 60"
          className="meter"
          role="img"
          aria-label={answered.filter(Boolean).length + " من 8"}
        >
          {val.map((v, i) => {
            const r = 3 + i * 2.8,
              th = 0.27 * i + (answered[i] ? v * 0.22 : 0);
            return (
              <path
                key={i + ":" + !!answered[i]}
                className={
                  answered[i] ? "written" : step === i ? "current" : ""
                }
                pathLength={1}
                d={`M ${-r * 0.63} ${r * 0.83} C ${-r * 0.9} ${r * 0.35} ${-r * 1.37} ${-r * 0.99} ${r * 0.03} ${-r * 1.02} C ${r * 1.39} ${-r * 0.94} ${r * 0.54} ${r * 0.54} ${r * 0.87} ${r * 0.78}`}
                transform={`rotate(${-14 + th * 9})`}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
}
export function Timeline({ a, phase }: View) {
  const send = useContext(Dispatch);
  const n = Math.ceil(phase);
  return (
    <aside className="timeline">
      <div className="timeTop">
        <span dir="ltr">{two(n)} / 08</span>
        <strong>{n ? topics[n - 1] : "النواة الأولى"}</strong>
        <Button go="timeline" aria-label="إغلاق">
          <Icon name="close" />
        </Button>
      </div>
      <div className="track" dir="ltr">
        <input
          aria-label="مراحل التحوّل"
          type="range"
          min="0"
          max="8"
          step=".01"
          value={phase}
          onChange={(e) => send("phase:" + e.currentTarget.value)}
        />
        <div>
          {Array.from({ length: 9 }, (_, i) => (
            <Button key={i} className={i === n ? "on" : ""} go={"phase:" + i}>
              {two(i)}
            </Button>
          ))}
        </div>
      </div>
      <p aria-live="polite">
        {n
          ? explain(a)[n - 1]
          : "حرّك المؤشّر لتتبع كلّ اختيار من النواة حتى البصمة."}
      </p>
    </aside>
  );
}
export function Pointer() {
  return (
    <>
      <i id="pointer" aria-hidden="true" />
      <i id="pointerRing" aria-hidden="true">
        <Icon name="spin" size={17} />
      </i>
    </>
  );
}
