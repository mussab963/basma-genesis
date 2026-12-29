import { Pointer } from "./components/Details";
import { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { start, type View, type Actions } from "./runtime";
import {
  Dispatch,
  Button,
  Brand,
  Halo,
  Tool,
  Icon,
  Label,
  mark,
} from "./components/Controls";
import {
  Question,
  Home,
  Identity,
  Drawing,
  Orbit,
  Fracture,
} from "./components/Journey";
import { Studio, Archive, Fusion, Toolbar } from "./components/Studio";
import { eng, idOf } from "./model";
import "./style.css";
import "./genesis.css";

function Page({ v, actions }: { v: View; actions: Actions }) {
  switch (v.step) {
    case -2:
      return <Home {...v} />;
    case -1:
      return <Identity nick={v.nick} actions={actions} />;
    case 99:
      return <Studio {...v} />;
    case 9:
      return <Fusion {...v} />;
    case 10:
      return <Archive {...v} />;
    case 8:
      return null;
    default:
      return <Question view={v} actions={actions} />;
  }
}
function Interaction({ v, actions }: { v: View; actions: Actions }) {
  switch (v.step) {
    case -2:
      return (
        <span className="drag">
          <Icon name="spin" /> اسحب لتدوير النواة
        </span>
      );
    case 2:
      return (
        <Button go="tap" className="tap">
          <Icon name="sound" size={44} />
          <b id="counter" dir="ltr">
            {v.taps || (v.answered[2] ? 6 : 0)} / 6
          </b>
          <span>انقر هنا</span>
        </Button>
      );
    case 3:
      return <Orbit view={v} actions={actions} />;
    case 5:
      return v.answered[5] ? (
        <Fracture key={v.revision} view={v} actions={actions} />
      ) : null;
    case 7:
      return <Drawing view={v} actions={actions} />;
    case 99:
      return v.timeline ? null : <Toolbar {...v} />;
    default:
      return null;
  }
}
function Tag({ webgl, step, a }: View) {
  if (!webgl && step !== 10) return <small>عرض ثنائي الأبعاد</small>;
  if (step === -2)
    return (
      <b dir="ltr">
        09 <span>/</span> GENESIS
      </b>
    );
  if (step === 99) return <span dir="ltr">{idOf(a)}</span>;
  return [0, 1, 2, 4, 6].includes(step) ? <Label text={eng[step]} /> : null;
}
function Header({ sound }: { sound: boolean }) {
  return (
    <header id="bar">
      <Button go="home" className="brand" aria-label="بصمة، الرئيسية">
        <Brand />
        <span>بَصمة</span>
      </Button>
      <div className="navs">
        <Button go="archive" className="archiveBtn" icon="archive">
          بصماتي
        </Button>
        <Tool
          go="audio"
          icon={sound ? "sound" : "mute"}
          label={sound ? "كتم الصوت" : "تشغيل الصوت"}
          on={sound}
        />
        <Tool go="menu" icon="menu" label="القائمة" />
      </div>
    </header>
  );
}
function Film({ film, a }: View) {
  if (!film) return null;
  const { kind, page, paused, caption } = film;
  return (
    <>
      {kind === "replay" && page >= 12 ? (
        <div className="revealText" dangerouslySetInnerHTML={mark(a)} />
      ) : (
        <div className="revealText">
          {kind === "intro" && page === 1 ? "بَصمة" : ""}
        </div>
      )}
      <div className="caption" key={page}>
        {caption}
      </div>
      {kind === "movie" && (
        <Tool
          go="filmPause"
          icon={paused ? "play" : "pause"}
          label={paused ? "متابعة" : "إيقاف مؤقت"}
        />
      )}
      <Button go="stop" className="ghost">
        {kind === "movie" || kind === "gallery" ? "خروج" : "تخطَّ"}
      </Button>
    </>
  );
}
function App() {
  const [v, setView] = useState<View | null>(null),
    ref = useRef<Actions | null>(null);
  useEffect(() => {
    const session = start((next) => flushSync(() => setView(next)));
    ref.current = session;
    return () => {
      session.dispose();
      ref.current = null;
    };
  }, []);
  const actions = ref.current;
  return (
    <Dispatch.Provider value={(id) => ref.current?.handle(id)}>
      <Pointer />
      <canvas id="atmo" aria-hidden="true" />
      <Header sound={!!v?.sound} />
      <main id="view">
        <section
          id="stage"
          className={v?.flat ? "flat" : ""}
          aria-label="منطقة العرض"
        >
          <div id="halo" aria-hidden="true">
            {v && (v.step < 0 || v.step === 99) && <Halo />}
          </div>
          <canvas
            id="world"
            tabIndex={0}
            aria-label="حرّك المجسّم بالأسهم وقرّب أو بعّد بعلامتَي الجمع والطرح"
          />
          <div
            id="flat"
            className={v?.color === "#111111" && v.flat ? "paper" : ""}
            dangerouslySetInnerHTML={
              v && v.flat && v.step !== 10 ? mark(v.a, v.color) : undefined
            }
          />
          <div id="tag">{v && <Tag {...v} />}</div>
          <div id="under">
            {v && actions && <Interaction v={v} actions={actions} />}
          </div>
        </section>
        <section id="copy">
          {v && actions && <Page key={v.step} v={v} actions={actions} />}
        </section>
      </main>
      <footer id="foot">
        <div>
          <Button go="settings" icon="gear">
            الإعدادات
          </Button>
          <Button go="privacy">الخصوصية</Button>
        </div>
        <span dir="ltr">
          <span className="word" dir="ltr">
            BASMA<span>®</span>
          </span>{" "}
          <span className="tiny"> HUMAN SIGNATURE</span>
        </span>
      </footer>
      <div id="eclipse" aria-hidden="true" />
      <div id="film">{v && <Film {...v} />}</div>
      <dialog id="panel" aria-labelledby="panelTitle">
        {v?.panel}
        <div id="modalMessage" role="status" />
      </dialog>
      <div id="message" role="status" />
      <input
        type="file"
        id="import"
        hidden
        accept=".json,.basma,application/json"
      />
    </Dispatch.Provider>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
