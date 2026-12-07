import { describe, expect, it } from "vitest";
import { chargerOrientation } from "@/lib/orientation";
import { getRoadmap } from "@/lib/roadmaps";
import { compter, etatVide, enregistrerRappel, marquerVu, definirHorsParcours, definirPalier, suiviNoeud, vueProgression } from "@/produits/progression";
import { calculerCockpit, calculerProgramme, placerSemaines, projeter } from "./calcul";

const now = new Date("2026-11-02T12:00:00");
const h = chargerOrientation().investissement_par_palier;
const roadmap = getRoadmap("ingenieur-caas-telco")!;

describe("programme", () => {
  it("garde l'ordre des blocs de la roadmap et couvre chaque compétence une fois", () => {
    const p = calculerProgramme(roadmap, h);
    expect(p.blocs.map((b) => b.bloc)).toEqual(roadmap.blocs.filter((b) => roadmap.noeuds.some((n) => n.bloc === b)));
    expect(p.blocs.flatMap((b) => b.noeuds.map((n) => n.id)).sort()).toEqual(roadmap.noeuds.map((n) => n.id).sort());
  });
  it("l'investissement vient du niveau et du palier visé de chaque compétence, et le total est la somme des blocs", () => {
    const p = calculerProgramme(roadmap, h);
    expect(roadmap.noeuds.every((n) => n.cible !== undefined)).toBe(true);
    const somme = (e: { legers: number; moyens: number; longs: number }) => e.legers + e.moyens + e.longs;
    expect(somme(p.effort)).toBe(roadmap.noeuds.length);
    expect(p.blocs.reduce((t, b) => t + somme(b.effort), 0)).toBe(roadmap.noeuds.length);
    expect(p.restantes).toBe(roadmap.noeuds.length);
    expect(p.acquis).toBe(0);
  });
  it("chaque compétence porte son palier visé et un investissement de 1 à 3", () => {
    for (const b of calculerProgramme(roadmap, h).blocs) for (const n of b.noeuds) {
      expect(n.cible).toBeGreaterThanOrEqual(1);
      expect([1, 2, 3]).toContain(n.investissement);
    }
  });
  it("sans suivi, tout est à découvrir", () => {
    expect(calculerProgramme(roadmap, h).blocs.every((b) => b.noeuds.every((n) => n.statut === "a-decouvrir"))).toBe(true);
  });
  it("compte acquis et à revoir comme faits, pas « vu », et sort les compétences hors parcours", () => {
    const [a, b, c, d] = roadmap.noeuds;
    let e = enregistrerRappel(etatVide(now), a.id, true, now);
    e = marquerVu(e, b.id, now);
    e = definirHorsParcours(e, roadmap.id, c.id, true);
    const p = calculerProgramme(roadmap, h, (id) => suiviNoeud(e, roadmap.id, id, now));
    expect(p.restantes).toBe(roadmap.noeuds.length - 1 - 1);
    expect(p.acquis).toBe(1);
    expect(p.actifs).toBe(roadmap.noeuds.length - 1);
    expect(d).toBeDefined();
    // même verdict que le décompte du produit Progression
    expect(p.acquis).toBe(compter(e, roadmap.id, roadmap.noeuds, now).acquis);
  });
});

describe("projection", () => {
  it("arrondit les semaines au-dessus et date l'arrivée", () => {
    expect(projeter(10, 4, now)).toEqual({ semaines: 3, arrivee: "2026-11-23" });
    expect(projeter(8, 4, now).semaines).toBe(2);
  });
  it("ne projette rien quand il n'y a plus rien à faire", () => {
    expect(projeter(0, 4, now)).toEqual({ semaines: 0, arrivee: null });
  });
  it("un rythme plus élevé raccourcit la projection", () => {
    expect(projeter(100, 10, now).semaines).toBeLessThan(projeter(100, 4, now).semaines);
  });
  it("numérote la semaine de fin de chaque bloc en cumulant les compétences restantes", () => {
    const p = placerSemaines(calculerProgramme(roadmap, h), 4);
    let cumul = 0;
    for (const b of p.blocs) expect(b.semaineFin).toBe(Math.ceil((cumul += b.restantes) / 4));
    expect(p.blocs.at(-1)!.semaineFin).toBe(Math.ceil(p.restantes / 4));
  });
  it("un bloc terminé n'a pas de semaine de fin", () => {
    const premier = roadmap.noeuds.filter((n) => n.bloc === roadmap.blocs[0]);
    let e = etatVide(now);
    for (const n of premier) e = enregistrerRappel(e, n.id, true, now);
    const p = placerSemaines(calculerProgramme(roadmap, h, (id) => suiviNoeud(e, roadmap.id, id, now)), 4);
    expect(p.blocs[0].restantes).toBe(0);
    expect(p.blocs[0].semaineFin).toBeUndefined();
  });
});

