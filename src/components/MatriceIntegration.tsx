import Link from "next/link";
import { urlNoeud } from "@/lib/urls";

const contributions = [
  { role: "editeur", nom: "Éditeur", action: "Transmettez à l’intégrateur la référence exacte de l’image livrée." },
  { role: "integrateur-nf", nom: "Intégrateur NF", action: "Inscrivez cette référence dans la matrice. Demandez à l’équipe plateforme de vérifier sa récupération depuis le cluster d’intégration.", fiche: ["integrateur-nf-5gc", "onboarding-editeur", "Préparer la réception de la fonction réseau"] },
  { role: "ingenieur-caas", nom: "Équipe plateforme", action: "Vérifiez que le cluster d’intégration peut récupérer cette image. Transmettez le résultat à l’intégrateur pour qu’il complète la matrice.", fiche: ["ingenieur-caas-telco", "sec-supply", "Vérifier la chaîne de livraison des images"] },
];

export default function MatriceIntegration({ role }: { role?: string }) {
  return (
    <details className="mt-2 border-l-2 border-orange pl-3">
      <summary className="cursor-pointer py-1 font-semibold">Voir un exemple de contrôle</summary>
      <p className="my-2 font-semibold">Le cluster peut-il récupérer l’image livrée par l’éditeur ?</p>
      <ol className="list-decimal space-y-3 pl-5">
        {contributions.map((c) => (
          <li key={c.role}>
            <strong>{c.nom}{role === c.role && " · votre rôle"}</strong>
            <p>{c.action}</p>
            {c.fiche && (role === c.role || !role) && (
              <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
                <Link className="underline" href={urlNoeud(c.fiche[0], c.fiche[1])}>{c.fiche[2]}</Link>
                <Link className="underline" href={`/ressources/landscape?roles=${c.role}&outil=harbor`}>Harbor côté {c.nom.toLowerCase()}</Link>
              </p>
            )}
          </li>
        ))}
      </ol>
      <p className="my-2"><strong>À consigner</strong> · La référence testée, l’environnement et le résultat. Si la récupération échoue, indiquez le blocage et qui reprend le contrôle.</p>
    </details>
  );
}
