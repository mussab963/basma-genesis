import { Title, PrintMeter } from "./Details";
import { useRef, useLayoutEffect, type PointerEvent } from "react";
import { Action, Button, Icon, Label } from "./Controls";
import {
  clamp,
  round,
  resample,
  orange,
  options,
  keys,
  qs,
  pre,
  two,
  PI,
  TAU,
  type Point,
} from "../model";
import type { View, Actions } from "../runtime";

export function Home({ draft, webgl, archive, remember }: View) {
  return (
    <>
      <div className="introline">
        <i />
        تجربة فنية تفاعلية
      </div>
      <h1 tabIndex={-1}>
        <span className="revealWord">كيف تبدو شخصيّتك</span>
        <br />
        <span className="revealWord">
          لو تحوّلت إلى <em>شكل؟</em>
        </span>
      </h1>
      <p className="lead">
        ثمانية اختيارات وخطّ ترسمه بيدك، لتصنع مجسّماً ثلاثي الأبعاد وشعاراً
        يحملان بصمتك.
      </p>
      <div className="start">
        <Action
          go={draft ? "resume" : "start"}
          label={draft ? "تابع رحلتك" : "ابدأ تكوين بصمتك"}
        />
        {draft ? (
          <Button go="start" className="textBtn">
            بدء رحلة جديدة
          </Button>
        ) : (
          webgl && (
            <Button go="intro" className="textBtn" icon="play">
              شاهد المقدّمة
            </Button>
          )
        )}
      </div>
      {remember && archive[0] && (
        <Button className="recent" icon="archive" go={"open:" + archive[0].id}>
          آخر بصمة · {archive[0].title}
        </Button>
      )}
      <div className="meta">
        ٨ أسئلة <i /> دقيقتان إلى ثلاث <i /> بدون تسجيل
      </div>
    </>
  );
}
export function Identity({
  nick,
  actions,
}: {
  nick: string;
  actions: Actions;
}) {
  return (
    <>
      <Label text="BASMA / IDENTITY" />
      <Title text="بماذا نناديك؟" highlight={1} />
      <p>اسمك هو أول عنصر في تكوين بصمتك.</p>
      <form
        id="entry"
        onSubmit={(e) => {
          e.preventDefault();
          actions.enter();
        }}
      >
        <input
          id="name"
          type="text"
          defaultValue={nick}
          onChange={(e) => actions.name(e.target.value)}
          maxLength={28}
          placeholder="اسمك أو لقبك"
          dir="auto"
          aria-label="اسمك أو لقبك"
          autoComplete="off"
          required
        />
        <small>يبقى الاسم على جهازك إلى أن تختار مشاركته.</small>
        <div className="actions">
          <button type="submit" className="primary">
            متابعة <Icon name="arrow" />
          </button>
          <Button go="home" className="textBtn">
            رجوع
          </Button>
        </div>
      </form>
    </>
  );
}

