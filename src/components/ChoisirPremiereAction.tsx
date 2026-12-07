"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { MetierGuide } from "@/lib/premiere-action";
import { suivreParcours, usePratique } from "@/produits/progression";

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
    if (metier) muter((etat) => suivreParcours(etat, metier.id));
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
