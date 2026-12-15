import { useEffect } from "react";
import { jobAt, bond } from "@/game/world/discovery";
import { useJournal } from "@/game/world/store";
import { t } from "@/data/i18n";
import { host } from "@/game/world/terrain";
import { cv } from "@/data/cv";
import type { Run } from "@/game/world/movement";
export function Discovery({ p }: { p: Run }) {
  const { locale, caught, read } = useJournal();
  const job = p.fight.target < 0 ? jobAt(p.x, p.z) : undefined;
  useEffect(() => {
    if (job && !read.includes(job.id))
      useJournal.setState({ read: [...read, job.id] });
  }, [job, read]);
  if (p.fight.target >= 0) return null;
  if (job)
    return (
      <article>
        <small>
          {locale === "es" ? "Memorias del barrio" : "City memories"} ·{" "}
          {read.length}/{cv.jobs.length}
        </small>
        <strong>{job.company}</strong>
        {t(job.role, locale)} · {t(job.period, locale)}
        {job === host?.job && (
          <p><b>{job.npc.name} · {t(job.npc.role, locale)}</b><br />{t(job.npc.greeting, locale)}</p>
        )}
        <p>{t(job.summary, locale)}</p>
      </article>
    );
  return (
    <div className="bonds">
      {caught.map((i) => (
        <div key={i}>{bond(i, locale)}</div>
      ))}
    </div>
  );
}