export function Question({
  view: v,
  actions,
}: {
  view: View;
  actions: Actions;
}) {
  const { a, step: s, nick, answered, fix, variable } = v;
  const selected = answered[s];
  return (
    <>
      <PrintMeter a={a} step={s} answered={answered} />
      {s === 0 && (
        <p>
          أهلاً <bdi>{nick}</bdi>. اختر ما يشبهك، لا توجد إجابة خاطئة.
        </p>
      )}
      {![1, 2].includes(s) && <p>{pre[s]}</p>}
      <Title text={qs[s]} highlight={[2, 2, 2, 2, 3, 3, 2, 1][s]} />
      {[0, 1, 5, 6].includes(s) && (
        <div className="options">
          {options[s].map(([t, desc], i) => {
            const checked = !!selected && a[keys[s]] === i;
            return (
              <Button
                go={"pick:" + i}
                key={t}
                className={"opt" + (checked ? " active" : "")}
                aria-pressed={checked}
              >
                <span className="num">{two(i + 1)}</span>
                <span>
                  <strong>{t}</strong>
                  <small>{desc}</small>
                </span>
                {checked && (
                  <>
                    <svg
                      className="optFrame"
                      width="100%"
                      height="100%"
                      aria-hidden="true"
                    >
                      <rect
                        x="1"
                        y="1"
                        width="100%"
                        height="100%"
                        pathLength="1"
                        rx="13"
                      />
                    </svg>
                    <Icon name="tick" />
                  </>
                )}
              </Button>
            );
          })}
        </div>
      )}
      {s === 2 && (
        <>
          <p>{pre[2]}</p>
          <div className="row">
            {options[2].map(([t, r], i) => (
              <Button
                key={t}
                go={"rhythm:" + i}
                className={selected && a.r === r ? "on" : ""}
              >
                {t}
              </Button>
            ))}
          </div>
          <div className="rate">
            <span id="frequency">
              {selected
                ? a.r +
                  " Hz" +
                  (variable ? (a.j > 0.18 ? " · متغيّر" : " · منتظم") : "")
                : "يمكنك اختيار إيقاع جاهز"}
            </span>
            <Button go="retry" className="textBtn" icon="redo">
              أعد المحاولة
            </Button>
          </div>
        </>
      )}
      {s === 3 && (
        <>
          <p>
            اسحب الأجرام الخمسة إلى المسافة التي تريحك. يمكنك أيضاً تحريك كل جرم
            بالأسهم.
          </p>
          <div className="row">
            {["متوازن", "قريب", "بعيد", "جرم قريب"].map((t, i) => (
              <Button go={"arrange:" + i} key={t}>
                {t}
              </Button>
            ))}
          </div>
        </>
      )}
      {s === 4 && (
        <label className="slider">
          <output id="pathVal">{a.p}</output>
          <input
            type="range"
            aria-label="من طريق طويل ومضمون إلى طريق قصير ومجهول"
            min="0"
            max="100"
            value={a.p}
            onChange={(e) => actions.path(+e.target.value)}
            id="path"
          />
          <span>
            طريق طويل ومضمون <b>طريق قصير ومجهول</b>
          </span>
        </label>
      )}
      {s === 5 && selected && (
        <div className="repair">
          <span id="done">
            {fix >= 1
              ? "اكتمل التشكيل"
              : [
                  "اسحب القطع نحو الوسط لترميمها.",
                  "مرّر إصبعك على الشقوق لإضاءتها.",
                  "اجمع الشظايا بسحبها إلى المركز.",
                  "اسحب من الوسط نحو الخارج لتحريرها.",
                ][a.f] +
                " " +
                Math.round(fix * 100) +
                "٪"}
          </span>
          <Button go="repair" className="textBtn">
            إتمام تلقائي
          </Button>
        </div>
      )}
      {s === 7 && (
        <>
          <p>ارسم مساراً في مساحة الضوء، أو اختر شكلاً جاهزاً.</p>
          <div className="row">
            {["موجة", "حلقة", "لولب"].map((t, i) => (
              <Button go={"stroke:" + i} key={t}>
                {t}
              </Button>
            ))}
            <Button go="erase" icon="redo">
              مسح
            </Button>
          </div>
        </>
      )}
      <div className="actions">
        <Action
          go="next"
          label={s === 7 ? "اصنع بصمتي" : s === 3 ? "تثبيت المدار" : "متابعة"}
        />
        <Button go="prev" className="textBtn" icon="back">
          رجوع
        </Button>
      </div>
    </>
  );
}
type Props = { view: View; actions: Actions };
function position(el: SVGSVGElement, e: { clientX: number; clientY: number }) {
  return new DOMPoint(e.clientX, e.clientY).matrixTransform(
    el.getScreenCTM()!.inverse(),
  );
}
export function Orbit({ view, actions }: Props) {
  const ref = useRef<SVGSVGElement>(null),
    active = useRef(0);
  const put = (
    i: number,
    e: { clientX: number; clientY: number },
    done = false,
  ) => {
    const p = position(ref.current!, e);
    actions.orbit(i, p.x, p.y, done);
  };
  return (
    <svg
      viewBox="-1.2 -1.2 2.4 2.4"
      id="orbit"
      ref={ref}
      onClick={(e) => {
        if (e.target === ref.current) put(active.current, e, true);
      }}
    >
      <circle
        r="1"
        fill="none"
        stroke="#fff4"
        strokeWidth=".005"
        strokeDasharray=".02 .035"
      />
      {view.a.orb.map(([x, y], i) => (
        <g
          key={i}
          tabIndex={0}
          data-point={i}
          role="button"
          aria-label={"الجرم " + (i + 1)}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            active.current = i;
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) put(i, e);
          }}
          onLostPointerCapture={() => actions.commit()}
          onKeyDown={(e) => {
            const dir = {
              ArrowLeft: [-1, 0],
              ArrowRight: [1, 0],
              ArrowUp: [0, -1],
              ArrowDown: [0, 1],
            }[e.key];
            if (dir) {
              e.preventDefault();
              active.current = i;
              actions.orbit(
                i,
                round(x + dir[0] * 0.08),
                round(y + dir[1] * 0.08),
                true,
              );
            }
          }}
        >
          <line stroke="#ff8738" strokeWidth=".009" x2={x} y2={y} />
          <circle
            cx={x}
            cy={y}
            r=".113"
            fill="#151515"
            stroke="#ff7c32"
            strokeWidth=".011"
          />
          <text
            x={x}
            y={y}
            fill="white"
            fontSize=".12"
            textAnchor="middle"
            dy=".042"
          >
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}
export function Fracture({ view: { a, fix }, actions }: Props) {
  const last = useRef<number | null>(null),
    filled = useRef(new Set<number>());
  function drag(e: PointerEvent<SVGSVGElement>) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId) || fix >= 1) return;
    const p = position(e.currentTarget, e),
      r = Math.hypot(p.x - 200, p.y - 200);
    if (a.f === 1) {
      if (r > 18 && r < 166) {
        filled.current.add(
          Math.round(
            ((Math.atan2(p.y - 200, p.x - 200) + PI / 2 - 0.13) * 5) / TAU + 5,
          ) % 5,
        );
        actions.fix(Math.max(fix, filled.current.size / 5));
      }
    } else if (last.current !== null)
      actions.fix(
        clamp(
          fix + Math.max(0, (a.f === 3 ? 1 : -1) * (r - last.current)) / 107,
        ),
      );
    last.current = r;
  }
  const path = "M200 200l19 -34 -11 -22 21 -28 -9 -25 12 -30";
  return (
    <svg
      id="cracks"
      viewBox="0 0 400 400"
      aria-hidden="true"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        last.current = null;
        drag(e);
      }}
      onPointerMove={drag}
      onPointerUp={actions.repaired}
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          className="base"
          pathLength="100"
          d={path}
          transform={`rotate(${72 * i} 200 200)`}
        />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          data-crack={i}
          key={i}
          pathLength="100"
          transform={`rotate(${72 * i} 200 200)`}
          d={path}
          style={{
            stroke: a.f === 1 ? orange : "#e4c9b1",
            strokeDasharray:
              (a.f === 1 && filled.current.size && fix < 1
                ? filled.current.has(i)
                  ? 100
                  : 0
                : fix * 100) + " 100",
          }}
        />
      ))}
    </svg>
  );
}
export function Drawing({ view, actions }: Props) {
  const ref = useRef<HTMLCanvasElement>(null),
    points = useRef<Point[] | null>(null);
  function paint(a: Point[]) {
    const x = ref.current!.getContext("2d")!;
    x.clearRect(0, 0, 620, 620);
    x.lineCap = x.lineJoin = "round";
    x.shadowColor = orange;
    x.shadowBlur = 23;
    x.strokeStyle = orange;
    x.lineWidth = 8;
    x.beginPath();
    a.forEach(([v, w]) => x.lineTo(310 + v * 310, 310 + w * 310));
    x.stroke();
    x.lineWidth = 2;
    x.strokeStyle = "#ffd899";
    x.stroke();
  }
  useLayoutEffect(() => {
    paint(view.a.s);
  }, [view.a.s]);
  function pos(e: PointerEvent<HTMLCanvasElement>): Point {
    const r = e.currentTarget.getBoundingClientRect();
    return [
      clamp(((e.clientX - r.x) / r.width) * 2 - 1, -1, 1),
      clamp(((e.clientY - r.y) / r.height) * 2 - 1, -1, 1),
    ];
  }
  return (
    <canvas
      id="draw"
      aria-label="ارسم مسارك هنا"
      width={620}
      height={620}
      ref={ref}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        points.current = [pos(e)];
      }}
      onPointerMove={(e) => {
        if (points.current) {
          points.current.push(pos(e));
          paint(points.current);
          actions.drawing(points.current);
        }
      }}
      onPointerUp={(e) => {
        if (points.current) {
          const s = resample([...points.current, pos(e)]);
          points.current = null;
          actions.drawing([]);
          actions.stroke(s);
          paint(s.length ? s : view.a.s);
        }
      }}
      onPointerCancel={() => {
        points.current = null;
        actions.drawing([]);
        paint(view.a.s);
      }}
    />
  );
}
