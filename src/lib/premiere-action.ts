import { getRoadmap } from "./roadmaps";
import { urlNoeud, urlRoadmap } from "./urls";

const entrees = [
  {
    id: "integrateur-nf-5gc", metier: "Intégration de fonctions réseau",
    objectifs: [
      ["Préparer la réception d’une fonction réseau", "onboarding-editeur", "Identifiez les livrables à demander à l’éditeur. Commencez par relever la référence exacte de l’image à vérifier avec l’équipe plateforme."],
      ["Préparer la recette d’une fonction réseau", "recette", "Relevez les critères d’acceptation et les preuves à consigner pendant la recette."],
    ],
  },
  {
    id: "ingenieur-caas-telco", metier: "Ingénierie plateforme",
    objectifs: [
      ["Vérifier la livraison d’une image", "sec-supply", "Repérez les contrôles à effectuer sur l’image et le registre avant de lancer un essai depuis le cluster d’intégration."],
      ["Diagnostiquer un problème sur Kubernetes", "k8s-troubleshoot", "Repérez les informations à réunir pour remonter d’un pod en erreur à sa cause."],
    ],
  },
  {
    id: "architecte-caas-telco", metier: "Architecture",
    objectifs: [
      ["Préparer les exigences de la plateforme", "matrice-exigences", "Transformez une contrainte métier en exigence vérifiable et indiquez la preuve attendue."],
      ["Documenter une décision d’architecture", "adr", "Formulez une décision à prendre et consignez les options et leurs conséquences."],
    ],
  },
  {
    id: "devops-integrateur-nf", metier: "DevOps et automatisation",
    objectifs: [
      ["Automatiser l’intégration d’une fonction réseau", "ci-cd-integration", "Identifiez la première vérification reproductible à ajouter à la chaîne d’intégration."],
      ["Déployer une fonction réseau dans un labo", "deploiement-lab", "Repérez les prérequis à satisfaire avant un premier déploiement en environnement de test."],
    ],
  },
  {
    id: "sre-exploitation-telco", metier: "Exploitation et supervision",
    objectifs: [
      ["Diagnostiquer un incident du cœur 5G", "procedures-5g-diagnostic", "Repérez les premiers symptômes et les vérifications à transmettre à l’équipe qui prend l’incident."],
      ["Préparer une procédure d’exploitation", "runbooks", "Choisissez une alerte connue et définissez la vérification à effectuer à sa réception."],
    ],
  },
  {
    id: "ia-agentique-telco", metier: "IA appliquée aux télécoms",
    objectifs: [
      ["Évaluer un usage de l’IA dans les télécoms", "tel-ia-usecases", "Décrivez une tâche terrain, le résultat attendu et le critère qui permet de juger l’aide apportée."],
      ["Préparer une évaluation d’un modèle", "llmops-eval", "Choisissez des exemples représentatifs et définissez ce qui constitue une réponse acceptable."],
    ],
  },
] as const;

export type MetierGuide = {
  id: string;
  titre: string;
  objectifs: { titre: string; fiche: string; action: string; href: string; cockpit: string }[];
};

export function chargerMetiersGuides(): MetierGuide[] {
  return entrees.map(({ id, metier, objectifs }) => {
    const parcours = getRoadmap(id);
    if (!parcours) throw new Error(`Parcours guidé introuvable : ${id}`);
    return {
      id,
      titre: metier,
      objectifs: objectifs.map(([titre, noeud, action]) => {
        const fiche = parcours.noeuds.find((n) => n.id === noeud);
        if (!fiche) throw new Error(`Fiche de départ introuvable : ${id}/${noeud}`);
        return { titre, fiche: fiche.titre, action, href: urlNoeud(id, noeud), cockpit: `${urlRoadmap(id)}?cible=${noeud}` };
      }),
    };
  });
}
