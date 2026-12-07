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
import styles from "./accueil-refonte.module.css";

export default function AccueilRefonte() {
  const orientation = proprietesOrientation();
  const metiers = chargerMetiersGuides();
  const trouver = (
    <LienSuivi href="#choisir-parcours" evenement="cta_clic" donnees={{ emplacement: "accueil-diagnostic" }} className="btn btn-primary">
      Trouver mon parcours
    </LienSuivi>
  );

  return (
    <main className={styles.accueil}>
      <section className={styles.ouverture} aria-label="Le trajet d’une fonction réseau cloud native">
        <div className={styles.enteteScene}>
          <p>Projet cœur 5G · De la livraison à l’exploitation</p>
          <a href="#choisir-parcours">Trouver mon parcours ↓</a>
        </div>
        <TrajetCnf />
      </section>

      <section aria-labelledby="titre-accueil" className={styles.editorial}>
        <div className={styles.editorialInner}>
          <div className={styles.introduction}>
          <h1 id="titre-accueil" className="titre-refonte">
            Évoluez vers le telco cloud sans repartir de zéro.
          </h1>
            <div className="space-y-4">
              <p className={styles.description}>
                Choisissez votre métier et ce que vous voulez apprendre à faire. TelcoSkills vous propose une première action et la fiche pour la préparer.
              </p>
              <SelonVisiteur
                nouveau={null}
                revenant={
                  <ReprendreObjectifGuide metiers={metiers} sinon={<Reprendre roadmaps={roadmapsLegeres()} config={orientation.config} sinon={trouver} />} />
                }
              />
            </div>
          </div>

          <section id="choisir-parcours" className={`scroll-mt-24 ${styles.choix}`} aria-label="Choisir un métier et un objectif">
            <ChoisirPremiereAction metiers={metiers} />
          </section>
          <div className={`space-y-5 ${styles.liens}`}>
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
        </div>
      </section>
    </main>
  );
}
