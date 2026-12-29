import { Timeline } from "./Details";
import type { CSSProperties } from "react";
import type { View } from "../runtime";
import { Label, Button, Action, Tool, mark } from "./Controls";
import {
  example,
  idOf,
  two,
  artTitle,
  family,
  reading,
  FAM,
  EN,
  options,
  orange,
  white,
  type Recipe,
} from "../model";

export function Toolbar({ flat, color, freeze, wire, split }: View) {
  return (
    <div className="tools">
      {flat ? (
        [orange, white, "#111111"].map((v, i) => (
          <Button
            key={v}
            go={"color:" + i}
            className={"swatch" + (v === color ? " on" : "")}
            aria-label={["برتقالي", "أبيض", "أسود"][i]}
            style={{ "--c": v } as CSSProperties}
          />
        ))
      ) : (
        <>
          <Tool go="zin" icon="plus" label="تقريب" />
          <Tool go="zout" icon="minus" label="إبعاد" />
          <Tool go="reset" icon="redo" label="إعادة ضبط الكاميرا" />
          <Tool
            go="freeze"
            icon={freeze ? "play" : "pause"}
            label={freeze ? "تشغيل" : "توقيف"}
          />
          <Tool go="lamp" icon="light" label="تغيير الإضاءة" />
          <Tool go="wire" icon="scan" label="الأشعة" on={wire} />
          <Tool go="split" icon="layers" label="تفكيك الطبقات" on={split} />
          <Tool go="movie" icon="movie" label="العرض السينمائي" />
        </>
      )}
    </div>
  );
}