describe("cockpit", () => {
  const entree = (e = etatVide(now), cibleId: string | null = null, echeances: string[] = []) => ({
    roadmap,
    table: h,
    rythme: 4,
    now,
    decompte: compter(e, roadmap.id, roadmap.noeuds, now),
    suivi: (id: string) => suiviNoeud(e, roadmap.id, id, now),
    echeances,
    cibleId,
    progression: vueProgression(e, roadmap, now),
  });

  it("au départ : début du parcours, aucune révision, pas d'objectif", () => {
    const c = calculerCockpit(entree());
    expect(c.suite.type).toBe("debut");
    expect(c.revision).toEqual({ total: 0, premier: null });
    expect(c.objectif).toBeNull();
    expect(c.projection.semaines).toBe(Math.ceil(c.programme.restantes / c.rythme));
  });
  it("paliers : compte les compétences au palier visé pour ce rôle", () => {
    const au = (c: ReturnType<typeof calculerCockpit>) => c.paliers;
    expect(roadmap.noeuds.every((n) => n.cible !== undefined)).toBe(true);
    expect(au(calculerCockpit(entree()))).toEqual({ vises: roadmap.noeuds.length, atteints: 0 });
    // un palier déclaré au niveau visé compte ; un palier trop bas ne compte pas
    const n0 = roadmap.noeuds[0];
    const e = definirPalier(etatVide(now), n0.id, n0.cible!);
    expect(au(calculerCockpit(entree(e))).atteints).toBe(1);
    if (n0.cible! > 1) expect(au(calculerCockpit(entree(definirPalier(etatVide(now), n0.id, n0.cible! - 1)))).atteints).toBe(0);
    // sorti du parcours : n'entre plus dans le décompte
    const hors = definirHorsParcours(e, roadmap.id, n0.id, true);
    expect(au(calculerCockpit(entree(hors)))).toEqual({ vises: roadmap.noeuds.length - 1, atteints: 0 });
  });
  it("ne garde que les révisions de cette roadmap", () => {
    const c = calculerCockpit(entree(etatVide(now), null, ["inconnu-ailleurs", roadmap.noeuds[2].id]));
    expect(c.revision.total).toBe(1);
    expect(c.revision.premier?.id).toBe(roadmap.noeuds[2].id);
  });
  it("planning : ne garde que les révisions futures de cette roadmap, les plus proches d'abord, quatre au plus", () => {
    const [a, b, c] = roadmap.noeuds;
    const calendrier = [
      { id: a.id, echeance: "2026-11-02" },
      { id: "ailleurs", echeance: "2026-11-05" },
      { id: b.id, echeance: "2026-11-09" },
      { id: c.id, echeance: "2026-11-30" },
    ];
    const cockpit = calculerCockpit({ ...entree(), calendrier });
    expect(cockpit.aVenir.map((r) => r.id)).toEqual([b.id, c.id]);
    expect(cockpit.aVenir[0].jour).toBe("2026-11-09");
  });
  it("objectif : compétences à acquérir, répartition léger / moyen / long, chemin critique jusqu'à la cible", () => {
    const cible = roadmap.noeuds.find((n) => n.prerequis.length > 0)!;
    const c = calculerCockpit(entree(etatVide(now), cible.id));
    expect(c.objectif!.chemin.at(-1)!.id).toBe(cible.id);
    expect(c.objectif!.restantes).toBeGreaterThanOrEqual(c.objectif!.etapesCritiques);
    const n = (e: { legers: number; moyens: number; longs: number }) => e.legers + e.moyens + e.longs;
    expect(n(c.objectif!.effort)).toBe(c.objectif!.restantes);
    expect(c.objectif!.restantes).toBeLessThanOrEqual(c.programme.restantes);
  });
  it("objectif : ce qui est acquis ne compte plus", () => {
    const cible = roadmap.noeuds.find((n) => n.prerequis.length > 0)!;
    const avant = calculerCockpit(entree(etatVide(now), cible.id)).objectif!;
    const e = enregistrerRappel(etatVide(now), cible.prerequis[0], true, now);
    const apres = calculerCockpit(entree(e, cible.id)).objectif!;
    expect(apres.restantes).toBe(avant.restantes - 1);
    expect(apres.effort.legers + apres.effort.moyens + apres.effort.longs).toBeLessThan(avant.effort.legers + avant.effort.moyens + avant.effort.longs);
  });
  it("propose l’étape de l’objectif même si une compétence hors objectif est en cours", () => {
    const [autre, cible] = roadmap.noeuds.filter((n) => n.prerequis.length === 0);
    const options = { ...entree(etatVide(now), cible.id), progression: { [autre.id]: "en-cours" as const } };
    expect(calculerCockpit({ ...options, cibleId: null }).suite.noeud?.id).toBe(autre.id);
    expect(calculerCockpit(options).suite.noeud?.id).toBe(cible.id);
  });
  it("une cible inconnue est ignorée", () => {
    expect(calculerCockpit(entree(etatVide(now), "nimporte-quoi")).objectif).toBeNull();
  });
});

describe("programmes servis au diagnostic", () => {
  it("couvrent chaque parcours recommandable avec la même répartition que la roadmap", async () => {
    const { programmesDesParcours } = await import("@/lib/programmes");
    const progs = programmesDesParcours();
    const ids = Object.keys(chargerOrientation().premiers_noeuds);
    expect(Object.keys(progs).sort()).toEqual([...ids].sort());
    for (const id of ids) {
      const r = getRoadmap(id)!;
      expect(progs[id].actifs).toBe(r.noeuds.length);
      expect(progs[id].blocs.flatMap((b) => b.noeuds).length).toBe(r.noeuds.length);
    }
  });
});
