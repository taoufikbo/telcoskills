"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { libelleEffort } from "@/lib/palier";
import { urlProjet } from "@/lib/urls";
import type { Cockpit as Donnees } from "./calcul";
import { formaterArrivee, libelleSemaines } from "./format";
import Rythme from "./Rythme";

type Props = {
  donnees: Donnees;
  titre: string;
  onOuvrir: (id: string) => void;
  onRythme: (competencesParSemaine: number) => void;
  onObjectif: (id: string | null) => void;
  projetId?: string;
  aide?: boolean;
  parcours?: ReactNode;
};

const lien = "underline decoration-[var(--bord)] underline-offset-4 hover:decoration-[var(--fg)]";

export default function Cockpit({ donnees, titre, onOuvrir, onRythme, onObjectif, projetId, aide = false, parcours }: Props) {
  const { programme, paliers, decompte, suite, revision, objectif, projection, rythme, aVenir } = donnees;
  const prochaine = suite.noeud;
  const revisionDue = revision.premier;
  const objectifAtteint = objectif?.restantes === 0;
  const progression = decompte.actifs > 0 ? (decompte.acquis / decompte.actifs) * 100 : 0;

  return (
    <section aria-label="Cockpit du parcours" className="border-b border-[var(--filet)] px-4 py-8">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-sm font-semibold text-[var(--muted)]">{objectif ? "Mon objectif" : "Mon parcours"}</h2>
            <p className="text-2xl font-semibold leading-tight sm:text-3xl">{objectif?.titre ?? titre}</p>
            {objectif && (
              <p className="text-sm text-[var(--muted)]">
                {objectifAtteint ? "Objectif atteint" : `${objectif.restantes} compétence${objectif.restantes > 1 ? "s" : ""} à acquérir pour cet objectif`}
              </p>
            )}
          </div>
          {parcours}
        </div>

        <div className="my-7 grid gap-6 border-y border-[var(--filet)] py-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-[var(--muted)]">{suite.enCours ? "À reprendre" : "Prochaine étape"}</h2>
            {prochaine ? (
              <>
                <p className="text-xl font-semibold">{prochaine.titre}</p>
                <button type="button" className="btn btn-primary min-h-11" onClick={() => onOuvrir(prochaine.id)}>
                  {suite.enCours ? "Reprendre la fiche" : "Ouvrir la fiche"} →
                </button>
              </>
            ) : (
              <p>{objectifAtteint ? "Vous avez terminé les étapes de cet objectif." : "Parcours terminé."}</p>
            )}
          </div>
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-[var(--muted)]">Progression du parcours</h2>
            <p className="text-sm"><strong>{decompte.acquis}</strong> sur {decompte.actifs} compétences acquises</p>
            {decompte.actifs > 0 && (
              <div role="progressbar" aria-label="Compétences acquises" aria-valuemin={0} aria-valuemax={decompte.actifs} aria-valuenow={decompte.acquis} className="h-1.5 overflow-hidden bg-[var(--filet)]">
                <div className="h-full bg-[var(--accent)]" style={{ width: `${progression}%` }} />
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-3 text-sm">
          <button type="button" className={lien} onClick={() => onObjectif(objectif?.id ?? null)}>
            {objectif ? "Voir le chemin vers mon objectif" : "Choisir un objectif"}
          </button>
          {projetId && <Link href={urlProjet(projetId)} className={lien}>Explorer le projet 5G</Link>}
          {revisionDue && (
            <button type="button" className={lien} onClick={() => onOuvrir(revisionDue.id)}>
              Réviser · {revision.total} à revoir
            </button>
          )}
        </div>

        <details className="mt-5 border-t border-[var(--filet)] pt-3 text-sm">
          <summary className="cursor-pointer py-2 font-semibold">Détail du suivi et du rythme</summary>
          <div className="mt-2 space-y-4">
            <p>{decompte.acquis} acquises · {decompte.vus} vues · {programme.restantes} restantes{decompte.aRevoir > 0 && <> · {decompte.aRevoir} à revoir</>}</p>
            {paliers.vises > 0 && <p>{paliers.atteints} sur {paliers.vises} au niveau visé pour ce métier.</p>}
            <Rythme rythme={rythme} onChange={onRythme} projection={projection} />
            {libelleEffort(programme.effort) && <p>Investissement estimé pour le parcours · {libelleEffort(programme.effort)}</p>}
            {objectif?.projection.arrivee && !objectifAtteint && (
              <p>À ce rythme, comptez {libelleSemaines(objectif.projection.semaines)} pour atteindre votre objectif.</p>
            )}
            {aVenir.length > 0 && (
              <ul aria-label="Révisions à venir" className="space-y-2">
                {aVenir.map((r) => (
                  <li key={r.id}>
                    {formaterArrivee(r.jour)} · <button type="button" className={lien} onClick={() => onOuvrir(r.id)}>{r.titre}</button>
                  </li>
                ))}
              </ul>
            )}
            {aide && (
              <p>Votre suivi reste dans ce navigateur. <Link href="/#diagnostic" className={lien}>Faire le diagnostic détaillé</Link></p>
            )}
          </div>
        </details>
      </div>
    </section>
  );
}