export function Studio(v: View) {
  const { a, nick, flat, webgl, timeline } = v;
  if (timeline)
    return (
      <>
        <Label text="BASMA / EVOLUTION" />
        <h1 tabIndex={-1}>
          شاهد كيف <em>تغيّرت</em>
        </h1>
        <Timeline {...v} />
      </>
    );
  return (
    <>
      <Label
        text={
          "BASMA®   /   " +
          (a.pair ? "FUSION" : EN[family(a)]) +
          "   ·   N° " +
          two(family(a) + 1)
        }
      />
      <h1 tabIndex={-1}>
        <span className="revealWord">{artTitle(a)}</span>
        {nick && (
          <>
            <small className="dedication">
              صُنعت لأجل <bdi>{nick}</bdi>
            </small>
          </>
        )}
      </h1>
      <div className="tabs">
        {webgl && (
          <Button go="three" className={flat ? "" : "active"}>
            المجسّم
          </Button>
        )}
        <Button go="logo" className={flat ? "active" : ""}>
          الشعار
        </Button>
      </div>
      {webgl && (
        <div className="modes">
          <Button go="movie" icon="movie">
            سينمائي
          </Button>
          <Button go="gallery" icon="scan">
            عرض حرّ
          </Button>
          <Button go="timeline" icon="layers">
            شاهد كيف تغيّرت
          </Button>
        </div>
      )}
      <div className="story">
        <Button go="logo" aria-label="اعرض الشعار">
          <span
            style={{ display: "contents" }}
            dangerouslySetInnerHTML={mark(a)}
          />
        </Button>
        <div>
          <strong className="catalog" dir="ltr">
            {idOf(a)} · 8 DECISIONS / 1 SIGNATURE
          </strong>
          <p>{reading(a)}</p>
        </div>
      </div>
      <div className="stats">
        {a.pair ? (
          "دمج • " + FAM[family(a.pair[0])] + " + " + FAM[family(a.pair[1])]
        ) : (
          <>
            {[FAM[family(a)], options[1][a.e][0], options[6][a.l][0]].join(
              "　/　",
            )}
            　/　<bdi>{a.r} Hz</bdi>
          </>
        )}
      </div>
      <div className="actions studioActs">
        <Button go="export" className="primary" icon="down">
          تنزيل
        </Button>
        <Button go="share" className="ghost" icon="share">
          مشاركة
        </Button>
        <Button go="save" className="ghost" icon="save">
          حفظ
        </Button>
      </div>
      <div className="links">
        <Button go="how" icon="layers">
          كيف صُنعت؟
        </Button>
        <Button go="replay" icon="play">
          شاهد رحلة تكوينك
        </Button>
        <Button go="fusion" icon="fusion">
          ادمج بصمتين
        </Button>
        <Button go="start" icon="redo">
          تجربة جديدة
        </Button>
      </div>
      <small>قراءة فنية لاختياراتك وليست اختباراً نفسياً.</small>
    </>
  );
}
export function Fusion({ a, archive, invitation }: View) {
  return (
    <>
      <Label text="BASMA / FUSION" />
      <h1 tabIndex={-1}>
        ماذا لو اندمجت
        <br />
        بصمتان؟
      </h1>
      <p>
        {invitation
          ? "بصمة «" +
            FAM[family(invitation.a)] +
            "» بانتظار بصمتك. ابدأ رحلتك أو اختر بصمة محليّة."
          : "اختر بصمة ثانية من أرشيفك، أو شارك دعوة ليصنع صديقك بصمته. يمكنه إعادة النتيجة إليك عبر المشاركة."}
      </p>
      <div className="actions">
        {invitation ? (
          <Action go="accept" label="اصنع بصمتك" />
        ) : (
          <Button go="invite" className="primary" icon="share">
            دعوة صديق
          </Button>
        )}
        <Button go="importMix" className="ghost">
          استيراد بصمة
        </Button>
      </div>
      <div className="mini">
        {archive
          .filter((r) => invitation || r.id !== idOf(a))
          .map((r) => (
            <Button key={r.id} go={"combine:" + r.id}>
              <span
                style={{ display: "contents" }}
                dangerouslySetInnerHTML={mark(r.a)}
              />
              {r.title}
            </Button>
          ))}
        <Button go="demoMix">
          <span
            style={{ display: "contents" }}
            dangerouslySetInnerHTML={mark(example(3))}
          />
          جرّب مع نموذج
        </Button>
      </div>
      <Button go="cancelMix" className="textBtn" icon="back">
        رجوع
      </Button>
    </>
  );
}
function Tile({
  a,
  id,
  title,
}: {
  a: Recipe;
  id: string | number;
  title: string;
}) {
  return (
    <article className="tile">
      <Button go={"open:" + id}>
        <figure data-render={id} dangerouslySetInnerHTML={mark(a)} />
        <strong>{title}</strong>
        <small dir="ltr">{idOf(a)}</small>
      </Button>
      {typeof id === "string" && (
        <div>
          <Tool go={"rename:" + id} icon="edit" label="تعديل العنوان" />
          <Tool go={"remove:" + id} icon="trash" label="حذف البصمة" />
        </div>
      )}
    </article>
  );
}
export function Archive({ listed, archive }: View) {
  const grid = listed ? "grid list" : "grid";
  return (
    <div className="gallery">
      <Label text="BASMA / ARCHIVE" />
      <h1 tabIndex={-1}>أرشيف البصمات</h1>
      <div className="row">
        <Button go="import" className="ghost">
          استيراد تصميم
        </Button>
        <Button go="list" className="ghost">
          {listed ? "عرض شبكي" : "عرض كقائمة"}
        </Button>
        <Button go="home" className="textBtn" icon="home">
          الرئيسية
        </Button>
      </div>
      <h2>بصماتي على هذا الجهاز</h2>
      {archive.length ? (
        <div className={grid}>
          {archive.map((r) => (
            <Tile key={r.id} {...r} />
          ))}
        </div>
      ) : (
        <p>لم تحفظ بصمة بعد. يمكنك حفظ أول عمل من شاشة النتيجة.</p>
      )}
      <h2>نماذج مختارة</h2>
      <div className={grid}>
        {FAM.map((t, i) => (
          <Tile key={t} a={example(i)} id={i} title={t} />
        ))}
      </div>
    </div>
  );
}
