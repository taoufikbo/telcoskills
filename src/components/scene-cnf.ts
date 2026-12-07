type Point = [number, number, number];

export function monterSceneCnf(figure: HTMLElement) {
  const scene = figure.querySelector<HTMLElement>(".cnf-motion");
  if (!scene) return;
  const canvas = scene.querySelector("canvas");
  const commande = scene.querySelector("button");
  if (!canvas || !commande) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) { commande.hidden = true; return; }
  const contexte = ctx;
  const evenements = new AbortController();
  const boutonAnimation = commande;
  const surface = canvas;
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const etapes = [
    {id:"livraison", titre:"Éditeur", x:0, z:-3.7, couleur:"#9E6BFF", hauteur:.49},
    {id:"registre", titre:"Registre", x:-2.35, z:-1.55, couleur:"#4964F4", hauteur:.55},
    {id:"config", titre:"Chart + valeurs", x:2.35, z:-1.55, couleur:"#9E6BFF", hauteur:.46},
    {id:"integration", titre:"Cluster d’intégration", x:0, z:.38, couleur:"#FE5D3B", hauteur:.75},
    {id:"recette", titre:"Recette", x:-1.95, z:2.58, couleur:"#FE5D3B", hauteur:.42},
    {id:"production", titre:"Production", x:1.95, z:3.47, couleur:"#C8FF00", hauteur:.65}
  ];
  const liens: [number, number, string][] = [[0,1,"#4964F4"],[0,2,"#9E6BFF"],[1,3,"#4964F4"],[2,3,"#9E6BFF"],[3,4,"#FE5D3B"],[4,5,"#658500"]];
  const phases = [...figure.querySelectorAll<HTMLButtonElement>("button[data-phase]")];
  let actif=0, angle=-.49, visee=-.49, horloge=0, dernier=0, cadre=0;
  let pause=preference.matches;
  function afficherCommande(){
    boutonAnimation.textContent=pause?"Animer le trajet":"Mettre en pause";
  }
  function peindre(instant: number){
    if(!surface.isConnected) return;
    const w=surface.clientWidth,h=surface.clientHeight;
    if(!w||!h) return;
    const dt=Math.min(.034,(instant-(dernier||instant))/1000);
    dernier=instant;
    if(!pause) horloge+=dt;
    angle += (visee-angle)*(pause?1:.085);
    const dpr=Math.min(devicePixelRatio||1,2);
    if(surface.width!==Math.round(w*dpr)||surface.height!==Math.round(h*dpr)){
      surface.width=Math.round(w*dpr);surface.height=Math.round(h*dpr);
    }
    contexte.setTransform(dpr,0,0,dpr,0,0);
    contexte.clearRect(0,0,w,h);
    const zoom=Math.min(w/10.2,h/8.15);
    const camera=angle+(pause?0:Math.sin(horloge*.53)*.065);
    function projeter(x: number, y: number, z: number): [number, number]{
      const lat=x*Math.cos(camera)-z*Math.sin(camera);
      const prof=x*Math.sin(camera)+z*Math.cos(camera);
      const perspective=1+prof*.043;
      return [w*.49+lat*zoom*perspective,h*.46+(prof*.56-y)*zoom*perspective];
    }
    function tracer(points: Point[], fond: string | null, bord?: string){
      contexte.beginPath();
      points.map(p=>projeter(...p)).forEach(([x,y],i)=>i?contexte.lineTo(x,y):contexte.moveTo(x,y));
      if(fond){contexte.closePath();contexte.fillStyle=fond;contexte.fill();}
      if(bord){contexte.strokeStyle=bord;contexte.stroke();}
    }
    function socle(x: number, z: number, y: number, largeur: number, profondeur: number, epaisseur: number, couleur: string, flanc: string){
      const a=x-largeur/2,b=x+largeur/2,c=z-profondeur/2,d=z+profondeur/2,haut=y+epaisseur;
      tracer([[a,y,d],[b,y,d],[b,haut,d],[a,haut,d]],"#27232d");
      tracer(camera<0?[[a,y,c],[a,y,d],[a,haut,d],[a,haut,c]]:[[b,y,c],[b,y,d],[b,haut,d],[b,haut,c]],flanc);
      tracer([[a,haut,c],[b,haut,c],[b,haut,d],[a,haut,d]],couleur);
    }
    tracer([[-3.65,-.55,-4.40],[3.58,-.55,-4.40],[4.02,-.55,4.55],[-3.24,-.55,4.55]], "#302735");
    socle(0,0,-.55,6.65,8.75,.46,"#3d3744","#5d5260");
    socle(0,0,-.095,6.5,8.6,.045,"#9E6BFF","#5f4488");
    socle(0,0,-.05,6.36,8.46,.049,"#242027","#504657");
    contexte.lineWidth=.65;
    for(let i=0;i<8;i++){
      const z=-3.7+i*1.05;
      tracer([[-3.04,.01,z],[-2.8,.01,z],[-2.72,.01,z+.19]],null,"#7e738c");
      tracer([[3.04,.01,z],[2.8,.01,z],[2.72,.01,z+.19]],null,"#7e738c");
    }
    liens.forEach(([a,b,couleur],index)=>{
      const depart=etapes[a],arrivee=etapes[b];
      const focus=a===actif||b===actif;
      const chemin=(t: number): Point =>[depart.x+(arrivee.x-depart.x)*t,.05+Math.sin(Math.PI*t)*.2,depart.z+(arrivee.z-depart.z)*t];
      contexte.lineWidth=focus?2.5:1.5;
      tracer(Array.from({length:25},(_,i)=>chemin(i/24)),null,focus?couleur:"#90839b");
      if(!pause){
        const [x,y]=projeter(...chemin((horloge*.41+index*.17)%1));
        contexte.beginPath();contexte.arc(x,y,focus?4:2.5,0,Math.PI*2);contexte.fillStyle=couleur;contexte.fill();
      }
    });
    const noms: [string, number, number, boolean][] = [];
    etapes.forEach((e,i)=>{
      const sélection=i===actif;
      const mouvement=sélection&&!pause?.05*Math.sin(horloge*3):0;
      socle(e.x,e.z,0,1.52,1.0,.13,sélection?e.couleur:"#797084","#595063");
      if(i===1||i===3||i===5){
        for(let étage=0;étage<3;étage++){
          socle(e.x,e.z,.15+étage*.16+mouvement,1.04,.67,.13,étage===2?e.couleur:"#4b4356","#5b5267");
        }
      }else{
        socle(e.x,e.z,.15+mouvement,.98,.69,.19,e.couleur,"#625775");
        contexte.lineWidth=1;
        for(let j=0;j<3;j++) tracer([[e.x-.31,.35+mouvement,e.z-.17+j*.17],[e.x+.31,.35+mouvement,e.z-.17+j*.17]],null,"#201e2b");
      }
      noms.push([e.titre,...projeter(e.x,e.hauteur+.25,e.z),sélection]);
    });
    noms.forEach(([titre,x,y,selection])=>{
      contexte.font=(selection?"700 ":"600 ")+Math.max(10,Math.min(14,w*.026))+"px Inter, system-ui";
      contexte.textAlign="center";contexte.textBaseline="middle";
      const texte=contexte.measureText(titre).width+14;
      const milieu=Math.max(texte/2+2,Math.min(w-texte/2-2,x));
      contexte.fillStyle=selection?"#191919":"#f5f2fa";
      contexte.fillRect(milieu-texte/2,y-9,texte,18);
      contexte.fillStyle=selection?"#fff":"#191919";
      contexte.fillText(titre,milieu,y);
    });
    if(!pause) cadre=requestAnimationFrame(peindre);
  }
  function relancer(){
    cancelAnimationFrame(cadre);
    dernier=0;
    cadre=requestAnimationFrame(peindre);
  }
  commande.addEventListener("click",()=>{
    pause=!pause;
    afficherCommande();
    relancer();
  }, { signal: evenements.signal });
  phases.forEach(bouton=>bouton.addEventListener("click",()=>{
    actif=etapes.findIndex(e=>e.id===bouton.dataset.phase);
    visee=-.49+etapes[actif].x*.08;
    if(pause) relancer();
  }, { signal: evenements.signal }));
  const observer=new ResizeObserver(relancer);
  observer.observe(canvas);

  afficherCommande();
  relancer();
  return () => {
    evenements.abort();
    observer.disconnect();
    cancelAnimationFrame(cadre);
  };
}
