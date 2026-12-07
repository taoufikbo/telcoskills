"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { MetierGuide } from "@/lib/premiere-action";
import { suivreParcours, usePratique } from "@/produits/progression";

const CLE_OBJECTIF = "tcr:objectif-guide";
const EVENEMENT_OBJECTIF = "tcr:objectif-guide-modifie";

function lireObjectif() {
  try { return localStorage.getItem(CLE_OBJECTIF) ?? ""; }
  catch { return ""; }
}

function abonnerObjectif(actualiser: () => void) {
  window.addEventListener("storage", actualiser);
  window.addEventListener(EVENEMENT_OBJECTIF, actualiser);
  return () => {
    window.removeEventListener("storage", actualiser);
    window.removeEventListener(EVENEMENT_OBJECTIF, actualiser);
  };
}

export default function ChoisirPremiereAction({ metiers }: { metiers: MetierGuide[] }) {
  const [metier, choisirMetier] = useState<MetierGuide | null>(null);
  const [objectif, choisirObjectif] = useState<MetierGuide["objectifs"][number] | null>(null);
  const titre = useRef<HTMLHeadingElement>(null);
  const aChoisi = useRef(false);
  const { muter } = usePratique();

  useEffect(() => {
    if (aChoisi.current) titre.current?.focus();
  }, [metier, objectif]);

  function ouvrirParcours() {
    if (!metier || !objectif) return;
    try { localStorage.setItem(CLE_OBJECTIF, objectif.href); }
    catch { /* La navigation et le suivi métier restent disponibles. */ }
    window.dispatchEvent(new Event(EVENEMENT_OBJECTIF));
    muter((etat) => suivreParcours(etat, metier.id));
  }

  return (
    <div className="panneau max-w-3xl space-y-4 p-5 sm:p-8">
      {metier && <p className="mono">{metier.titre}</p>}
      <h2 ref={titre} tabIndex={-1} className="text-2xl font-semibold">
        {objectif ? "Votre première action" : metier ? "Quel est votre objectif ?" : "Quel est votre métier ?"}
      </h2>
      {objectif ? (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">{objectif.titre}</h3>
          <p>{objectif.action}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link href={objectif.href} onClick={ouvrirParcours} className="btn btn-primary">
              Ouvrir la fiche de départ
            </Link>
            <Link href={objectif.cockpit} onClick={ouvrirParcours} className="underline underline-offset-4">
              Ouvrir le cockpit
            </Link>
          </div>
          <p className="text-sm" style={{ color: "var(--muted)" }}>{objectif.fiche}</p>
          <button type="button" className="bouton" onClick={() => choisirObjectif(null)}>Changer d’objectif</button>
        </div>
      ) : metier ? (
        <>
          <ul className="grid gap-2 sm:grid-cols-2">
            {metier.objectifs.map((option) => (
              <li key={option.href}>
                <button type="button" className="bouton min-h-11 w-full text-left" onClick={() => choisirObjectif(option)}>
                  {option.titre}
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="bouton" onClick={() => choisirMetier(null)}>Changer de métier</button>
        </>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {metiers.map((option) => (
            <li key={option.id}>
              <button type="button" className="bouton min-h-11 w-full text-left" onClick={() => {
                aChoisi.current = true;
                choisirMetier(option);
              }}>
                {option.titre}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ReprendreObjectifGuide({ metiers, sinon }: { metiers: MetierGuide[]; sinon: ReactNode }) {
  const fiche = useSyncExternalStore(abonnerObjectif, lireObjectif, () => "");
  const { etat } = usePratique();
  const metier = metiers.find((option) => option.id === etat.parcours[0]);
  const objectif = metier?.objectifs.find((option) => option.href === fiche);
  if (!objectif) return sinon;

  return (
    <div className="space-y-2">
      <p className="text-sm">{objectif.titre}</p>
      <Link href={objectif.cockpit} className="btn btn-primary">Reprendre mon objectif</Link>
    </div>
  );
}

export function DiagnosticSecondaire({ ancre, children }: { ancre: string; children: ReactNode }) {
  const panneau = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (!panneau.current || !new URLSearchParams(location.search).has("profil")) return;
    panneau.current.open = true;
    if (location.hash === `#${ancre}`) panneau.current.scrollIntoView();
  }, [ancre]);

  return (
    <details ref={panneau} id={ancre} className="scroll-mt-24">
      <summary className="cursor-pointer font-semibold">Faire le diagnostic détaillé</summary>
      <div className="mt-4">{children}</div>
    </details>
  );
}
