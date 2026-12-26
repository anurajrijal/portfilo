import { useMemo } from "react";
import { EXAM_DATE } from "../data";

function examInfo(txt) {
  const t = new Date(EXAM_DATE + "T00:00:00");
  const exd = isNaN(t)
    ? "--"
    : t.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
  const d = Math.ceil((t - new Date()) / 864e5);
  const cd = isNaN(d)
    ? "Set date in code"
    : d < 0
      ? txt.passed
      : d === 0
        ? txt.today
        : txt.daysLeft(d);
  return { exd, cd };
}

export default function ProfileCard({ t, onInfo }) {
  const { exd, cd } = useMemo(() => examInfo(t), [t]);

  return (
    <aside className="fixed right-5 top-[84px] w-[340px] rounded-xl border border-line bg-card p-4 text-[13px] max-[900px]:static max-[900px]:mx-6 max-[900px]:w-auto max-[900px]:max-w-[360px]">
      <div className="flex items-center justify-between gap-3 text-dim">
        <img
          src="/profile.jpg"
          alt="Anuraj Rijal"
          className="h-16 w-16 rounded-full border border-line object-cover object-top"
        />
        <div className="flex-1">
          <span>
            CCNA{" "}
            <button
              type="button"
              aria-label="Cisco certification details"
              onClick={(e) => onInfo(e.currentTarget)}
              className="ml-1.5 h-[18px] w-[18px] rounded-full border border-hi p-0 align-middle font-mono text-[11px] font-bold leading-none text-hi"
            >
              i
            </button>
          </span>
          <br />
          <b className="text-[15px] text-hi">Anuraj Rijal</b>
        </div>
      </div>

      <hr className="my-3 border-line" />

      <div className="flex items-center justify-between text-dim">
        <span>
          {t.target}
          <br />
          <span className="text-ink">CCNA 200-301</span>
        </span>
        <span className="text-right">
          {t.date}
          <br />
          <b className="text-ink">{exd}</b>
        </span>
      </div>
      <div className="mt-2.5 flex justify-between text-dim">
        <span>{t.countdown}</span>
        <b className="text-hi">{cd}</b>
      </div>
    </aside>
  );
}
