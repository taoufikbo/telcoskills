import Link from "next/link";
import ChoisirPremiereAction, { DiagnosticSecondaire, ReprendreObjectifGuide } from "@/components/ChoisirPremiereAction";
import DiagnosticAvecCarte from "@/components/DiagnosticAvecCarte";
import TrajetCnf from "@/components/TrajetCnf";
import { proprietesOrientation } from "@/lib/orientationProps";
import { chargerMetiersGuides } from "@/lib/premiere-action";
import { roadmapsLegeres } from "@/lib/roadmapsLegeres";
import { BASE_ROADMAPS } from "@/lib/urls";
import { ANCRE_DIAGNOSTIC } from "@/produits/diagnostic";
import { LienSuivi } from "@/produits/mesure";
import { Reprendre } from "@/produits/reprendre";
import { SelonVisiteur } from "@/produits/visiteur";

export default function AccueilRefonte() {
  const orientation = proprietesOrientation();
  const metiers = chargerMetiersGuides();
  const trouver = (
    <LienSuivi href="#choisir-parcours" evenement="cta_clic" donnees={{ emplacement: "accueil-diagnostic" }} className="btn btn-primary">
      Trouver mon parcours
    </LienSuivi>
  );

  return (
    <main className="mx-auto max-w-7xl px-4 pb-14 pt-10 sm:px-6 lg:pt-14">
      <section aria-labelledby="titre-accueil" className="grid items-center gap-8 border-b pb-10 lg:grid-cols-[1fr_1.04fr] lg:gap-12">
        <div className="space-y-5">
          <p className="mono">Telco cloud · Plateformes et fonctions réseau</p>
          <h1 id="titre-accueil" className="titre-refonte">
            Évoluez vers le telco cloud sans repartir de zéro.
          </h1>
          <p className="max-w-[46ch] text-lg">
            Choisissez votre métier et ce que vous voulez apprendre à faire. TelcoSkills vous propose une première action et la fiche pour la préparer.
          </p>
          <SelonVisiteur
            nouveau={trouver}
            revenant={
              <ReprendreObjectifGuide metiers={metiers} sinon={<Reprendre roadmaps={roadmapsLegeres()} config={orientation.config} sinon={trouver} />} />
            }
          />
        </div>
        <TrajetCnf />
      </section>

      <section id="choisir-parcours" className="scroll-mt-24 pt-10" aria-label="Choisir un métier et un objectif">
        <ChoisirPremiereAction metiers={metiers} />
      </section>

      <div className="mt-10 max-w-3xl space-y-5 border-t pt-6">
        <nav aria-label="Explorer TelcoSkills" className="flex flex-wrap gap-x-6 gap-y-3">
          <Link className="underline underline-offset-4" href={BASE_ROADMAPS}>Tous les parcours</Link>
          <Link className="underline underline-offset-4" href="/ressources/projet-fil-rouge">Projet 5G</Link>
          <Link className="underline underline-offset-4" href="/ressources/landscape">Carte des outils</Link>
        </nav>
        <DiagnosticSecondaire ancre={ANCRE_DIAGNOSTIC}>
          <DiagnosticAvecCarte
            config={orientation.config}
            parcours={orientation.parcours}
            titresNoeuds={orientation.titresNoeuds}
            projets={orientation.projets}
            investissements={orientation.investissements}
            rolesSansParcours={{}}
            testables={[]}
          />
        </DiagnosticSecondaire>
      </div>
    </main>
  );
}
