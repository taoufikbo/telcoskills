"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { monterSceneCnf } from "./scene-cnf";
import styles from "./trajet-cnf.module.css";

const etapes = [
  { id: "livraison", titre: "Livraison éditeur", role: "Éditeur", texte: "Transmet les images conteneur, le chart Helm et les prérequis d’intégration." },
  { id: "registre", titre: "Registre d’images", role: "Plateforme", texte: "Vérifie que la version attendue est disponible et que le cluster peut accéder au registre." },
  { id: "config", titre: "Configuration", role: "Intégration NF", texte: "Adapte les valeurs Helm au site, notamment les références d’images et la configuration réseau attendue." },
  { id: "integration", titre: "Cluster d’intégration", role: "Intégration NF et plateforme", texte: "Appliquent la configuration. Les nœuds récupèrent les images nécessaires, puis les pods démarrent dans le cluster." },
  { id: "recette", titre: "Recette", role: "Validation", texte: "Teste la fonction avec les autres composants du cœur 5G et consigne les écarts avant la décision de mise en service." },
  { id: "production", titre: "Production", role: "Exploitation", texte: "Supervise la fonction déployée et intervient selon les procédures de mise à jour et de retour arrière." },
];

export default function TrajetCnf() {
  const visuel = useRef<HTMLElement>(null);
  const [rang, choisir] = useState(0);
  const { role, texte } = etapes[rang];

  useEffect(() => {
    if (visuel.current) return monterSceneCnf(visuel.current);
  }, []);

  return (
    <figure ref={visuel} className={styles.figure} aria-label="Le trajet d’une fonction réseau cloud native">
      <div className={`cnf-motion ${styles.scene}`}>
        <canvas aria-hidden="true" />
        <button type="button" className={styles.pause}>Mettre en pause</button>
      </div>
      <div className={styles.pupitre}>
        <div>
          <h2 className={styles.titre}>Le trajet d’une CNF</h2>
          <ul className={styles.legende} aria-label="Flux représentés">
            <li>Images</li>
            <li>Chart et configuration</li>
            <li>Intégration et recette</li>
          </ul>
        </div>
        <div className={styles.etapes} role="group" aria-label="Étapes du trajet">
        {etapes.map(({ id, titre }, index) => (
          <button key={id} type="button" data-phase={id} aria-pressed={index === rang} onClick={() => choisir(index)}>
            {titre}
          </button>
        ))}
        </div>
        <div>
          <div className={styles.detail} aria-live="polite">
            <strong>{role}</strong>
            <p>{texte}</p>
          </div>
          <Link href="/ressources/projet-fil-rouge?role=integrateur-nf#phase-integration" className={styles.projet}>
            Voir le contrôle dans la matrice du projet →
          </Link>
        </div>
      </div>
    </figure>
  );
}
