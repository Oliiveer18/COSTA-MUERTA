// arsenal: las diez armas de KK adaptadas a la escala de la isla
// dmg es relativo al fusil · v: velocidad de bala · ef: alcance con daño completo · min: daño a maxima distancia · tr/ta: umbral de los gatillos
const W=(n,sid,mag,cool,rel,dmg,range,ef,min,v,pel,spread,ammo,o)=>({n,sid,mag,cool,rel,dmg,range,ef,min,v,pel,spread,ammo,snd:.8,auto:false,pierce:1,kick:1,shake:.08,tr:.3,ta:.2,hap:[60,.4,.6],cs:'C_9mm',mg:'MAG_pistol',noise:34,...o});
export const WEAPONS={
 pistola:W('Pistola','P1',12,.2,1.2,.95,19,9,.5,95,1,.015,null,{kick:1.2,shake:.06,tr:.5,ta:.35,noise:28}),
 magnum:W('Revólver .44','P2',6,.45,2.2,2.3,21,11,.6,115,1,.012,'balas',{pierce:2,kick:2.4,shake:.17,tr:.55,ta:.35,noise:38,cs:'C_44',eject:false,hap:[100,.9,.7]}),
 subfusil:W('Subfusil','S1',32,.065,1.7,.62,17,8,.4,100,1,.045,'balas',{auto:true,kick:.7,shake:.05,tr:.18,ta:.15,noise:33,mg:'MAG_smg',hap:[22,.1,.45]}),
 subfusil45:W('Subfusil .45','S2',25,.09,1.8,.85,18,9,.45,100,1,.045,'balas',{auto:true,kick:1,shake:.07,tr:.18,ta:.15,noise:36,cs:'C_45',mg:'MAG_smg'}),
 rifle:W('Fusil','F1',30,.11,1.9,1,24,13,.6,150,1,.025,'balas',{auto:true,pierce:1,tr:.18,ta:.15,noise:43,cs:'C_556',mg:'MAG_rifle'}),
 precision:W('Precisión','F2',10,.75,2.5,4.4,42,28,.9,230,1,.005,'pesada',{pierce:4,kick:3.2,shake:.2,tr:.5,ta:.35,noise:58,cs:'C_762',mg:'MAG_battle',hap:[110,1,.6]}),
 escopeta:W('Escopeta','E1',6,.95,2.4,.82,14,5,.15,85,8,.2,'cartuchos',{kick:3,shake:.2,tr:.8,ta:.6,noise:48,cs:'C_12ga',mg:null,pump:true,hap:[130,1,.7]}),
 semiauto:W('Escopeta semi','E2',8,.55,2.6,.62,13,5,.12,85,8,.22,'cartuchos',{kick:2.4,shake:.17,tr:.6,ta:.45,noise:48,cs:'C_12ga',mg:null,hap:[110,.9,.6]}),
 ametralladora:W('Ametralladora','H1',100,.082,3.6,.8,25,13,.55,145,1,.055,'balas',{auto:true,kick:.9,shake:.09,tr:.18,ta:.15,noise:50,cs:'C_556',mg:'MAG_box',links:true}),
 lanzagranadas:W('Lanzagranadas','H2',6,.9,3.2,0,22,15,1,0,0,0,'granadas',{kick:2.2,shake:.22,tr:.6,ta:.45,noise:62,cs:'C_40mm',mg:null,launch:true,eject:false,hap:[100,.9,.8]})};
export const ORDER=Object.keys(WEAPONS);
