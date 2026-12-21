import { workshop } from './workshop.js';
import { makeVariant, exampleBank } from './czech.js';
import { synthesize } from './synthesis.js';
import { topics, items } from './catalog.js';
// Integer arithmetic and reduced fractions for the original templates.
function gcd(a,b){while(b) [a,b]=[b,a%b];return Math.abs(a);}
function lcm(...args){return args.reduce((a,b)=>a/gcd(a,b)*b)}
class Rational {
  constructor(n,d){
    if (!Number.isSafeInteger(n)||!Number.isSafeInteger(d)||!d) throw new RangeError('Neplatný zlomek');
    const g=gcd(n,d)*Math.sign(d); this.n=n/g; this.d=d/g;
  }
  toString(){return this.d===1?String(this.n):this.n+'/'+this.d}
  valueOf(){return this.n/this.d}
}
const rat=a=>a instanceof Rational?a:new Rational(a,1);
function F(a,b=1){a=rat(a);b=rat(b);return new Rational(a.n*b.d,a.d*b.n)}
function op(fn,frac){return (a,b)=>a instanceof Rational||b instanceof Rational?frac(rat(a),rat(b)):fn(a,b)}
const add=op((a,b)=>a+b,(a,b)=>new Rational(a.n*b.d+b.n*a.d,a.d*b.d));
const sub=op((a,b)=>a-b,(a,b)=>new Rational(a.n*b.d-b.n*a.d,a.d*b.d));
const mul=op((a,b)=>a*b,(a,b)=>new Rational(a.n*b.n,a.d*b.d));
const abs=a=>a instanceof Rational?new Rational(Math.abs(a.n),a.d):Math.abs(a);
const divide=F, pow=Math.pow, floorDiv=(a,b)=>Math.floor(a/b), divmod=(a,b)=>[Math.floor(a/b),a%b];
const len=arr=>arr.length, sum=arr=>arr.reduce(add,0), sorted=a=>[...a].sort((a,b)=>a-b);
const max=(...args)=>Math.max(...args.flat()),min=(...args)=>Math.min(...args.flat());
const commas=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');
function range(start,end,step=1){if(end===undefined){end=start;start=0}return Array.from({length:Math.max(0,Math.ceil((end-start)/step))},(_,i)=>start+i*step)}
function numeric(prompt,answer,explanation,extra={}){
  return {prompt,answer:String(answer),explanation,source_label:"Rozsah učiva · CERMAT",source_url:MAT_SPEC,...extra};
}
function choice(prompt,answer,explanation,...other){
  const extra=typeof other.at(-1)==='object'?other.pop():{};
  return {prompt,answer,explanation,options:[answer,...other],...extra};
}
function task(passage,...parts){
  const extra=parts.at(-1).prompt?{}:parts.pop();
  return {prompt:"Vyřeš podúlohy podle společného zadání.",passage,parts,answer:'',explanation:'',
    source_label:"Autorská úloha · rozsah učiva JPZ",source_url:MAT_SPEC,...extra};
}
function random(seed){
  const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const below=n=>Math.floor(next()*n);
  const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;--i){let j=below(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
  return {randint:(a,b)=>a+below(b-a+1),randrange:(...args)=>{let a=range(...args);return a[below(a.length)]},
    choice:a=>a[below(a.length)],shuffle,sample:(arr,n)=>shuffle(arr).slice(0,n),seed:()=>below(4294967296)};
}

const MAT_SPEC="https://prijimacky.cermat.gov.cz/files/files/SPECIFIKACE-POZADAVKU_MAT_2026-2027_final.pdf", bells=[[6,8,9],[6,8,10],[6,8,12],[6,8,15],[6,8,16],[6,8,18],[6,8,20],[6,9,10],[6,9,12],[6,9,15],[6,9,16],[6,9,18],[6,9,20],[6,10,12],[6,10,15],[6,10,16],[6,10,18],[6,10,20],[6,12,15],[6,12,16],[6,12,18],[6,12,20],[6,15,16],[6,15,18],[6,15,20],[6,16,18],[6,16,20],[6,18,20],[8,9,10],[8,9,12],[8,9,15],[8,9,16],[8,9,18],[8,9,20],[8,10,12],[8,10,15],[8,10,16],[8,10,18],[8,10,20],[8,12,15],[8,12,16],[8,12,18],[8,12,20],[8,15,16],[8,15,18],[8,15,20],[8,16,18],[8,16,20],[8,18,20],[9,10,12],[9,10,15],[9,10,16],[9,10,18],[9,10,20],[9,12,15],[9,12,16],[9,12,18],[9,12,20],[9,15,16],[9,15,18],[9,15,20],[9,16,18],[9,16,20],[9,18,20],[10,12,15],[10,12,16],[10,12,18],[10,12,20],[10,15,16],[10,15,18],[10,15,20],[10,16,18],[10,16,20],[10,18,20],[12,15,16],[12,15,18],[12,15,20],[12,16,18],[12,16,20],[12,18,20],[15,16,18],[15,16,20],[15,18,20],[16,18,20]], triangles=[[4,4],[4,5],[4,6],[4,7],[4,8],[4,9],[4,10],[4,11],[4,12],[4,13],[4,14],[4,15],[4,16],[5,5],[5,6],[5,7],[5,8],[5,9],[5,10],[5,11],[5,12],[5,13],[5,14],[5,15],[5,16],[6,6],[6,7],[6,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[6,15],[6,16],[7,7],[7,8],[7,9],[7,10],[7,11],[7,12],[7,13],[7,14],[7,15],[7,16],[8,8],[8,9],[8,10],[8,11],[8,12],[8,13],[8,14],[8,15],[8,16],[9,9],[9,10],[9,11],[9,12],[9,13],[9,14],[9,15],[9,16],[10,10],[10,11],[10,12],[10,13],[10,14],[10,15],[10,16],[11,11],[11,12],[11,13],[11,14],[11,15],[11,16],[12,12],[12,13],[12,14],[12,15],[12,16],[13,13],[13,14],[13,15],[13,16],[14,14],[14,15],[14,16],[15,15],[15,16],[16,16]];
function signedConstant(value){
  if(!value)return '';
  return value>0?' + '+value:' − '+Math.abs(value);
}
function solveLinear(coefficient,x){
  if(coefficient===1)return 'x = '+x+'.';
  if(coefficient===-1)return '−x = '+(-x)+'. Změň znaménka na obou stranách a dostaneš x = '+x+'.';
  return coefficient+'x = '+(coefficient*x)+'. Vyděl obě strany číslem '+coefficient+' a dostaneš x = '+x+'.';
}
const mathBank={
"arithmetic":[function questions_arithmetic(r) {
  let v_a,v_b,v_c;
  [v_a,v_b,v_c]=[r.randint((-30),30),r.randint((-20),20),r.randint(2,8)];
  if (r.choice([true,false])) {
    return numeric(`Vypočti (${v_a}/10 − (${v_b}/10)) · ${v_c}.`,F(mul(sub(v_a,v_b),v_c),10),`Nejprve odečti čitatele zlomků se jmenovatelem 10. Pak výsledek vynásob ${v_c}.`);
  }
  return numeric(`Vypočti (${v_a} − (${v_b})) · ${v_c}.`,mul(sub(v_a,v_b),v_c),`Nejprve závorka: ${v_a} − (${v_b}) = ${sub(v_a,v_b)}. Pak vynásob ${v_c}.`);
},
function math_workbooks_cold_store(r) {
  let v_end,v_final,v_rise,v_start;
  v_start=(-r.randint(7,12));
  v_rise=r.randint(2,4);
  v_end=r.randint(1,5);
  v_final=r.randint(add(add(v_start,v_rise),1),0);
  return task(`Ráno byla ve skladu teplota ${v_start} °C. Do poledne teplota stoupla o ${v_rise} °C. V 17 hodin bylo ${v_end} °C a večer ${v_final} °C.`,numeric("Urči teplotu v poledne ve °C.",add(v_start,v_rise),`K ranní teplotě přičti ${v_rise}: ${v_start} + ${v_rise} = ${add(v_start,v_rise)}.`),numeric("O kolik °C byla změna od poledne do 17 hodin větší než pokles od 17 hodin do večera?",sub(v_final,add(v_start,v_rise)),`První změna je ${sub(sub(v_end,v_start),v_rise)} °C a druhá ${sub(v_end,v_final)} °C. Porovnej jejich velikosti.`));
},
function exam_math_winter(r) {
  let v_cold,v_fall,v_noon,v_rise,v_start,v_top;
  [v_start,v_fall,v_rise]=[r.randint(1,8),r.randint(9,15),r.randint(4,8)];
  v_cold=sub(v_start,v_fall);
  v_noon=add(v_cold,v_rise);
  v_top=r.randint(max(5,add(v_noon,1)),13);
  return numeric(`V šest hodin bylo ${v_start} °C. Do osmi teplota klesla o ${v_fall} °C, do poledne stoupla o ${v_rise} °C. Odpolední maximum bylo ${v_top} °C. Jaký je ve °C aritmetický průměr teploty v osm, v poledne a odpoledního maxima?`,F(add(add(v_cold,v_noon),v_top),3),`V osm bylo ${v_cold} °C a v poledne ${v_noon} °C. Přičti k nim ${v_top} °C a součet vyděl třemi.`);
},
function challenge_arithmetic(r) {
  let v_a,v_b,v_k,v_n,v_result;
  [v_a,v_b,v_k,v_n]=[r.randint((-20),25),r.randint(2,12),r.randint(2,9),r.randint(3,22)];
  v_result=add(mul(sub(F(v_a,10),F(v_b,4)),v_k),v_n);
  return numeric(`Vypočti (${v_a}/10 − ${v_b}/4) · ${v_k} + ${v_n}.`,v_result,`Převeď oba zlomky na dvacetiny. V závorce je (${mul(2,v_a)} − ${mul(5,v_b)})/20 = ${F(sub(mul(2,v_a),mul(5,v_b)),20)}. Vynásob ${v_k} a přičti ${v_n}. Vyjde ${F(mul(sub(mul(2,v_a),mul(5,v_b)),v_k),20)} + ${v_n} = ${v_result}.`);
},
function mixed_math_temperature(r) {
  let v_drop,v_late,v_morning,v_rise;
  v_morning=r.randint((-18),12);
  [v_rise,v_drop]=[r.randint(3,19),r.randint(1,21)];
  v_late=sub(add(v_morning,v_rise),v_drop);
  return numeric(`V poledne bylo o ${v_rise} °C tepleji než ráno. Večer teplota proti poledni klesla o ${v_drop} °C a teploměr ukazoval ${v_late} °C. Kolik stupňů bylo ráno?`,v_morning,`Od večera k poledni přičti ${v_drop} °C. Od poledne k ránu pak odečti ${v_rise} °C.`);
}],
"fractions":[function questions_fractions(r) {
  let v__,v_a,v_b,v_c,v_d,v_den,v_left,v_note,v_op,v_result,v_right;
  [v_a,v_b,v_c,v_d]=range(4).map(v__=>r.randint(2,15));
  v_op=r.choice(["+","−","·",":"]);
  [v_left,v_right]=[F(v_a,v_b),F(v_c,v_d)];
  if (["+","−"].includes(v_op)) {
    v_den=lcm(v_b,v_d);
    v_result=((v_op==="+")?add(v_left,v_right):sub(v_left,v_right));
    v_note=`Společný jmenovatel je ${v_den}. Čitatele ${floorDiv(mul(v_a,v_den),v_b)} a ${floorDiv(mul(v_c,v_den),v_d)} sečti nebo odečti podle znaménka a zlomek zkrať.`;
  } else {
    if ((v_op==="·")) {
      v_result=mul(v_left,v_right);
      v_note=`Vynásob čitatele i jmenovatele: ${mul(v_a,v_c)}/${mul(v_b,v_d)}. Pak zlomek zkrať.`;
    } else {
      v_result=divide(v_left,v_right);
      v_note=`Dělení druhým zlomkem nahraď násobením jeho převrácenou hodnotou ${v_d}/${v_c}.`;
    }
  }
  return numeric(`Vypočti ${v_a}/${v_b} ${v_op} ${v_c}/${v_d}.`,v_result,v_note);
},
function math_workbooks_orchards(r) {
  let v_a,v_b,v_k,v_left,v_total;
  [v_a,v_b]=r.sample([3,4,5,6],2);
  v_k=r.randint(2,5);
  v_total=mul(mul(v_a,v_b),v_k);
  v_left=mul(mul(v_b,v_k),sub(v_a,1));
  return task(`V sadu sklidili jablka. První den prodali 1/${v_a} celé sklizně. Druhý den prodali 1/${v_b} toho, co zbylo po prvním dni. Po obou dnech zůstalo ${mul(mul(sub(v_a,1),sub(v_b,1)),v_k)} kg.`,numeric("Jaká část celé sklizně se prodala druhý den? Výsledek vyjádři zlomkem.",F(sub(v_a,1),mul(v_a,v_b)),`Druhý den se prodala 1/${v_b} z části ${sub(v_a,1)}/${v_a} původní sklizně.`),numeric("Kolik kilogramů jablek prodali v obou dnech dohromady?",add(sub(v_total,v_left),floorDiv(v_left,v_b)),`Původní sklizeň má ${v_total} kg, protože z ní po obou dnech zůstala část (${sub(v_a,1)}/${v_a}) · (${sub(v_b,1)}/${v_b}). První den prodali ${sub(v_total,v_left)} kg a druhý ${floorDiv(v_left,v_b)} kg.`));
},
function exam_math_water(r) {
  let v_a,v_b,v_extra,v_remaining;
  [v_a,v_b]=r.sample([3,4,5,6,7,8],2);
  v_extra=r.randint(2,9);
  v_remaining=mul(mul(sub(v_a,1),sub(v_b,1)),v_extra);
  return numeric(`V nádobě byla voda. Nejdřív se odlila 1/${v_a} původního množství, potom 1/${v_b} toho, co zbylo. V nádobě nakonec zůstalo ${v_remaining} litrů. Kolik litrů bylo v nádobě původně?`,mul(mul(v_a,v_b),v_extra),`Po obou odlitích zůstala část (${sub(v_a,1)}/${v_a}) · (${sub(v_b,1)}/${v_b}). Poděl ${v_remaining} l touto částí. Vyjde ${mul(mul(v_a,v_b),v_extra)} l.`);
},
function challenge_fractions(r) {
  let v__,v_a,v_b,v_c,v_d,v_e,v_result;
  [v_a,v_b,v_c,v_d,v_e]=range(5).map(v__=>r.randint(2,12));
  v_result=divide(add(F(v_a,v_b),F(v_c,v_d)),F(v_e,v_b));
  return numeric(`Vypočti (${v_a}/${v_b} + ${v_c}/${v_d}) : (${v_e}/${v_b}).`,v_result,`Společný jmenovatel je ${lcm(v_b,v_d)}. Součet v závorce je (${floorDiv(mul(v_a,lcm(v_b,v_d)),v_b)} + ${floorDiv(mul(v_c,lcm(v_b,v_d)),v_d)})/${lcm(v_b,v_d)} = ${add(F(v_a,v_b),F(v_c,v_d))}. Dělení zlomkem nahraď násobením převrácenou hodnotou ${v_b}/${v_e}.`);
},
function mixed_math_tank(r) {
  let v_a,v_b,v_capacity,v_result,v_scale,v_used;
  [v_a,v_b]=r.sample([2,3,4,5,6,8,10,12],2);
  v_scale=r.randint(2,20);
  v_capacity=mul(mul(v_a,v_b),v_scale);
  v_used=mul(mul(F(sub(v_a,1),v_a),F(1,v_b)),v_capacity);
  v_result=sub(mul(v_capacity,F(sub(v_a,1),v_a)),v_used);
  return numeric(`Nádrž má objem ${v_capacity} l a je naplněna z ${sub(v_a,1)}/${v_a}. Potom se odčerpá 1/${v_b} vody, která je právě v nádrži. Kolik litrů v ní zůstane?`,v_result,`Nejprve v nádrži bylo ${floorDiv(mul(v_capacity,sub(v_a,1)),v_a)} l. Z tohoto množství se odčerpá ${String(v_used)} l.`);
}],
"powers":[function questions_powers(r) {
  let v_a,v_b;
  [v_a,v_b]=[r.randint(2,20),r.randint(2,10)];
  return numeric(`Vypočti √${mul(v_a,v_a)} + (−${v_b})².`,add(v_a,mul(v_b,v_b)),`√${mul(v_a,v_a)} = ${v_a} a (−${v_b})² = ${mul(v_b,v_b)}.`);
},
function math_workbooks_display_board(r) {
  let v_cut,v_edge,v_total_side;
  [v_total_side,v_cut]=[r.randint(9,15),r.randint(3,5)];
  v_edge=r.randint(2,4);
  return task(`Čtvercová deska je vyložena ${pow(v_total_side,2)} shodnými čtverci se stranou ${v_edge} cm. Z jednoho rohu desky odstraníme čtvercový blok o straně ${v_cut} dílků.`,numeric("Vypočítej délku původní strany desky v cm.",mul(v_total_side,v_edge),`Na jedné straně je √${pow(v_total_side,2)} = ${v_total_side} dílků po ${v_edge} cm.`),numeric("Vypočítej obsah zbylé části desky v cm².",mul(sub(pow(v_total_side,2),pow(v_cut,2)),pow(v_edge,2)),`Odeber ${pow(v_cut,2)} dílků. Zbylých ${sub(pow(v_total_side,2),pow(v_cut,2))} dílků má každý ${pow(v_edge,2)} cm².`));
},
function exam_math_tiled_square(r) {
  let v_a,v_b,v_side;
  [v_a,v_b,v_side]=[r.randint(5,15),r.randint(2,4),r.randint(2,9)];
  return numeric(`Čtvercová mozaika má ${mul(v_a,v_a)} stejných čtvercových dílků. Z rohu odstraníme čtverec o straně ${v_b} dílků. Každý dílek má stranu ${v_side} cm. Jaký je obsah zbytku v cm²?`,mul(mul(sub(mul(v_a,v_a),mul(v_b,v_b)),v_side),v_side),`Celá mozaika má ${v_a} dílků na straně. Zůstane ${mul(v_a,v_a)} − ${mul(v_b,v_b)} = ${sub(mul(v_a,v_a),mul(v_b,v_b))} dílků, každý má ${mul(v_side,v_side)} cm².`);
},
function challenge_powers(r) {
  let v_a,v_b,v_n;
  [v_a,v_b,v_n]=[r.randint(3,15),r.randint(2,12),r.randint(2,7)];
  return numeric(`Vypočti √${pow(mul(v_a,v_b),2)} : ${v_b} − (−${v_n})².`,sub(v_a,mul(v_n,v_n)),`Odmocnina je ${mul(v_a,v_b)}. Po vydělení ${v_b} zbývá ${v_a}. Pak odečti ${mul(v_n,v_n)}.`);
},
function mixed_math_square_frame(r) {
  let v_middle,v_side,v_width;
  v_side=r.randint(6,30);
  v_width=r.randint(1,floorDiv(sub(v_side,1),2));
  v_middle=sub(v_side,mul(2,v_width));
  return numeric(`Čtvercový obraz má obsah ${pow(v_middle,2)} cm². Po obvodu dostal rám široký ${v_width} cm. Jaký je obsah zarámovaného obrazu včetně rámu v cm²?`,pow(v_side,2),`Odmocni ${pow(v_middle,2)}, abys dostal stranu samotného obrazu. Přičti šířku rámu na obou koncích a stranu umocni.`);
}],
"divisibility":[function questions_divisibility(r) {
  let v_a,v_b,v_d;
  [v_a,v_b]=[r.randint(4,90),r.randint(4,90)];
  v_d=gcd(v_a,v_b);
  if (r.choice([true,false])) {
    return numeric(`Najdi nejmenší společný násobek čísel ${v_a} a ${v_b}.`,lcm(v_a,v_b),`NSD je ${v_d}. NSN získáš jako (${v_a} · ${v_b}) : ${v_d}.`);
  }
  return numeric(`Najdi největšího společného dělitele čísel ${v_a} a ${v_b}.`,v_d,"Rozlož obě čísla na prvočinitele a vynásob jejich společné činitele.");
},
function math_workbooks_teams(r) {
  let v_a,v_b,v_d;
  v_d=r.randint(3,9);
  [v_a,v_b]=r.choice([[4,5],[5,7],[6,7],[5,8]]);
  return task(`Na školní výjezd jede ${mul(v_a,v_d)} žáků z první třídy a ${mul(v_b,v_d)} ze druhé. Organizátor má všechny rozdělit do co největšího počtu stejně složených skupin. Každá skupina bude mít stejný počet žáků z první třídy jako kterákoli jiná skupina a totéž platí pro druhou třídu.`,numeric("Kolik skupin organizátor vytvoří?",v_d,`Počet skupin musí dělit ${mul(v_a,v_d)} i ${mul(v_b,v_d)}. Jejich největší společný dělitel je ${v_d}.`),numeric("Kolik žáků bude v jedné skupině celkem?",add(v_a,v_b),`Do jedné skupiny připadá ${mul(v_a,v_d)} : ${v_d} = ${v_a} a ${mul(v_b,v_d)} : ${v_d} = ${v_b} žáků.`));
},
function exam_math_bells(r) {
  let v_a,v_b,v_c,v_offset,v_period;
  [v_a,v_b,v_c]=r.choice(bells);
  v_period=lcm(v_a,v_b,v_c);
  v_offset=r.randint(1,sub(v_period,1));
  return numeric(`Tři stroje dávají signál po ${v_a}, ${v_b} a ${v_c} minutách. Poprvé zazněly současně v čase 0. Přišel jsi v čase ${v_offset} minut. Kolik minut počkáš na další společný signál?`,sub(v_period,v_offset),`Nejmenší společný násobek je ${v_period}. Od tohoto času odečti ${v_offset} minut.`);
},
function challenge_divisibility(r) {
  let v_a,v_b,v_k,v_x,v_y;
  [v_a,v_b,v_k]=[r.randint(4,20),r.randint(4,22),r.randint(2,9)];
  [v_x,v_y]=[mul(v_a,v_k),mul(v_b,v_k)];
  return numeric(`Vedoucí má ${v_x} map a ${v_y} bločků. Chce je všechny rozdělit do co nejvíce stejných balíčků. Kolik map bude v jednom balíčku?`,floorDiv(v_x,gcd(v_x,v_y)),`Počet balíčků je NSD(${v_x}, ${v_y}) = ${gcd(v_x,v_y)}. Vyděl počet map tímto číslem.`);
},
function mixed_math_schedules(r) {
  let v_a,v_again,v_b,v_start;
  [v_a,v_b]=r.sample(range(3,31),2);
  v_start=r.randint(0,40);
  v_again=lcm(v_a,v_b);
  return numeric(`V 8:${String(v_start).padStart(2,"0")} vyjedou od školy dva autobusy současně. Jeden odjíždí každých ${v_a} minut, druhý každých ${v_b} minut. Za kolik minut po prvním společném odjezdu nastane jejich třetí společný odjezd?`,mul(2,v_again),`Společný odjezd se opakuje každých ${v_again} minut. Hledáš druhé opakování, tedy 2 · ${v_again}.`);
}],
"percent":[function questions_percent(r) {
  let v_base,v_case,v_p,v_part;
  v_p=r.choice([5,8,10,12,15,20,25,30,35,40]);
  v_base=mul(r.randint(3,80),100);
  v_part=floorDiv(mul(v_base,v_p),100);
  v_case=r.randrange(3);
  if ((v_case===0)) {
    return numeric(`Z původní ceny ${v_base} Kč obchod odečetl ${v_p} %. Kolik Kč stojí zboží po slevě?`,sub(v_base,v_part),`Sleva je ${v_base} · ${v_p}/100 = ${v_part} Kč. Odečti ji od původní ceny.`);
  }
  if ((v_case===1)) {
    return numeric(`Vklad je ${v_base} Kč a roční úrok ${v_p} %. Jaký je úrok za jeden rok v Kč před zdaněním?`,v_part,`Vynásob vklad sazbou ${v_p}/100.`);
  }
  return numeric(`Kolik z ${v_base} tvoří číslo ${v_part}? Odpověz v procentech.`,v_p,`Vypočti ${v_part} : ${v_base} · 100.`);
},
function math_workbooks_bicycle(r) {
  let v_base,v_cents,v_crowns,v_cut,v_pennies,v_raised,v_rise,v_sale,v_sale_text;
  v_base=mul(r.randint(30,120),100);
  [v_rise,v_cut]=[r.choice([5,10,15,20,25]),r.choice([5,10,15,20,25,30])];
  v_raised=floorDiv(mul(v_base,add(100,v_rise)),100);
  v_pennies=mul(v_raised,sub(100,v_cut));
  v_sale=F(v_pennies,100);
  [v_crowns,v_cents]=divmod(v_pennies,100);
  v_sale_text=(v_cents?`${v_crowns},${String(v_cents).padStart(2,"0")}`:String(v_crowns));
  return task(`Jízdní kolo původně stálo ${v_base} Kč. Obchod cenu nejprve zvýšil o ${v_rise} % a před koncem sezóny ji snížil o ${v_cut} % z tehdejší ceny.`,numeric("Kolik korun stálo kolo po zlevnění? Výsledek může obsahovat haléře.",v_sale,`Zvýšením vznikla cena ${v_raised} Kč. Po slevě kupující platí ${sub(100,v_cut)} % z této částky.`),numeric("O kolik korun se konečná cena liší od původní? Zapiš nezápornou hodnotu.",abs(sub(v_sale,v_base)),`Porovnej původní cenu ${v_base} Kč s konečnou cenou ${v_sale_text} Kč.`));
},
function exam_math_mixtures(r) {
  let v_high,v_low,v_x,v_y;
  v_low=r.choice([5,10,15]);
  v_high=add(v_low,r.choice([10,20,30]));
  [v_x,v_y]=[r.randint(2,5),r.randint(2,5)];
  return numeric(`Smícháme ${v_x} litrů roztoku o koncentraci ${v_low} % s ${v_y} litry roztoku o koncentraci ${v_high} %. Předpokládej, že se objemy sčítají. Jaká je výsledná objemová koncentrace? Odpověz v procentech.`,F(add(mul(v_x,v_low),mul(v_y,v_high)),add(v_x,v_y)),`Sledované látky je ${v_x} · ${v_low}/100 + ${v_y} · ${v_high}/100 litru. Vyděl její množství celkovým objemem ${add(v_x,v_y)} l a převeď na procenta.`);
},
function challenge_percent(r) {
  let v_base,v_first,v_initial,v_result,v_second;
  v_base=mul(r.randint(2,80),100);
  [v_first,v_second]=r.sample([5,10,15,20,25,30,35,40],2);
  if (r.choice([true,false])) {
    v_initial=F(mul(v_base,add(100,v_first)),100);
    v_result=mul(v_initial,F(sub(100,v_second),100));
    return numeric(`Výrobek stál ${v_base} Kč. Nejdřív zdražil o ${v_first} %, potom z nové ceny zlevnil o ${v_second} %. Kolik Kč stojí teď?`,v_result,`Po zdražení je cena ${v_initial} Kč. Slevu ${v_second} % počítej z této ceny.`);
  }
  v_result=floorDiv(mul(v_base,sub(100,v_first)),100);
  return numeric(`Po slevě ${v_first} % stál batoh ${v_result} Kč. Kolik Kč stál před slevou?`,v_base,`Zlevněná cena představuje ${sub(100,v_first)} % původní ceny. Vyděl ji zlomkem ${sub(100,v_first)}/100.`);
},
function mixed_math_survey(r) {
  let v_a,v_b,v_base,v_result;
  v_base=mul(r.randint(2,50),400);
  [v_a,v_b]=r.sample([10,20,25,30,40,50,60,75,80],2);
  v_result=F(mul(mul(v_base,v_a),v_b),10000);
  return numeric(`Průzkumu se účastnilo ${v_base} žáků. ${v_a} % z nich dojíždí. Z dojíždějících ${v_b} % používá vlak. Kolik žáků používá vlak?`,v_result,`Dojíždí ${floorDiv(mul(v_base,v_a),100)} žáků. Podíl ${v_b} % se počítá až z počtu dojíždějících.`);
}],
"ratio":[function questions_ratio(r) {
  let v_a,v_b,v_scale;
  [v_a,v_b]=[r.randint(2,8),r.randint(2,9)];
  v_scale=r.randint(3,40);
  return numeric(`Rozděl ${mul(add(v_a,v_b),v_scale)} Kč v poměru ${v_a} : ${v_b}. Kolik Kč připadne na první část?`,mul(v_a,v_scale),`Celkem je ${add(v_a,v_b)} dílů, jeden má ${v_scale} Kč. První část má ${v_a} dílů.`);
},
function math_workbooks_books(r) {
  let v_a,v_b,v_d,v_moved;
  [v_a,v_b,v_d]=[r.randint(2,4),r.randint(5,7),r.randint(5,9)];
  v_moved=r.randint(2,6);
  return task(`Ve dvou policích je celkem ${mul(add(v_a,v_b),v_d)} knih. Počet knih nahoře je k počtu knih dole v poměru ${v_a} : ${v_b}. Pak přesuneme z dolní police do horní několik knih. Počet přesunutých knih je ${v_moved}.`,numeric("Kolik knih bylo původně v dolní polici?",mul(v_b,v_d),`Jeden díl má ${mul(add(v_a,v_b),v_d)} : ${add(v_a,v_b)} = ${v_d} knih. Dolní police má ${v_b} dílů.`),numeric("Jakou část všech knih po přesunutí tvoří knihy v horní polici? Zapiš zlomek.",F(add(mul(v_a,v_d),v_moved),mul(add(v_a,v_b),v_d)),`V horní polici je ${mul(v_a,v_d)} + ${v_moved} knih z celkového počtu ${mul(add(v_a,v_b),v_d)}.`));
},
function exam_math_tokens(r) {
  let v_a,v_b,v_gain,v_k,v_total;
  [v_a,v_b]=[r.randint(2,7),r.randint(2,7)];
  v_k=r.randint(2,10);
  v_gain=r.randint(2,9);
  v_total=add(mul(add(v_a,v_b),v_k),v_gain);
  return numeric(`Původní poměr červených a modrých je ${v_a} : ${v_b}. Přidali jsme ${v_gain} červených a nyní je žetonů ${v_total}. O kolik se od té doby změnil podíl červených? Odpověz v procentních bodech.`,mul(100,sub(F(add(mul(v_a,v_k),v_gain),v_total),F(v_a,add(v_a,v_b)))),`Červených bylo ${mul(v_a,v_k)} z ${sub(v_total,v_gain)}, nyní je jich ${add(mul(v_a,v_k),v_gain)} z ${v_total}. Každý podíl převeď na procenta a odečti původní od nového.`);
},
function challenge_ratio(r) {
  let v_a,v_b,v_later,v_t;
  [v_a,v_b,v_t]=[r.randint(2,8),r.randint(2,9),r.randint(2,30)];
  v_later=r.randint(2,12);
  return numeric(`Červené a modré žetony jsou v poměru ${v_a} : ${v_b}. Dohromady jich je ${mul(add(v_a,v_b),v_t)}. Potom přibude ${v_later} modrých. Kolik modrých je celkem?`,add(mul(v_b,v_t),v_later),`Jeden původní díl je ${v_t} žetonů. Modrých je ${mul(v_b,v_t)}, pak přičti ${v_later}.`);
},
function mixed_math_paint(r) {
  let v_blue,v_extra,v_scale,v_white;
  [v_white,v_blue]=r.sample(range(2,12),2);
  v_scale=r.randint(3,22);
  v_extra=r.randint(1,14);
  return numeric(`V plechovce je ${mul(v_scale,add(v_white,v_blue))} dl směsi bílé a modré barvy v poměru ${v_white} : ${v_blue}. Přilijeme ${v_extra} dl bílé barvy. Kolik dl bílé barvy je potom ve směsi?`,add(mul(v_scale,v_white),v_extra),`Jeden původní díl má ${v_scale} dl. Původní bílá barva měla ${mul(v_scale,v_white)} dl.`);
}],
"units":[function questions_units(r) {
  let v_a,v_den,v_mode;
  v_a=r.randint(1,90);
  v_mode=r.randrange(3);
  if ((v_mode===0)) {
    return numeric(`Převeď ${v_a} dm³ na cm³.`,mul(v_a,1000),"Jeden dm³ má 1 000 cm³.");
  }
  if ((v_mode===1)) {
    return numeric(`Převeď ${v_a} m² na dm².`,mul(v_a,100),"Poměr délek 1 : 10 se u plochy umocní na druhou.");
  }
  v_den=r.choice([10000,25000,50000,100000]);
  return numeric(`Na mapě v měřítku 1 : ${commas(v_den)} měří trasa ${v_a} cm. Kolik metrů je to ve skutečnosti?`.replaceAll(","," "),floorDiv(mul(v_a,v_den),100),`Vynásob ${v_a} cm číslem ${v_den} a vyděl 100, abys dostal metry.`);
},
function math_workbooks_map_route(r) {
  let v_a,v_b,v_scale;
  v_scale=r.choice([20000,25000,40000,50000]);
  v_a=r.randint(4,9);
  v_b=r.randint(2,sub(v_a,1));
  return task(`Na mapě v měřítku 1 : ${commas(v_scale)} měří cesta k rozhledně ${v_a} cm a od rozhledny k nádraží dalších ${v_b} cm.`.replaceAll(","," "),numeric("Jaká je celková délka cesty v kilometrech?",F(mul(add(v_a,v_b),v_scale),100000),`${add(v_a,v_b)} cm na mapě znamená ${mul(add(v_a,v_b),v_scale)} cm ve skutečnosti. Na 1 km připadá 100 000 cm.`),numeric("O kolik metrů je první část cesty delší než druhá?",floorDiv(mul(sub(v_a,v_b),v_scale),100),`Rozdíl ${sub(v_a,v_b)} cm na mapě představuje ${mul(sub(v_a,v_b),v_scale)} cm, tedy ${floorDiv(mul(sub(v_a,v_b),v_scale),100)} m.`));
},
function exam_math_flooring(r) {
  let v_a,v_b,v_box,v_side,v_tiles;
  [v_a,v_b]=[r.randint(4,7),r.randint(3,5)];
  v_side=r.choice([20,25,50]);
  v_box=r.randint(6,14);
  v_tiles=mul(floorDiv(mul(v_a,100),v_side),floorDiv(mul(v_b,100),v_side));
  return numeric(`Podlaha má ${v_a} m × ${v_b} m. Pokládají se čtvercové dlaždice o straně ${v_side} cm, bez mezer a odpadu. Jedno balení má ${v_box} dlaždic. Kolik celých balení je nejméně potřeba?`,floorDiv(sub(add(v_tiles,v_box),1),v_box),`Po stranách potřebuješ ${floorDiv(mul(v_a,100),v_side)} a ${floorDiv(mul(v_b,100),v_side)} dlaždic, celkem ${v_tiles}. Vyděl ${v_box} a zaokrouhli nahoru.`);
},
function challenge_units(r) {
  let v_depth,v_length,v_p,v_width;
  [v_length,v_width,v_depth]=[r.randint(2,11),r.randint(2,9),r.randint(2,10)];
  v_p=r.choice([25,40,50,75]);
  return numeric(`Nádrž tvaru kvádru má vnitřní rozměry ${v_length} dm × ${v_width} dm × ${v_depth} dm. Je naplněná na ${v_p} %. Kolik litrů vody je v nádrži?`,F(mul(mul(mul(v_length,v_width),v_depth),v_p),100),`Objem je ${v_length} · ${v_width} · ${v_depth} = ${mul(mul(v_length,v_width),v_depth)} dm³. Jeden dm³ je jeden litr. Vodu v litrech vypočteš jako ${mul(mul(v_length,v_width),v_depth)} · ${v_p}/100.`);
},
function mixed_math_map_speed(r) {
  let v_cm,v_km,v_scale,v_speed;
  v_scale=r.choice([20000,25000,40000,50000,75000,100000]);
  [v_cm,v_speed]=[r.randint(3,30),r.choice([3,4,5,6,8,10])];
  v_km=F(mul(v_scale,v_cm),100000);
  return numeric(`Cesta měří na mapě v měřítku 1 : ${v_scale} celkem ${v_cm} cm. Jak dlouho trvá v minutách, když jdeš stálou rychlostí ${v_speed} km/h?`,divide(mul(v_km,60),v_speed),`Vynásob ${v_cm} cm měřítkem a převeď na kilometry. Čas v hodinách je vzdálenost dělená rychlostí, pak násob 60.`);
}],
"equations":[function questions_equations(r) {
  let v_a,v_b,v_c,v_right,v_x;
  [v_x,v_a,v_b,v_c]=[r.randint((-14),14),r.randint(2,11),r.randint(2,10),r.randint(2,11)];
  v_right=add(mul(v_a,add(v_x,v_b)),v_c);
  return numeric(`Vyřeš rovnici ${v_a}(x + ${v_b}) + ${v_c} = ${v_right}.`,v_x,`Po odečtení ${v_c} z obou stran máš ${v_a}(x + ${v_b}) = ${sub(v_right,v_c)}. Vyděl ${v_a} a dostaneš x + ${v_b} = ${add(v_x,v_b)}. Tedy x = ${add(v_x,v_b)} − ${v_b} = ${v_x}.`);
},
function math_workbooks_bracket_equation(r) {
  let v_a,v_b,v_c,v_right,v_x;
  v_x=r.randint((-9),12);
  [v_a,v_b,v_c]=[r.randint(4,9),r.randint(2,7),r.randint(2,6)];
  v_right=add(sub(mul(sub(v_a,3),v_x),mul(v_a,v_b)),v_c);
  return task(`Je dána rovnice ${v_a}(x − ${v_b}) + ${v_c} = 3x${signedConstant(v_right)}.`,numeric("Po roznásobení levé závorky je levá strana tvaru ax + k. Urči číslo k.",sub(v_c,mul(v_a,v_b)),`Po roznásobení vyjde ${v_a}x − ${mul(v_a,v_b)} + ${v_c}. Člen bez x je tedy −${mul(v_a,v_b)} + ${v_c} = ${sub(v_c,mul(v_a,v_b))}.`),numeric("Vyřeš rovnici. Zapiš hodnotu x.",v_x,`Od obou stran odečti 3x a přičti ${sub(mul(v_a,v_b),v_c)}. Vyjde ${solveLinear(v_a-3,v_x)}`));
},
function exam_math_brackets_on_both_sides(r) {
  let v_a,v_b,v_c,v_d,v_offset,v_value,v_x;
  v_x=r.randint((-10),10);
  v_a=r.randint(3,10);
  v_b=r.randint(2,12);
  v_c=r.choice(Array.from(range(1,v_a).filter(v_value=>(v_value!==sub(v_a,2))).map(v_value=>v_value)));
  v_d=r.randint(2,11);
  v_offset=sub(sub(mul(v_a,add(v_x,v_b)),mul(2,v_x)),mul(v_c,sub(v_x,v_d)));
  return numeric(`Vyřeš rovnici ${v_a}(x + ${v_b}) − 2x = ${v_c===1?"":v_c}(x − ${v_d})${signedConstant(v_offset)}.`,v_x,`Roznásob závorky a sluč členy. Členy s x převeď vlevo a čísla bez x vpravo. Vyjde ${solveLinear(v_a-2-v_c,v_x)}`);
},
function challenge_equations(r) {
  let v_a,v_b,v_c,v_d,v_e,v_i,v_right,v_value,v_x;
  [v_x,v_a,v_b,v_d]=[r.randint((-12),12),r.randint(2,9),r.randint(2,9),r.randint(2,7)];
  if (r.choice([true,false])) {
    v_c=r.choice(Array.from(range(2,10).filter(v_i=>(v_i!==v_a)).map(v_i=>v_i)));
    v_value=sub(mul(v_a,add(v_x,v_b)),mul(v_c,sub(v_x,v_d)));
    return numeric(`Vyřeš rovnici ${v_a}(x + ${v_b}) − ${v_c}(x − ${v_d}) = ${v_value}.`,v_x,`Po roznásobení vyjde ${v_a}x + ${mul(v_a,v_b)} − ${v_c}x + ${mul(v_c,v_d)} = ${v_value}. Po sloučení a odečtení ${add(mul(v_a,v_b),mul(v_c,v_d))} dostaneš ${solveLinear(v_a-v_c,v_x)}`);
  }
  v_e=r.randint(1,8);
  v_right=add(mul(add(v_a,mul(v_d,v_e)),v_x),v_b);
  return numeric(`Vyřeš rovnici (${v_a}x + ${v_b})/${v_d} + ${v_e}x = ${v_right}/${v_d}.`,v_x,`Vynásob rovnici číslem ${v_d}. Vyjde ${v_a}x + ${v_b} + ${mul(v_d,v_e)}x = ${v_right}. Odečti ${v_b} a sluč členy s x. Z rovnice ${add(v_a,mul(v_d,v_e))}x = ${sub(v_right,v_b)} už stačí vydělit obě strany číslem ${add(v_a,mul(v_d,v_e))}.`);
},
function mixed_math_denominator_equation(r) {
  let v_a,v_b,v_d,v_e,v_target,v_x;
  v_x=r.randint((-12),12);
  [v_a,v_b]=r.sample(range(2,10),2);
  [v_d,v_e]=r.sample(range(2,9),2);
  v_target=add(F(add(v_x,v_a),v_d),F(sub(v_x,v_b),v_e));
  return numeric(`Vyřeš rovnici (x + ${v_a})/${v_d} + (x − ${v_b})/${v_e} = ${String(v_target)}.`,v_x,`Vynásob rovnici číslem ${lcm(v_d,v_e)}. Vyjde ${floorDiv(lcm(v_d,v_e),v_d)}(x + ${v_a}) + ${floorDiv(lcm(v_d,v_e),v_e)}(x − ${v_b}) = ${mul(v_target,lcm(v_d,v_e))}. Roznásob a převeď čísla doprava. Dostaneš ${add(floorDiv(lcm(v_d,v_e),v_d),floorDiv(lcm(v_d,v_e),v_e))}x = ${mul(add(floorDiv(lcm(v_d,v_e),v_d),floorDiv(lcm(v_d,v_e),v_e)),v_x)}.`);
}],
"systems":[function questions_systems(r) {
  let v_a,v_x,v_y;
  [v_x,v_y,v_a]=[r.randint((-10),14),r.randint((-10),14),r.randint(2,8)];
  return numeric(`V soustavě x + y = ${add(v_x,v_y)} a ${v_a}x + y = ${add(mul(v_a,v_x),v_y)} vypočti x.`,v_x,`Odečti první rovnici od druhé. Získáš ${sub(v_a,1)}x = ${mul(sub(v_a,1),v_x)}.`);
},
function math_workbooks_theater(r) {
  let v_adult,v_adults,v_student,v_students;
  [v_adults,v_students]=[r.randint(8,36),r.randint(12,42)];
  [v_adult,v_student]=[r.randrange(120,241,10),r.randrange(60,111,10)];
  return task(`Na představení se prodalo ${add(v_adults,v_students)} vstupenek. Dospělí platili ${v_adult} Kč a žáci ${v_student} Kč. Pokladna přijala celkem ${add(mul(v_adults,v_adult),mul(v_students,v_student))} Kč.`,numeric("Kolik korun by pokladna přijala, kdyby se všechny vstupenky prodaly za žákovskou cenu?",mul(add(v_adults,v_students),v_student),`Vynásob ${add(v_adults,v_students)} cenou ${v_student} Kč.`),numeric("Kolik vstupenek si koupili žáci?",v_students,`Rozdíl tržeb je ${mul(v_adults,sub(v_adult,v_student))} Kč. Jedna vstupenka pro dospělého přidá ${sub(v_adult,v_student)} Kč, takže bylo ${v_adults} dospělých. Odečti je od celkového počtu.`));
},
function exam_math_tickets(r) {
  let v_adult,v_child,v_full,v_half,v_total;
  [v_adult,v_child]=[r.randint(9,25),r.randint(8,24)];
  [v_full,v_half]=[r.choice([120,150,180,210]),r.choice([60,70,80,90])];
  v_total=add(mul(v_adult,v_full),mul(v_child,v_half));
  return numeric(`Skupina ${add(v_adult,v_child)} lidí zaplatila na vstupném ${v_total} Kč. Dospělí platí ${v_full} Kč a děti ${v_half} Kč. Kolik dětí by muselo odejít, aby byl počet dětí a dospělých stejný? Pokud je dětí méně, kolik by jich muselo přibýt? Uveď jen počet dětí.`,abs(sub(v_child,v_adult)),`Kdyby všichni platili dětskou cenu, vyšlo by ${mul(add(v_adult,v_child),v_half)} Kč. Rozdíl ${mul(v_adult,sub(v_full,v_half))} Kč vyděl ${sub(v_full,v_half)} Kč, dostaneš ${v_adult} dospělých. Dětí je ${v_child}.`);
},
function challenge_systems(r) {
  let v_a,v_b;
  [v_a,v_b]=[r.randint(3,25),r.randint(3,28)];
  return numeric(`Ve stojanu je dohromady ${add(v_a,v_b)} jízdních kol a tříkolek. Všechna tato vozidla mají dohromady ${add(mul(2,v_a),mul(3,v_b))} kol. Kolik je tříkolek?`,v_b,`Označ kola x a tříkolky y. Rovnice jsou x + y = ${add(v_a,v_b)} a 2x + 3y = ${add(mul(2,v_a),mul(3,v_b))}. Odečti dvojnásobek první rovnice.`);
},
function mixed_math_double_price(r) {
  let v_a,v_b,v_d,v_pad,v_pencil;
  [v_pencil,v_pad]=r.sample(range(6,25),2);
  [v_a,v_b,v_d]=[r.randint(2,7),r.randint(2,7),r.randint(1,5)];
  return numeric(`Za ${v_a} tužek a ${v_b} bloků zaplatíš ${add(mul(v_a,v_pencil),mul(v_b,v_pad))} Kč. Za ${add(v_a,v_d)} stejných tužek a ${v_b} stejných bloků zaplatíš ${add(mul(add(v_a,v_d),v_pencil),mul(v_b,v_pad))} Kč. Kolik Kč stojí jedna tužka?`,v_pencil,`Bloky stojí v obou nákupech stejně. Rozdíl ceny představuje ${v_d} tužek.`);
}],
"inequalities":[function questions_inequalities(r) {
  let v_a,v_k,v_x;
  v_x=r.randint((-9),12);
  v_a=r.randint(2,9);
  v_k=r.randint(2,15);
  return choice(`Vyber řešení nerovnice −${v_a}x + ${v_k} < ${sub(v_k,mul(v_a,v_x))}.`,`x > ${v_x}`,"Po odečtení konstanty dělíš záporným číslem, proto směr nerovnosti obrátíš.",`x < ${v_x}`,`x ≥ ${v_x}`,`x ≤ ${v_x}`,{source_label:"Lineární vztahy · CERMAT",source_url:MAT_SPEC});
},
function math_workbooks_workshops(r) {
  let v_deposit,v_fee,v_fixed,v_saving,v_x;
  v_x=r.randint(7,28);
  [v_fee,v_saving]=[r.randint(25,75),r.randint(6,20)];
  v_deposit=r.randint(1,v_saving);
  v_fixed=sub(mul(v_x,v_saving),v_deposit);
  return task(`Dílna A vybírá ${v_fee} Kč za osobu. Dílna B účtuje jednorázově ${v_fixed} Kč za skupinu a ${sub(v_fee,v_saving)} Kč za osobu.`,numeric("Pro kolik osob je cena dílny B poprvé přísně nižší než cena dílny A?",v_x,`Dílna B ušetří ${v_saving} Kč na osobu. Celková úspora na osobách musí být větší než ${v_fixed} Kč.`),numeric(`O kolik Kč je dílna B levnější pro ${add(v_x,3)} osob?`,sub(mul(add(v_x,3),v_saving),v_fixed),`Vynásob úsporu ${v_saving} Kč počtem osob a odečti jednorázový příplatek ${v_fixed} Kč.`));
},
function exam_math_budget(r) {
  let v_cash,v_limit,v_low,v_start,v_unit;
  v_low=r.randint(6,16);
  [v_start,v_unit,v_cash]=[r.randint(15,35),r.randint(10,22),r.randint(130,250)];
  v_limit=min(v_low,floorDiv(sub(v_cash,v_start),v_unit));
  return numeric(`Za dopravu dáš ${v_start} Kč a za každou vstupenku ${v_unit} Kč. Máš ${v_cash} Kč. K dispozici zbývá ${v_low} vstupenek. Kolik jich můžeš koupit nejvýše?`,v_limit,`Z peněz po dopravě zaplatíš nejvýš ${floorDiv(sub(v_cash,v_start),v_unit)} vstupenek. Zároveň je k dispozici jen ${v_low}.`);
},
function challenge_inequalities(r) {
  let v_a,v_b,v_c,v_right,v_x;
  [v_a,v_b,v_c,v_x]=[r.randint(2,9),r.randint(3,16),r.randint(2,12),r.randint((-10),14)];
  v_right=sub(v_b,mul(add(v_a,v_c),v_x));
  return choice(`Vyřeš nerovnici ${v_b} − ${v_a}x ≤ ${v_c}x + (${v_right}).`,`x ≥ ${v_x}`,`Odečti ${v_c}x a poté ${v_b}. Dostaneš −${add(v_a,v_c)}x ≤ ${sub(v_right,v_b)}. Při dělení číslem −${add(v_a,v_c)} otoč znaménko nerovnosti.`,`x > ${v_x}`,`x ≤ ${v_x}`,`x < ${v_x}`,{source_label:"Lineární vztahy · CERMAT",source_url:MAT_SPEC});
},
function mixed_math_budget_limit(r) {
  let v_allowed,v_budget,v_reservation,v_ticket;
  [v_ticket,v_reservation,v_allowed]=[r.randint(12,25),r.randint(5,24),r.randint(4,20)];
  v_budget=add(add(mul(v_ticket,v_allowed),v_reservation),r.randrange(v_ticket));
  return numeric(`Za vstupenku se platí ${v_ticket} Kč a za rezervaci skupiny jednorázově ${v_reservation} Kč. Skupina má rozpočet nejvýše ${v_budget} Kč. Kolik vstupenek může koupit nejvýš?`,v_allowed,`Zapiš ${v_ticket}x + ${v_reservation} ≤ ${v_budget}. Po vyřešení vezmi největší celé číslo, které nerovnosti vyhovuje.`);
}],
"algebra":[function questions_algebra(r) {
  let v_a,v_b,v_c;
  [v_a,v_b,v_c]=[r.randint(2,14),r.randint(2,12),r.randint(2,12)];
  if (r.choice([true,false])) {
    return numeric(`Jaký je koeficient u x v rozvinutém výrazu (${v_a}x + ${v_b})²?`,mul(mul(2,v_a),v_b),`Prostřední člen rozvoje je 2 · ${v_a}x · ${v_b} = ${mul(mul(2,v_a),v_b)}x.`);
  }
  return numeric(`Zjisti hodnotu výrazu ${v_a}x² − ${v_b}x pro x = ${v_c}.`,sub(mul(mul(v_a,v_c),v_c),mul(v_b,v_c)),`Dosaď ${v_c} za x. Mocninu spočítej před násobením.`);
},
function math_workbooks_squares(r) {
  let v_a,v_b,v_x;
  [v_a,v_b,v_x]=[r.randint(2,6),r.randint(2,7),r.randint(3,10)];
  return task(`Dva čtverce mají délky stran (x + ${v_a}) cm a (x + ${add(v_a,v_b)}) cm. Rozdíl jejich obsahů lze zapsat ve tvaru kx + m, kde k a m jsou nezáporná celá čísla.`,numeric("Urči koeficient k.",mul(2,v_b),`Po rozvinutí druhých mocnin se členy x² zruší a zůstane ${mul(2,add(v_a,v_b))}x − ${mul(2,v_a)}x.`),numeric(`O kolik cm² se liší obsahy, když x = ${v_x}?`,sub(pow(add(add(v_x,v_a),v_b),2),pow(add(v_x,v_a),2)),`Dosazením vzniknou strany ${add(add(v_x,v_a),v_b)} cm a ${add(v_x,v_a)} cm. Odečti jejich druhé mocniny.`));
},
function exam_math_compare_polynomials(r) {
  let v_a,v_b;
  [v_a,v_b]=[r.randint(2,9),r.randint(2,9)];
  return numeric(`Pro jakou hodnotu x jsou si rovny výrazy (x + ${v_a})² a x² + ${mul(v_b,v_b)}?`,F(sub(mul(v_b,v_b),mul(v_a,v_a)),mul(2,v_a)),`První výraz rozepiš na x² + ${mul(2,v_a)}x + ${mul(v_a,v_a)}. Členy x² se odečtou. Zbývá ${mul(2,v_a)}x = ${sub(mul(v_b,v_b),mul(v_a,v_a))}.`);
},
function challenge_algebra(r) {
  let v__,v_a,v_b,v_c,v_d;
  [v_a,v_b,v_c,v_d]=range(4).map(v__=>r.randint(2,12));
  return numeric(`Zjednoduš (${v_a}x + ${v_b})² − (${v_c}x − ${v_d})². Jaký je koeficient u x?`,add(mul(mul(2,v_a),v_b),mul(mul(2,v_c),v_d)),`V první závorce je člen ${mul(mul(2,v_a),v_b)}x. Ve druhé je −${mul(mul(2,v_c),v_d)}x. Druhý výraz se odečítá.`);
},
function mixed_math_expansion(r) {
  let v__,v_a,v_b,v_c,v_d;
  [v_a,v_b,v_c,v_d]=range(4).map(v__=>r.randint(2,18));
  return numeric(`Roznásob (${v_a}x − ${v_b})(${v_c}x + ${v_d}) a sečti podobné členy. Jaký koeficient je u x?`,sub(mul(v_a,v_d),mul(v_b,v_c)),`Ke členu s x přispívají součiny ${v_a}x · ${v_d} a (−${v_b}) · ${v_c}x.`);
}],
"word_problems":[function questions_word_problems(r) {
  let v_adult,v_adults,v_child,v_seats,v_total;
  v_seats=r.randint(10,30);
  v_adults=r.randint(1,sub(v_seats,1));
  [v_child,v_adult]=[mul(r.randint(3,9),10),mul(r.randint(10,18),10)];
  v_total=add(mul(v_adults,v_adult),mul(sub(v_seats,v_adults),v_child));
  return numeric(`Prodalo se ${v_seats} lístků. Dospělý platí ${v_adult} Kč a dítě ${v_child} Kč. Celková tržba byla ${v_total} Kč. Kolik bylo dospělých?`,v_adults,`Označ dospělé x. Sestav ${v_adult}x + ${v_child}(${v_seats} − x) = ${v_total} a vyřeš rovnici.`);
},
function math_workbooks_trip(r) {
  let v_fixed,v_k;
  [v_k,v_fixed]=[r.randint(7,15),r.randint(3,9)];
  return task(`Do poledne pořadatelé ušli přesně třetinu trasy. Od poledne do 15 hodin ušli dalších ${v_fixed} km. V tu chvíli jim do cíle zbývalo ${sub(mul(2,v_k),v_fixed)} km.`,numeric("Kolik km pořadatelům zbývalo hned v poledne?",mul(2,v_k),`K odpolednímu zbytku přičti ještě ${v_fixed} km.`),numeric("Kolik km měřila celá trasa?",mul(3,v_k),`V poledne zbývaly dvě třetiny trasy, tedy ${mul(2,v_k)} km. Jedna třetina je ${v_k} km.`));
},
function exam_math_planned_route(r) {
  let v_first,v_last;
  [v_first,v_last]=[r.randint(7,15),r.randint(3,10)];
  return numeric(`První den cyklista ujel třetinu plánované trasy a ještě ${v_first} km. Druhý den ujel polovinu zbytku. Třetí den mu zbývalo ${v_last} km. Kolik km měřila celá trasa?`,F(mul(3,add(mul(2,v_last),v_first)),2),`Po prvním dni zbývalo ${mul(2,v_last)} km. Přičti ${v_first} km a dostaneš dvě třetiny celé trasy. Odtud urči celou délku.`);
},
function challenge_word_problems(r) {
  let v_a,v_amount,v_b,v_c;
  [v_a,v_b,v_c]=[r.randint(3,40),r.randint(2,9),r.randint(3,20)];
  v_amount=add(mul(v_a,v_b),v_c);
  return numeric(`Do ${v_b} stejných krabic se vejde určitý počet knížek. Když je plně zaplníme, ${v_c} knih zbyde. Celkem jich máme ${v_amount}. Kolik knih se vejde do tří takových krabic?`,mul(v_a,3),`Po odečtení ${v_c} zbývá ${mul(v_a,v_b)} knih. Do jedné krabice se vejde ${mul(v_a,v_b)} : ${v_b} = ${v_a} knih.`);
},
function mixed_math_ages(r) {
  let v_current,v_offset,v_older,v_times;
  v_current=r.randint(7,16);
  v_offset=r.randint(4,11);
  v_times=r.randint(2,4);
  v_older=sub(mul(add(v_current,v_offset),v_times),v_offset);
  return numeric(`Staršímu z dvojice je ${v_older} let. Za ${v_offset} let bude jeho věk přesně ${v_times}násobkem věku mladšího. Kolik let je dnes mladšímu?`,v_current,`Za ${v_offset} let bude staršímu ${add(v_older,v_offset)} let. Vyděl ${v_times} a odečti ${v_offset}.`);
}],
"proportion":[function questions_proportion(r) {
  let v_a,v_b,v_c;
  [v_a,v_b]=[r.randint(2,9),r.randint(2,8)];
  v_c=r.randint(2,9);
  if (r.choice([true,false])) {
    return numeric(`${v_a} stejných sešitů stojí ${mul(mul(v_a,v_b),10)} Kč. Kolik Kč stojí ${v_c} sešitů?`,mul(mul(v_c,v_b),10),`Jeden sešit stojí ${mul(v_b,10)} Kč. Cenu vynásob počtem sešitů.`);
  }
  return numeric(`${v_a} stejně rychlých strojů dokončí práci za ${v_b} hodin. Za kolik hodin ji zvládne ${v_c} strojů?`,F(mul(v_a,v_b),v_c),"Počet strojohodin je stálý. Vynásob původní počet strojů časem a vyděl novým počtem strojů.");
},
function math_workbooks_printers(r) {
  let v_extra,v_first,v_goal,v_old,v_rate,v_second;
  [v_rate,v_old,v_extra]=[r.randint(2,12),r.randint(2,6),r.randint(1,5)];
  [v_first,v_second]=[r.randint(3,16),r.randint(2,14)];
  v_goal=mul(v_rate,add(mul(v_old,v_first),mul(add(v_old,v_extra),v_second)));
  return task(`Zakázka obsahuje ${v_goal} stejných letáků. Zpočátku ji tiskly shodné tiskárny v počtu ${v_old}. Každá za minutu vytiskne ${v_rate} letáků. Po ${v_first} minutách se počet tiskáren zvýšil o ${v_extra}.`,numeric("Kolik letáků ještě zbývalo v okamžiku připojení dalších tiskáren?",mul(mul(v_rate,add(v_old,v_extra)),v_second),`Nejprve se vytisklo ${v_old} · ${v_rate} · ${v_first} = ${mul(mul(v_old,v_rate),v_first)} letáků.`),numeric("Za kolik minut od zahájení tisku byla zakázka dokončena?",add(v_first,v_second),`Po připojení se tiskne ${mul(add(v_old,v_extra),v_rate)} letáků za minutu. Přičti dobu potřebnou na zbytek k prvním ${v_first} minutám.`));
},
function exam_math_combined_pumps(r) {
  let v_a,v_b;
  [v_a,v_b]=r.sample([6,8,9,10,12,15,18,20],2);
  return numeric(`První čerpadlo naplní prázdnou nádrž za ${v_a} hodin, druhé za ${v_b} hodin. Pracují stálou rychlostí. Za kolik hodin ji naplní společně, jestliže je nádrž na začátku plná z jedné třetiny?`,divide(F(2,3),add(F(1,v_a),F(1,v_b))),`Za hodinu dodají dohromady 1/${v_a} + 1/${v_b} nádrže. Naplnit musí zbývající dvě třetiny, proto je vyděl společným hodinovým výkonem.`);
},
function challenge_proportion(r) {
  let v_departed,v_elapsed,v_hrs,v_team;
  v_team=r.randint(2,8);
  v_hrs=r.randint(3,12);
  v_departed=r.randint(1,sub(v_team,1));
  v_elapsed=r.randint(1,sub(v_hrs,1));
  return numeric(`Skupina brigádníků o ${v_team} členech by práci dokončila za ${v_hrs} h. Všichni pracují stejně rychle. Po ${v_elapsed} h se počet členů snížil o ${v_departed}. Kolik dalších hodin je potřeba na dokončení práce?`,F(mul(sub(v_hrs,v_elapsed),v_team),sub(v_team,v_departed)),`Po odchodu zbývá ${mul(sub(v_hrs,v_elapsed),v_team)} člověkohodin. Vyděl je počtem zbývajících pracovníků (${sub(v_team,v_departed)}).`);
},
function mixed_math_recipe(r) {
  let v_need,v_served,v_spare,v_target;
  v_served=r.choice([4,5,6,8,10]);
  v_need=mul(r.randint(7,35),v_served);
  [v_target,v_spare]=[r.randint(11,45),r.randint(1,8)];
  return numeric(`Na ${v_served} porcí je potřeba ${v_need} g mouky. Chystáš ${v_target} porcí a potřebuješ ještě ${v_spare} porcí do rezervy. Kolik gramů mouky potřebuješ?`,floorDiv(mul(v_need,add(v_target,v_spare)),v_served),"Spočítej mouku na jednu porci a vynásob celkovým počtem porcí.");
}],
"statistics":[function questions_statistics(r) {
  let v__,v_count,v_v;
  v_count=r.randint(3,6);
  v_v=[r.randint(2,20)];
  for (v__ of range(sub(v_count,1))) {
    v_v.push(r.randint(v_v.at((-1)),20));
  }
  return numeric(`Hodnoty měření: ${v_v.map(String).join(", ")}. Vypočti aritmetický průměr.`,F(sum(v_v),len(v_v)),`Součet hodnot je ${sum(v_v)}. Vyděl ho počtem hodnot (${len(v_v)}).`);
},
function math_workbooks_score(r) {
  let v_a,v_added,v_b,v_mid,v_step,v_values;
  [v_a,v_b,v_mid,v_step]=[r.randint(4,7),r.randint(6,9),r.randint(10,13),r.randint(1,3)];
  v_values=[v_a,v_b,v_mid,add(v_mid,v_step),add(v_mid,mul(2,v_step))];
  v_added=r.randint(16,20);
  return task(`Pět týdnů žáci nasbírali postupně ${v_values.map(String).join(", ")} bodů. V šestém týdnu nasbírali ${v_added} bodů.`,numeric("Vypočítej průměr za prvních pět týdnů.",F(sum(v_values),5),`Sečti prvních pět hodnot (${sum(v_values)}) a vyděl pěti.`),numeric("Vypočítej průměr za všech šest týdnů.",F(add(sum(v_values),v_added),6),`Přičti k původnímu součtu nových ${v_added} bodů a vyděl šesti.`));
},
function exam_math_update_average(r) {
  let v_added,v_mean,v_n,v_removed;
  [v_n,v_mean,v_removed,v_added]=[r.randint(5,15),r.randint(20,45),r.randint(12,35),r.randint(18,46)];
  return numeric(`Průměr z ${v_n} výsledků je ${v_mean} bodů. Výsledek ${v_removed} bodů byl chybný a vyřadíme ho. Přidáme dva nové výsledky, ${v_added} a ${add(v_added,3)} bodů. Spočítej nový průměr.`,F(add(add(sub(mul(v_n,v_mean),v_removed),mul(2,v_added)),3),add(v_n,1)),`Původní součet je ${mul(v_n,v_mean)}. Odečti ${v_removed}, přičti ${v_added} a ${add(v_added,3)}. Nový počet výsledků je ${add(v_n,1)}.`);
},
function challenge_statistics(r) {
  let v__,v_avg,v_item,v_stamp,v_vals;
  v_vals=range(4).map(v__=>r.randint(5,14));
  v_item=r.randint(5,14);
  v_avg=F(add(sum(v_vals),v_item),5);
  v_stamp=`${Number(Number(v_avg)).toFixed(1)}`.replaceAll(".",",");
  return numeric(`Průměrný počet bodů pěti týmů je ${v_stamp}. Čtyři týmy získaly postupně ${v_vals.map(String).join(", ")} bodů. Kolik bodů získal pátý?`,v_item,`Pět týmů dohromady získalo ${add(sum(v_vals),v_item)} bodů. Odečti čtyři známé výsledky.`);
},
function mixed_math_weighted_average(r) {
  let v__,v_a,v_b,v_c,v_high,v_low,v_middle;
  [v_a,v_b,v_c]=range(3).map(v__=>r.randint(2,7));
  [v_low,v_middle,v_high]=r.sample(range(2,11),3);
  return numeric(`V soutěži se hodnotily tři skupiny po ${v_a}, ${v_b} a ${v_c} hráčích. Každý hráč z první skupiny získal ${v_low} bodů, z druhé ${v_middle} a ze třetí ${v_high}. Jaký byl průměrný počet bodů na hráče?`,F(add(add(mul(v_a,v_low),mul(v_b,v_middle)),mul(v_c,v_high)),add(add(v_a,v_b),v_c)),`Celkový počet bodů je ${v_a} · ${v_low} + ${v_b} · ${v_middle} + ${v_c} · ${v_high} = ${add(add(mul(v_a,v_low),mul(v_b,v_middle)),mul(v_c,v_high))}. Vyděl počtem všech hráčů, tedy ${add(add(v_a,v_b),v_c)}.`);
}],
"graphs":[function questions_graphs(r) {
  let v_i,v_j,v_values;
  v_values=Array.from(r.sample(range(1,10),5));
  [v_i,v_j]=sorted(r.sample(range(5),2));
  return numeric(`Od hodnoty pro den ${add(v_j,1)} odečti hodnotu pro den ${add(v_i,1)}.`,sub(v_values.at(v_j),v_values.at(v_i)),`Pro den ${add(v_j,1)} je hodnota ${v_values.at(v_j)}, pro den ${add(v_i,1)} je ${v_values.at(v_i)}.`,{graph:v_values});
},
function math_workbooks_graph_week(r) {
  let v_values;
  v_values=Array.from(r.sample(range(1,11),5));
  return task("Graf zachycuje počet vypůjčených kol za pět dnů.",numeric("Vypočítej nezáporný rozdíl počtu kol za první dva dny a za poslední dva dny.",abs(sub(sum(v_values.slice(0,2)),sum(v_values.slice((-2))))),`První dva dny: ${sum(v_values.slice(0,2))}. Poslední dva dny: ${sum(v_values.slice((-2)))}.`),numeric("Jakou část všech výpůjček tvořily výpůjčky v nejvytíženějším dni? Zapiš zlomek.",F(max(v_values),sum(v_values)),`V nejvytíženějším dni bylo ${max(v_values)} výpůjček z celkových ${sum(v_values)}.`),{graph:v_values});
},
function exam_math_recover_bar(r) {
  let v_added,v_values;
  v_values=Array.from(r.sample(range(1,10),5));
  v_added=r.randint(2,7);
  return numeric(`Graf ukazuje pět pozorování. Hodnota z druhého dne byla později zvýšena o ${v_added} bodů. Od nového průměru všech dnů odečti původní průměr posledních tří dnů.`,sub(F(add(sum(v_values),v_added),5),F(sum(v_values.slice(2)),3)),`Nový součet všech hodnot je ${add(sum(v_values),v_added)}. Součet posledních tří hodnot je ${sum(v_values.slice(2))}. Odečti druhý průměr od prvního.`,{graph:v_values});
},
function challenge_graphs(r) {
  let v_i,v_j,v_total,v_values;
  v_values=Array.from(r.sample(range(1,10),5));
  [v_i,v_j]=sorted(r.sample(range(5),2));
  v_total=sum(v_values.slice(v_i,add(v_j,1)));
  return numeric(`Podle grafu zjisti průměr hodnot od dne ${add(v_i,1)} do dne ${add(v_j,1)} včetně.`,F(v_total,add(sub(v_j,v_i),1)),`Součet v daném období je ${v_total}. Dělíš počtem zahrnutých dnů.`,{graph:v_values});
},
function mixed_math_graph_threshold(r) {
  let v_line,v_v,v_values;
  v_values=Array.from(r.sample(range(1,10),5));
  v_line=r.randint(2,8);
  return numeric(`Sečti hodnoty ze všech dnů, ve kterých údaj v grafu přesahuje číslo ${v_line}.`,sum(v_values.filter(v_v=>(v_v>v_line)).map(v_v=>v_v)),`Z grafu ber jen sloupce vyšší než ${v_line}. Sloupce přesně na hranici do součtu nepatří.`,{graph:v_values});
}],
"sequences":[function questions_sequences(r) {
  let v_a,v_b,v_i,v_n,v_values;
  [v_a,v_b,v_n]=[r.randint((-8),18),r.choice([(-6),(-5),(-3),2,4,7]),r.randint(6,23)];
  v_values=range(4).map(v_i=>String(add(v_a,mul(v_i,v_b)))).join(", ");
  return numeric(`Posloupnost má stálý rozdíl. Začíná ${v_values}, … Kolik je ${v_n}. člen?`,add(v_a,mul(sub(v_n,1),v_b)),`Rozdíl je ${v_b}. Od prvního ke ${v_n}. členu ho použiješ ${sub(v_n,1)}krát.`);
},
function math_workbooks_seedlings(r) {
  let v_first,v_n,v_step;
  [v_first,v_step,v_n]=[r.randint(8,15),r.randint(2,4),r.randint(7,12)];
  return task(`Zahradníci vysazují sazenice do ${v_n} řádků. V prvním je ${v_first} sazenic, v každém dalším o ${v_step} víc než v předchozím.`,numeric("Kolik sazenic je v předposledním řádku?",add(v_first,mul(sub(v_n,2),v_step)),`Předposlední je řádek číslo ${sub(v_n,1)}, proto přičti ${v_step} celkem ${sub(v_n,2)}krát.`),numeric("Kolik sazenic je celkem v posledních třech řádcích?",mul(3,add(v_first,mul(sub(v_n,2),v_step))),"Sousední řádky se od předposledního liší o stejný počet v opačných směrech. Součet je trojnásobek prostředního."));
},
function exam_math_seats(r) {
  let v_a,v_b,v_i,v_m,v_n;
  [v_a,v_b]=[r.randint(13,25),r.randint(2,5)];
  v_m=r.randint(9,16);
  v_n=r.randint(2,5);
  return numeric(`První řada má ${v_a} sedadel, každá další o ${v_b} víc. Kolik sedadel dohromady připadá na posledních ${v_n} řad, jestliže je řad celkem ${v_m}?`,sum(range(sub(v_m,v_n),v_m).map(v_i=>add(v_a,mul(v_i,v_b)))),`První z těchto řad je ${add(sub(v_m,v_n),1)}. Má ${add(v_a,mul(sub(v_m,v_n),v_b))} sedadel. Poslední má ${add(v_a,mul(sub(v_m,1),v_b))}. Sečti ${v_n} členů.`);
},
function challenge_sequences(r) {
  let v_a,v_b,v_i,v_k,v_n,v_total,v_values;
  [v_a,v_b,v_k,v_n]=[r.randint(2,14),r.randint(2,8),r.randint(3,6),r.randint(7,18)];
  v_values=range(4).map(v_i=>String(add(v_a,mul(v_i,v_b)))).join(", ");
  v_total=sub(floorDiv(mul(v_n,add(mul(2,v_a),mul(sub(v_n,1),v_b))),2),floorDiv(mul(v_k,add(mul(2,v_a),mul(sub(v_k,1),v_b))),2));
  return numeric(`Posloupnost začíná ${v_values}, … Rozdíl mezi sousedními členy je stálý. Spočítej součet od ${add(v_k,1)}. po ${v_n}. člen včetně.`,v_total,`První člen úseku je ${add(v_a,mul(v_k,v_b))}, poslední ${add(v_a,mul(sub(v_n,1),v_b))}. Jejich průměr vynásob počtem členů, tedy (${add(v_a,mul(v_k,v_b))} + ${add(v_a,mul(sub(v_n,1),v_b))}) · ${sub(v_n,v_k)} / 2.`);
},
function mixed_math_building_rows(r) {
  let v_first,v_increment,v_last,v_rows;
  [v_first,v_increment]=[r.randint(2,20),r.randint(2,9)];
  v_rows=r.randint(5,26);
  v_last=add(v_first,mul(sub(v_rows,1),v_increment));
  return numeric(`V první řadě hlediště je ${v_first} sedadel. Každá další řada má o ${v_increment} sedadel víc. Kolik sedadel je dohromady v prvních ${v_rows} řadách?`,F(mul(v_rows,add(v_first,v_last)),2),`Poslední řada má ${v_last} sedadel. Průměr počtu sedadel v řadě je průměr prvního a posledního členu.`);
}],
"logic":[function questions_logic(r) {
  let v_a,v_b,v_c,v_z;
  [v_a,v_b,v_c]=[r.randint(2,9),r.randint(2,9),r.randint(2,9)];
  v_z=r.randint(1,sub(v_a,1));
  return numeric(`Na výběr je ${v_a} triček, ${v_b} kalhot a ${v_c} čepic. ${v_z} triček je špinavých a nelze je použít. Kolik různých trojic lze sestavit?`,mul(mul(sub(v_a,v_z),v_b),v_c),`Lze použít ${sub(v_a,v_z)} triček. Počty možností pro jednotlivé kusy vynásob.`);
},
function math_workbooks_club_choices(r) {
  let v__,v_both,v_neither,v_only_a,v_only_b,v_total;
  [v_only_a,v_only_b,v_both,v_neither]=range(4).map(v__=>r.randint(3,10));
  v_total=add(add(add(v_only_a,v_only_b),v_both),v_neither);
  return task(`Z ${v_total} žáků si ${add(v_only_a,v_both)} zvolilo šachy a ${add(v_only_b,v_both)} keramiku. Právě ${v_both} žáků si zvolilo oba kroužky.`,numeric("Kolik žáků si zvolilo právě jeden kroužek?",add(v_only_a,v_only_b),`Pouze šachy zvolilo ${v_only_a} žáků a pouze keramiku ${v_only_b}.`),numeric("Kolik žáků si nezvolilo ani jeden kroužek?",v_neither,`Alespoň jeden zvolilo ${add(add(v_only_a,v_only_b),v_both)} žáků. Odečti je od celku.`));
},
function exam_math_club(r) {
  let v_both,v_language,v_math,v_n;
  v_n=r.randint(25,36);
  v_math=r.randint(13,17);
  v_language=r.randint(12,16);
  v_both=r.randint(max(3,sub(add(v_math,v_language),v_n)),9);
  return numeric(`Ve třídě je ${v_n} žáků. Matematický kroužek navštěvuje ${v_math} z nich, jazykový ${v_language}. Oba kroužky navštěvuje ${v_both} žáků. Kolik žáků navštěvuje právě jeden z těchto kroužků?`,sub(add(v_math,v_language),mul(2,v_both)),`Jen matematický navštěvuje ${sub(v_math,v_both)}, jen jazykový ${sub(v_language,v_both)}. Sečti tyto dva počty.`);
},
function challenge_logic(r) {
  let v_colors,v_pieces;
  v_colors=r.randint(3,9);
  v_pieces=r.randint(2,6);
  return numeric(`V sáčku jsou kuličky v několika barvách. Počet barev je ${v_colors}, počet kuliček od každé barvy je ${v_pieces}. Kolik nejméně kuliček musíš naslepo vytáhnout, abys měl jistotu, že dvě mají stejnou barvu?`,add(v_colors,1),`Od každé barvy můžeš nejprve vytáhnout jednu kuličku. Další musí některou barvu zopakovat.`);
},
function mixed_math_numbered_codes(r) {
  let v_size,v_target;
  v_size=r.randint(4,9);
  v_target=r.randint(1,v_size);
  return numeric(`Kód tvoří tři různé číslice z množiny 1 až ${v_size}. První číslice nesmí být ${v_target}. Kolik kódů lze sestavit?`,mul(pow(sub(v_size,1),2),sub(v_size,2)),`Pro první a druhou číslici je vždy na výběr z ${sub(v_size,1)} číslic, pro třetí z ${sub(v_size,2)}.`);
}],
"angles":[function questions_angles(r) {
  let v_a,v_b;
  [v_a,v_b]=[r.randint(20,65),r.randint(20,75)];
  return numeric(`Dva vnitřní úhly trojúhelníku mají ${v_a}° a ${v_b}°. Kolik stupňů má třetí úhel?`,sub(sub(180,v_a),v_b),"Součet vnitřních úhlů trojúhelníku je 180°.");
},
function math_workbooks_triangle_angles(r) {
  let v_a,v_b;
  [v_a,v_b]=[r.randint(30,55),r.randint(57,78)];
  return task(`V trojúhelníku ABC má vnitřní úhel u A velikost ${v_a}°. Vnější úhel přilehlý k vnitřnímu úhlu u B měří ${sub(180,v_b)}°.`,numeric("Vypočítej velikost vnitřního úhlu u B ve stupních.",v_b,`Přilehlé úhly mají dohromady 180°.`),numeric("Vypočítej velikost vnitřního úhlu u C ve stupních.",sub(sub(180,v_a),v_b),`Součet vnitřních úhlů je 180°, proto odečti ${v_a}° a ${v_b}°.`));
},
function exam_math_apex(r) {
  let v_base,v_outer;
  v_base=r.randint(24,56);
  v_outer=sub(180,v_base);
  return numeric(`Rovnoramenný trojúhelník má u základny vnější úhel ${v_outer}°. Osa vrcholového úhlu ho rozdělí na dvě části. Kolik stupňů měří jedna část vrcholového úhlu?`,sub(90,v_base),`Vnitřní úhly u základny mají po ${v_base}°. U vrcholu zbývá ${sub(180,mul(2,v_base))}°. Osa rozdělí úhel napůl.`);
},
function challenge_angles(r) {
  let v_a,v_b,v_k,v_outer;
  [v_a,v_b]=[r.randint(2,8),r.randint(2,9)];
  v_k=r.randint(2,6);
  v_outer=mul(add(v_a,v_b),v_k);
  return numeric(`Vnější úhel u vrcholu C v trojúhelníku ABC má ${v_outer}°. Úhly u A a B jsou v poměru ${v_a} : ${v_b}. Kolik stupňů měří úhel u B?`,mul(v_b,v_k),`Nesousední vnitřní úhly sečtené dávají vnější ${v_outer}°. Jeden díl má ${v_k}°.`);
},
function mixed_math_isosceles(r) {
  let v_base;
  v_base=r.randint(22,75);
  return numeric(`Vnější úhel u vrcholu při základně rovnoramenného trojúhelníku měří ${sub(180,v_base)}°. Kolik stupňů měří vnitřní úhel mezi rameny?`,sub(180,mul(2,v_base)),`Vnitřní úhel při základně má ${v_base}°. Úhly při základně jsou stejně velké.`);
}],
"pythagoras":[function questions_pythagoras(r) {
  let v_a,v_b,v_c,v_k;
  [v_a,v_b,v_c]=r.choice([[3,4,5],[5,12,13],[8,15,17],[7,24,25]]);
  v_k=r.randint(1,12);
  [v_a,v_b,v_c]=[mul(v_a,v_k),mul(v_b,v_k),mul(v_c,v_k)];
  return numeric(`Pravoúhlý trojúhelník má odvěsny ${v_a} cm a ${v_b} cm. Urči délku přepony v cm.`,v_c,`Přepona je √(${v_a}² + ${v_b}²) = √${add(mul(v_a,v_a),mul(v_b,v_b))} = ${v_c} cm.`,{diagram:["triangle",v_a,v_b]});
},
function math_workbooks_courtyard(r) {
  let v_a,v_b,v_c,v_s;
  [v_a,v_b,v_c]=r.choice([[3,4,5],[5,12,13],[8,15,17]]);
  v_s=r.randint(2,7);
  return task(`Obdélníkové nádvoří má strany délky ${mul(v_a,v_s)} m a ${mul(v_b,v_s)} m. Mezi protilehlými rohy vede přímá cesta.`,numeric("Jak dlouhá je cesta v metrech?",mul(v_c,v_s),`Úhlopříčka měří √(${mul(v_a,v_s)}² + ${mul(v_b,v_s)}²) m.`),numeric("O kolik metrů je cesta kratší než trasa po dvou stranách nádvoří?",mul(sub(add(v_a,v_b),v_c),v_s),`Trasa podél stran měří ${mul(add(v_a,v_b),v_s)} m, přímo je to ${mul(v_c,v_s)} m.`),{diagram:["yard",mul(v_a,v_s),mul(v_b,v_s)]});
},
function exam_math_ladders(r) {
  let v_a,v_b,v_c,v_scale;
  [v_a,v_b,v_c]=r.choice([[3,4,5],[5,12,13],[7,24,25],[8,15,17]]);
  v_scale=r.randint(2,8);
  return numeric(`Žebřík délky ${mul(v_c,v_scale)} dm se opírá o svislou stěnu. Pata stojí ${mul(v_a,v_scale)} dm od stěny. Patu posuneme na vzdálenost ${mul(v_b,v_scale)} dm od stěny. O kolik dm klesne horní konec žebříku?`,mul(sub(v_b,v_a),v_scale),`Pythagorovou větou vyjde původní výška ${mul(v_b,v_scale)} dm a nová ${mul(v_a,v_scale)} dm. Odečti je.`);
},
function challenge_pythagoras(r) {
  let v_a,v_b,v_c,v_k;
  [v_a,v_b,v_c]=r.choice([[3,4,5],[5,12,13],[8,15,17]]);
  v_k=r.randint(1,12);
  [v_a,v_b,v_c]=[mul(v_a,v_k),mul(v_b,v_k),mul(v_c,v_k)];
  return numeric(`Nad kratší stranou obdélníku je sestrojen čtverec se stejnou délkou strany. Obdélník má delší stranu ${v_b} cm a úhlopříčku ${v_c} cm. Urči součet obsahů obou útvarů v cm².`,add(mul(v_a,v_b),mul(v_a,v_a)),`Z Pythagorovy věty je kratší strana √(${v_c}² − ${v_b}²) = ${v_a} cm. Obsahy jsou ${mul(v_a,v_b)} a ${mul(v_a,v_a)} cm².`);
},
function mixed_math_ladder(r) {
  let v_a,v_b,v_c,v_factor;
  [v_a,v_b,v_c]=r.choice([[3,4,5],[5,12,13],[8,15,17],[7,24,25],[20,21,29]]);
  v_factor=r.randint(1,11);
  return numeric(`Žebřík dlouhý ${mul(v_c,v_factor)} dm je opřený o svislou stěnu. Pata stojí ${mul(v_a,v_factor)} dm od stěny. O kolik dm je výška konce žebříku nad zemí větší než vzdálenost jeho paty od stěny?`,mul(sub(v_b,v_a),v_factor),`Výška je √(${mul(v_c,v_factor)}² − ${mul(v_a,v_factor)}²) = ${mul(v_b,v_factor)} dm. Odečti vzdálenost paty od stěny, tedy ${mul(v_a,v_factor)} dm.`,{diagram:["ladder",mul(v_a,v_factor),mul(v_c,v_factor)]});
}],
"similarity":[function questions_similarity(r) {
  let v_a,v_b,v_k;
  [v_a,v_b]=[r.randint(2,11),r.randint(2,9)];
  v_k=r.randint(2,8);
  return numeric(`U podobných trojúhelníků odpovídá straně ${v_a} cm strana ${mul(v_a,v_k)} cm. Kolik cm měří ve druhém trojúhelníku strana odpovídající straně ${v_b} cm?`,mul(v_b,v_k),`Druhý trojúhelník je ${v_k}krát větší v délkovém měřítku.`);
},
function math_workbooks_printed_plan(r) {
  let v_a,v_b,v_p,v_q,v_scale;
  [v_p,v_q]=r.choice([[2,3],[3,4],[3,5],[4,5]]);
  [v_a,v_b,v_scale]=[r.randint(3,7),r.randint(2,6),r.randint(2,4)];
  return task(`Obdélník na původním náčrtu má rozměry ${mul(mul(v_a,v_p),v_scale)} cm a ${mul(mul(v_b,v_p),v_scale)} cm. V novém náčrtu je délka strany odpovídající prvnímu uvedenému rozměru ${mul(mul(v_a,v_q),v_scale)} cm. Tvar zůstal stejný.`,numeric("Kolik cm měří druhá strana v novém náčrtu?",mul(mul(v_b,v_q),v_scale),`Délkové měřítko je ${v_q}/${v_p}; použij je na druhou stranu.`),numeric("Kolikrát je obsah na novém náčrtu větší? Zapiš zlomek.",F(mul(v_q,v_q),mul(v_p,v_p)),"Při zvětšení délek se v poměru obsahů projeví měřítko obou stran, tedy druhá mocnina měřítka."));
},
function exam_math_shadow(r) {
  let v_difference,v_large,v_small,v_stick;
  v_stick=r.randint(2,6);
  v_small=r.randint(4,8);
  v_large=r.randint(10,25);
  v_difference=r.randint(1,3);
  return numeric(`Svislá tyč měří ${v_stick} dm. Na vodorovném povrchu při prvním měření vrhala stín dlouhý ${v_small} dm. Stín svislého stromu měl ve stejný okamžik ${v_large} dm. Později byl stín stromu o ${v_difference} dm delší. Jak vysoký je strom v dm?`,F(mul(v_stick,v_large),v_small),`Délky stínů porovnej ve stejnou chvíli. Poměr výšek je ${v_large} : ${v_small}, výšku tyče tímto poměrem vynásob.`);
},
function challenge_similarity(r) {
  let v_a,v_k,v_x,v_y;
  [v_x,v_y,v_k]=[r.randint(2,20),r.randint(2,20),r.randint(2,5)];
  v_a=mul(v_x,v_y);
  return numeric(`Dva podobné obrazce mají odpovídající délky v poměru 1 : ${v_k}. Menší má obsah ${v_a} cm². O kolik cm² je obsah většího obrazce větší?`,mul(v_a,sub(mul(v_k,v_k),1)),`Obsahy jsou v poměru 1 : ${mul(v_k,v_k)}. Od ${mul(mul(v_a,v_k),v_k)} odečti ${v_a}.`);
},
function mixed_math_shadow(r) {
  let v_ref,v_shade,v_size;
  v_ref=r.randint(12,25);
  v_shade=r.randint(7,19);
  v_size=r.randint(22,55);
  return numeric(`Svislá tyč vysoká ${v_ref} dm vrhá na vodorovnou zem stín délky ${v_shade} dm. Ve stejnou chvíli měří na stejné rovině stín svislého stromu ${v_size} dm. Urči výšku stromu v dm.`,F(mul(v_ref,v_size),v_shade),"Výška a délka stínu mají u obou podobných trojúhelníků stejný poměr.");
}],
"plane_shapes":[function questions_plane_shapes(r) {
  let v_a,v_b,v_h;
  [v_a,v_b,v_h]=[r.randint(5,25),r.randint(2,4),r.randint(2,20)];
  if (r.choice([true,false])) {
    return numeric(`Lichoběžník má základny ${v_a} cm a ${v_b} cm, výšku ${v_h} cm. Urči obsah v cm².`,F(mul(add(v_a,v_b),v_h),2),"Sečti základny, vynásob výškou a vyděl dvěma.");
  }
  return numeric(`Obdélník má strany ${v_a} cm a ${v_h} cm. Urči jeho obvod v cm.`,mul(2,add(v_a,v_h)),"Sečti dvě sousední strany a výsledek zdvojnásob.");
},
function math_workbooks_garden_path(r) {
  let v_length,v_long_edge,v_planted,v_short_edge,v_width;
  [v_length,v_width]=[r.randint(24,55),r.randint(11,23)];
  [v_long_edge,v_short_edge]=[r.randint(1,5),r.randint(1,5)];
  v_planted=mul(sub(v_length,mul(2,v_short_edge)),sub(v_width,mul(2,v_long_edge)));
  return task(`Obdélníková zahrada má vnější rozměry ${v_length} m a ${v_width} m. Podél obou delších stran vede uvnitř pás široký ${v_long_edge} m. Podél obou kratších stran vede uvnitř pás široký ${v_short_edge} m. Zbytek zahrady je osázený.`,numeric("Jaký je obsah osázené části v m²?",v_planted,`Uvnitř zbude délka ${v_length} − 2 · ${v_short_edge} = ${sub(v_length,mul(2,v_short_edge))} m a šířka ${v_width} − 2 · ${v_long_edge} = ${sub(v_width,mul(2,v_long_edge))} m. Obsah je jejich součin.`),numeric("Jaký je obsah všech pásů dohromady v m²? Překryvy v rozích počítej jednou.",sub(mul(v_length,v_width),v_planted),`Od celkové plochy ${mul(v_length,v_width)} m² odečti osázenou plochu.`),{diagram:["garden",v_length,v_width,v_short_edge,v_long_edge]});
},
function exam_math_park(r) {
  let v_a,v_b,v_h,v_w;
  [v_a,v_b,v_h]=[r.randint(10,15),r.randint(18,25),r.randint(8,13)];
  v_w=r.randint(3,6);
  return numeric(`Park má tvar lichoběžníku se základnami ${v_a} m a ${v_b} m a výškou ${v_h} m. Čtvercové hřiště uvnitř má stranu ${v_w} m. Kolik m² zbývá na zeleň?`,sub(F(mul(add(v_a,v_b),v_h),2),mul(v_w,v_w)),`Obsah lichoběžníku je (${v_a}+${v_b}) · ${v_h} / 2. Odečti ${mul(v_w,v_w)} m² za hřiště.`);
},
function challenge_plane_shapes(r) {
  let v_a,v_b,v_w;
  [v_a,v_b]=[r.randint(9,28),r.randint(8,24)];
  v_w=r.randint(1,3);
  return numeric(`Obdélníkový záhon má ${v_a} m × ${v_b} m. Uvnitř podél jeho okrajů je souvislý chodník široký ${v_w} m. Jaký je obsah chodníku v m²?`,sub(mul(v_a,v_b),mul(sub(v_a,mul(2,v_w)),sub(v_b,mul(2,v_w)))),`Vnitřní záhon má rozměry ${sub(v_a,mul(2,v_w))} m × ${sub(v_b,mul(2,v_w))} m. Odečti jeho obsah od obsahu celého obdélníku.`,{diagram:["garden",v_a,v_b,v_w,v_w]});
},
function mixed_math_cutout(r) {
  let v_cut_length,v_cut_width,v_length,v_width;
  [v_width,v_length]=[r.randint(11,25),r.randint(11,25)];
  [v_cut_width,v_cut_length]=[r.randint(2,sub(v_width,1)),r.randint(2,sub(v_length,1))];
  return numeric(`Z obdélníku ${v_width} cm × ${v_length} cm vystřihneme z jednoho rohu obdélník ${v_cut_width} cm × ${v_cut_length} cm. Urči obsah zbývajícího tvaru v cm².`,sub(mul(v_width,v_length),mul(v_cut_width,v_cut_length)),`Celý obdélník má ${mul(v_width,v_length)} cm². Vystřižená část má ${v_cut_width} · ${v_cut_length} = ${mul(v_cut_width,v_cut_length)} cm². Odečti menší obsah od většího.`,{diagram:["cutout",v_width,v_length,v_cut_width,v_cut_length]});
}],
"circles":[function questions_circles(r) {
  let v_radius;
  v_radius=r.randint(2,32);
  if (r.choice([true,false])) {
    return numeric(`Kruh má poloměr ${v_radius} cm. Urči obsah v cm². Použij π = 3,14.`,F(mul(314,pow(v_radius,2)),100),`Použij vzorec S = πr². Po dosazení dostaneš 3,14 · ${v_radius}² = 3,14 · ${pow(v_radius,2)}.`);
  }
  return numeric(`Jaká je délka kružnice o poloměru ${v_radius} cm? Výsledek v cm, použij π = 3,14.`,F(mul(628,v_radius),100),`Použij vzorec o = 2πr. Obvod je tedy 2 · 3,14 · ${v_radius}.`);
},
function math_workbooks_semicircle(r) {
  let v_pi,v_radius;
  v_radius=r.randint(3,12);
  v_pi=F(157,50);
  return task(`Výseč ve tvaru půlkruhu má průměr ${mul(2,v_radius)} m. Při výpočtech použij π = 3,14.`,numeric("Vypočítej délku zakřivené části okraje v metrech.",mul(v_pi,v_radius),`Poloměr je ${v_radius} m. Polovina obvodu celého kruhu je πr.`),numeric("Vypočítej celkový obvod půlkruhu v metrech.",add(mul(v_pi,v_radius),mul(2,v_radius)),`K délce oblouku přičti přímý okraj o délce ${mul(2,v_radius)} m.`),{diagram:["diameter",mul(2,v_radius)]});
},
function exam_math_ring_fence(r) {
  let v_radius,v_width;
  v_radius=r.randint(4,13);
  v_width=r.randint(2,5);
  return numeric(`Kruhový záhon tvoří čtvrtinu mezikruží. Vnitřní poloměr je ${v_radius} m, záhon je široký ${v_width} m. Kolik metrů obruby je potřeba ohraničit záhon po celém jeho obvodu včetně obou rovných stran? Použij π = 3,14.`,add(mul(F(157,100),add(mul(2,v_radius),v_width)),mul(2,v_width)),`Sečti čtvrtinu obvodu kružnice s poloměrem ${v_radius} m, čtvrtinu obvodu s poloměrem ${add(v_radius,v_width)} m a dvě rovné strany po ${v_width} m.`);
},
function challenge_circles(r) {
  let v_a,v_b;
  v_a=r.randint(2,12);
  v_b=add(v_a,r.randint(1,10));
  return numeric(`Mezi soustřednými kružnicemi o poloměrech ${v_a} cm a ${v_b} cm vzniklo mezikruží. Vypočti jeho obsah v cm². Použij π = 3,14.`,F(mul(314,sub(mul(v_b,v_b),mul(v_a,v_a))),100),`Od obsahu většího kruhu odečti obsah menšího. Vyjde π · (${v_b}² − ${v_a}²) = 3,14 · ${sub(mul(v_b,v_b),mul(v_a,v_a))}.`,{diagram:["ring",v_a,v_b]});
},
function mixed_math_semicircle(r) {
  let v_radius;
  v_radius=r.randint(2,44);
  return numeric(`Urči obvod půlkruhu o poloměru ${v_radius} cm. Použij π = 3,14 a odpověz v cm.`,mul(v_radius,F(514,100)),`Délka oblouku je πr = 3,14 · ${v_radius} cm. Přičti průměr ${mul(2,v_radius)} cm.`,{diagram:["radius",v_radius]});
}],
"solids":[function questions_solids(r) {
  let v_a,v_b,v_c,v_mode;
  [v_a,v_b,v_c]=[r.randint(2,20),r.randint(3,15),r.randint(2,9)];
  v_mode=r.randrange(3);
  if ((v_mode===0)) {
    return numeric(`Kvádr má hrany ${v_a}, ${v_b} a ${v_c} cm. Vypočti objem v cm³.`,mul(mul(v_a,v_b),v_c),"Vynásob všechny tři rozměry.");
  }
  if ((v_mode===1)) {
    return numeric(`Kvádr má hrany ${v_a}, ${v_b} a ${v_c} cm. Vypočti povrch v cm².`,mul(2,add(add(mul(v_a,v_b),mul(v_a,v_c)),mul(v_b,v_c))),"Sečti obsahy tří různých stěn a součet zdvojnásob.");
  }
  return numeric(`Válec má poloměr podstavy ${v_a} cm a výšku ${v_c} cm. Urči objem v cm³. Použij π = 3,14.`,F(mul(mul(mul(314,v_a),v_a),v_c),100),"Obsah kruhové podstavy πr² vynásob výškou válce.");
},
function math_workbooks_tank(r) {
  let v_a,v_b,v_c;
  [v_a,v_b,v_c]=[r.randint(6,12),r.randint(5,8),r.randint(7,12)];
  return task(`Vnitřní rozměry pravoúhlé nádrže jsou ${v_a} dm, ${v_b} dm a výška ${v_c} dm. Voda původně dosahuje do výšky ${sub(v_c,2)} dm.`,numeric("Kolik litrů vody je v nádrži?",mul(mul(v_a,v_b),sub(v_c,2)),"Vynásob obsah dna výškou vody. Jeden dm³ je jeden litr."),numeric("Kolik litrů se do nádrže ještě vejde?",mul(mul(v_a,v_b),2),`Nad hladinou zbývají 2 dm výšky. Vynásob je obsahem dna ${mul(v_a,v_b)} dm².`));
},
function exam_math_tank_liters(r) {
  let v_a,v_b,v_c,v_edge;
  [v_a,v_b,v_c]=[r.randint(4,8),r.randint(4,8),r.randint(4,9)];
  v_edge=r.randint(2,3);
  return numeric(`Kvádr s vnitřními rozměry ${v_a} dm × ${v_b} dm × ${v_c} dm je po okraj plný vody. Vložíme do něj krychli o hraně ${v_edge} dm a úplně ji ponoříme. Kolik litrů vody v nádobě zůstane po přetečení?`,sub(mul(mul(v_a,v_b),v_c),pow(v_edge,3)),`Objem kvádru je ${mul(mul(v_a,v_b),v_c)} dm³. Krychle vytlačí ${pow(v_edge,3)} dm³ vody, tedy stejně litrů.`);
},
function challenge_solids(r) {
  let v_a,v_b,v_c,v_rest;
  [v_a,v_b,v_c]=[r.randint(3,25),r.randint(3,25),r.randint(3,25)];
  v_rest=r.randint(1,sub(v_c,1));
  return numeric(`V nádobě tvaru kvádru má dno ${v_a} dm × ${v_b} dm, nádoba je vysoká ${v_c} dm. Hladina je ${v_rest} dm pod okrajem. Kolik litrů vody je uvnitř?`,mul(mul(v_a,v_b),sub(v_c,v_rest)),`Výška vodní vrstvy je ${sub(v_c,v_rest)} dm. Objem v dm³ udává i počet litrů.`);
},
function mixed_math_volume_displacement(r) {
  let v_cube,v_depth,v_width;
  v_cube=r.randint(2,17);
  [v_width,v_depth]=[add(v_cube,r.randint(1,11)),add(v_cube,r.randint(1,13))];
  return numeric(`Do nádrže s obdélníkovým dnem ${v_width} cm × ${v_depth} cm úplně ponoříme krychli o hraně ${v_cube} cm. Nic nepřeteče. O kolik cm se zvedne hladina?`,F(pow(v_cube,3),mul(v_width,v_depth)),"Objem vytlačené vody je objem krychle. Vyděl ho obsahem dna nádrže.");
}],
"symmetry":[function questions_symmetry(r) {
  let v_case,v_result,v_x,v_y;
  [v_x,v_y]=[r.randint(1,14),r.randint(1,14)];
  v_case=r.choice(["podle osy y","podle osy x","podle počátku"]);
  v_result=((v_case==="podle osy y")?v_y:(-v_y));
  return numeric(`Bod A má souřadnice [${v_x}; ${v_y}]. Jaká je druhá souřadnice jeho obrazu ${v_case}?`,v_result,"Zrcadlení podle osy x i podle počátku změní znaménko druhé souřadnice. Zrcadlení podle osy y ji ponechá.");
},
function math_workbooks_mirror(r) {
  let v_x,v_y;
  [v_x,v_y]=[r.randint(1,9),r.randint(2,9)];
  return task(`V soustavě souřadnic je bod A = [${v_x}; ${v_y}]. Bod B je jeho obraz podle osy x. Bod C je obraz bodu B ve středové souměrnosti se středem v počátku.`,numeric("Urči druhou souřadnici bodu B.",(-v_y),"Souměrnost podle osy x změní znaménko druhé souřadnice."),numeric("Urči součet souřadnic bodu C.",sub(v_y,v_x),`Středová souměrnost změní obě znaménka. Bod C má souřadnice [${(-v_x)}; ${v_y}].`));
},
function exam_math_axis_and_center(r) {
  let v__,v_p,v_q,v_x,v_y;
  [v_x,v_y,v_p,v_q]=range(4).map(v__=>r.randint((-9),9));
  return numeric(`Bod A = [${v_x}; ${v_y}] nejdřív zobraz souměrně podle osy x. Výsledný bod pak zobraz středově souměrně podle S = [${v_p}; ${v_q}]. Jaký je součet souřadnic výsledného bodu?`,add(add(sub(mul(2,v_p),v_x),mul(2,v_q)),v_y),`Obraz podle osy x je [${v_x}; ${(-v_y)}]. Střed S je středem úsečky mezi tímto bodem a výsledkem [${sub(mul(2,v_p),v_x)}; ${add(mul(2,v_q),v_y)}].`);
},
function challenge_symmetry(r) {
  let v_p,v_q,v_x,v_y;
  [v_x,v_y,v_p,v_q]=[r.randint((-8),8),r.randint((-8),8),r.randint((-8),8),r.randint((-8),8)];
  return numeric(`Bod A = [${v_x}; ${v_y}] zobraz středově souměrně podle středu S = [${v_p}; ${v_q}]. Jaký je součet souřadnic výsledného bodu?`,sub(add(sub(mul(2,v_p),v_x),mul(2,v_q)),v_y),"Střed S je středem úsečky AA′. Souřadnice obrazu spočítej jako 2 · S − A.");
},
function mixed_math_reflection_distance(r) {
  let v_axis,v_x,v_y;
  [v_x,v_y]=[r.randint((-25),25),r.randint((-25),25)];
  v_axis=r.randint((-12),12);
  return numeric(`Bod P = [${v_x}; ${v_y}] zobraz osově souměrně podle svislé přímky x = ${v_axis}. Jak dlouhá je úsečka mezi P a jeho obrazem v jednotkách souřadnicové sítě?`,mul(2,abs(sub(v_axis,v_x))),"P i jeho obraz leží na vodorovné přímce. Hledaná vzdálenost je dvojnásobek vzdálenosti P od osy.");
}],
"construction":[function questions_construction(r) {
  let v_a,v_case,v_correct,v_gap,v_n,v_others;
  v_a=r.randint(2,20);
  v_case=r.randrange(3);
  v_gap=[sub(v_a,1),v_a,add(v_a,1)].at(v_case);
  v_correct=["sečna","tečna","vnější přímka"].at(v_case);
  v_others=Array.from(["sečna","tečna","vnější přímka","osa úhlu"].filter(v_n=>(v_n!==v_correct)).map(v_n=>v_n));
  return choice(`Kružnice má poloměr ${v_a} cm. Přímka je od středu vzdálena ${v_gap} cm. Jakou má vůči kružnici polohu?`,v_correct,"Porovnej kolmou vzdálenost přímky od středu s poloměrem. Menší dává sečnu, stejná tečnu, větší vnější přímku.",...v_others,{source_label:"Geometrie · CERMAT",source_url:MAT_SPEC});
},
function math_workbooks_loci(r) {
  let v_distance,v_span;
  [v_span,v_distance]=[r.randint(5,12),r.randint(3,9)];
  return task(`Body A a B leží ${v_span} cm od sebe. Hledáme všechny body X, které jsou od A i B stejně vzdálené a zároveň jsou přesně ${v_distance} cm od přímky AB.`,choice("Na jaké přímce leží body stejně vzdálené od A a B?","Na ose úsečky AB.","Osa úsečky prochází jejím středem a je kolmá na AB.","Na přímce AB.","Na rovnoběžce s AB procházející bodem A."),numeric("Kolik bodů X splňuje obě podmínky?",2,`Podmínka vzdálenosti ${v_distance} cm znamená dvě rovnoběžky s AB, po jedné z každé strany. Osa každou protne jednou.`));
},
function exam_math_triangle_options(r) {
  let v_a,v_b;
  [v_a,v_b]=r.choice(triangles);
  return numeric(`Chceš sestrojit trojúhelník se stranami délky ${v_a} cm, ${v_b} cm a c cm. Délka c je celé kladné číslo. Kolik různých hodnot může c nabývat?`,sub(mul(2,min(v_a,v_b)),1),`Z trojúhelníkové nerovnosti plyne ${abs(sub(v_a,v_b))} < c < ${add(v_a,v_b)}. Obě krajní hodnoty vynech.`);
},
function challenge_construction(r) {
  let v_a,v_b,v_d;
  [v_a,v_b]=[r.randint(3,15),r.randint(2,10)];
  if (r.choice([true,false])) {
    v_d=add(v_a,v_b);
    return choice(`Dvě kružnice mají poloměry ${v_a} cm a ${v_b} cm, jejich středy jsou vzdáleny ${v_d} cm. Kolik společných bodů mají?`,"1","Vzdálenost středů je součtem poloměrů. Kružnice se dotýkají zvenčí.","0","2","3",{source_label:"Geometrie · CERMAT",source_url:MAT_SPEC});
  }
  return numeric(`Kružítko opíše kružnici se středem v A a poloměrem ${v_a} cm. Další kružnice má stejný střed a o ${v_b} cm větší průměr. O kolik cm je její poloměr větší?`,F(v_b,2),"Poloměr je polovinou průměru. Poloviční je i rozdíl poloměrů.");
},
function mixed_math_triangle_condition(r) {
  let v_a,v_b;
  [v_a,v_b]=r.sample(range(3,32),2);
  return numeric(`Chceme narýsovat trojúhelník se stranami ${v_a} cm, ${v_b} cm a c cm. Jakou největší celočíselnou délku v cm může mít strana c?`,sub(add(v_a,v_b),1),"Trojúhelníková nerovnost říká, že c musí být přísně menší než součet ostatních stran.");
}]
};

// Keep indices 0..4 stable so previously saved practice and test cards still grade correctly.
mathBank.pythagoras.push(r=>{
  const [a,b,c]=r.choice([[3,4,5],[5,12,13],[7,24,25],[8,15,17],[20,21,29],[12,35,37],[9,40,41],[15,8,17]]);
  const n=r.randint(1,20),x=a*n,y=b*n,d=c*n;
  if(r.randrange(2))return numeric(`Obdélník má úhlopříčku ${d} cm a jednu stranu ${x} cm. Kolik centimetrů měří druhá strana?`,y,
    `Úhlopříčka je přepona. Druhá strana měří √(${d}² − ${x}²) = √${y*y} = ${y} cm.`);
  return numeric(`V pravoúhlém trojúhelníku měří přepona ${d} mm a jedna odvěsna ${y} mm. Vypočítej délku druhé odvěsny v milimetrech.`,x,
    `Od druhé mocniny přepony odečti druhou mocninu známé odvěsny. Hledaná délka je √(${d}² − ${y}²) = ${x} mm.`);
});
mathBank.circles.push(r=>{
  const d=r.randint(3,105);
  if(r.randrange(2))return numeric(`Kolečko o průměru ${d} cm se jednou otočí bez prokluzu. Kolik centimetrů ujede? Počítej s π = 3,14.`,
    F(314*d,100),`Za jednu otáčku ujede délku obvodu. O = πd = 3,14 · ${d} cm.`);
  return numeric(`Kruhová podložka má průměr ${d} cm. Vypočítej její obsah v cm². Počítej s π = 3,14.`,
    F(314*d*d,400),`Poloměr je polovina průměru. S = πr² = 3,14 · (${d}/2)² cm².`);
});
mathBank.construction.push(r=>{
  const a=r.randint(3,26), b=r.randint(2,20), c=r.choice([a+b,a+b+1,a+b-1,r.randint(Math.abs(a-b)+1,a+b-1)]);
  const sum=a+b;
  return choice(`Z úseček o délkách ${a} cm, ${b} cm a ${c} cm chceme sestrojit trojúhelník. Je to možné?`,
    c<sum?'Ano':'Ne',`Třetí strana musí měřit víc než ${Math.abs(a-b)} cm a méně než ${sum} cm. Délka ${c} cm tuto podmínku ${c<sum?'splňuje':'nesplňuje'}.`,c<sum?'Ne':'Ano');
});
const problem=(message='Neplatné zadání.')=>{throw new Error(message)};
const has=(obj,k)=>typeof k==='string' && Object.hasOwn(obj,k);
function hash(s){
  let h=2166136261;
  for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);
  return h>>>0;
}
// Content-based identity deliberately ignores IDs, seeds, available options and their order.
function fingerprint(card){
  const norm=s=>String(s||'').normalize('NFC').replace(/\s+/g,' ').toLowerCase().trim();
  let passage=norm(card.passage);
  let prompts=card.parts?.map(p=>norm(p.prompt)).sort();
  if(card.ref[0]==='flow'&&card.ref[2]!=='reading'){
    // Reordering rows, including relettering A/B, does not create new content.
    const re=/(?:^|\n\n)[A-Z]\d*\) /;
    if(re.test(card.passage)){
      const core=line=>{
        if(['listed','spelling','vocabulary'].includes(card.ref[2])){
          // A different name or a time adverb alone is not a new spelling task.
          return line.replace(/^(?:Dnes ráno|Včera večer|V sobotu|Po poledni|Na podzim|Za úsvitu|Před bouřkou|Po dešti|Jednoho dne) \S+ /,'');
        }
        if(card.ref[2]==='idioms')return line.replace(/^\S+ /,'');
        return line;
      };
      passage=card.passage.split(re).map(core).map(norm).filter(Boolean).sort().join(' | ');
      if(prompts)prompts=prompts.map(s=>s.replace(/^[a-z]\d*\) /,'').replace(/^(výsledek|v úloze) [a-z]\d*\b/,'$1')).sort();
    }
  }
  if(card.ref[0]==='made'&&card.ref[1]==='cz'){
    // An exercise relettered or presented in a different order is still the same exercise.
    if(/^\(1\) /.test(passage)){
      passage=passage.split(/(?:^| )\(\d\) /).filter(Boolean).sort().join(' | ');
      if(prompts)prompts=prompts.map(s=>s.replace(/^(řádek|úryvek) \d+ /,'')).sort();
    }
    if(card.ref[2]==='composition'&&/^a\) /.test(passage)){
      passage=passage.split(/(?:^| )[a-e]\) /).filter(Boolean).sort().join(' | ');
    }
  }
  const content=[norm(card.prompt),passage,card.graph,card.diagram,prompts];
  return JSON.stringify(content);
}
// An open-ended exercise can acquire another independent calculation, sentence
// or event. Once a short variant collides, stay on the same topic and extend
// the grammar, instead of asking the student to request a smaller batch.
function replay(ref){
  const [,subject,key,level]=ref;
  if(!has(topics,subject)||!has(topics[subject],key)||!['basic','exam'].includes(level)
    ||ref.length<6||ref.slice(4).some(v=>!Number.isInteger(v)||v<0||v>0xffffffff))return problem();
  const q=workshop(ref,{random,items,examples:exampleBank,gcd,lcm});
  return {source_label:'Odraz · autorská úloha',...q};
}
function openCard(subject,key,level,depth,rng){
  const exam=level==='exam';
  const base=subject==='math'?(exam?rng.choice([2,2,2,3]):rng.choice([1,1,2]))
      :key.endsWith('-group')?4:key==='composition'?(exam?3:2)
      :key==='web-reading'?2:exam?rng.choice([2,3,3,4]):2;
  const n=base+depth;
  const seeds=crypto.getRandomValues(new Uint32Array(1+n));
  const ref=['flow',subject,key,level,...seeds];
  return publicCard(replay(ref),ref,subject,key,'',rng);
}
function classicCard(subject,key,level,rng){
  let ref;
  if(level==='exam')ref=['made',subject,key,rng.seed()];
  else if(subject==='math')ref=['math',key,mathBank[key].length>5?rng.choice([0,5]):0,rng.seed()];
  else ref=['variant',key,level,rng.seed()];
  const q=restore(ref);
  return q&&publicCard(q,ref,subject,key,'',rng);
}
export async function freshDeck(data,reserve){
  const {count,subject,topic,level}=data;
  if(!Number.isInteger(count)||count<1||count>40||!has(topics,subject)||
     typeof topic!=='string'||topic!==''&&!has(topics[subject],topic)||!['basic','exam'].includes(level)||
     topic&&topics[subject][topic].level&&topics[subject][topic].level!==level)return problem();
  const history=data.recent||[];
  if(!Array.isArray(history))return problem();
  const seen=new Set(history.slice(-150)),result=[];
  const rng=random(crypto.getRandomValues(new Uint32Array(1))[0]);
  const keys=topic?[topic]:Object.keys(topics[subject]).filter(k=>k!=='web-reading'&&(!topics[subject][k].level||topics[subject][k].level===level));
  const queue=[];
  let todo=Array.from({length:count},(_,index)=>{
    if(!queue.length)queue.push(...rng.shuffle(keys));
    return {index,key:queue.shift(),tries:0};
  });
  while(todo.length){
    const pending=todo.map(slot=>{
      const {key}=slot;
      for(;;){
        const attempt=slot.tries++;
        let card;
        if(!attempt&&rng.randrange(100)<(subject==='math'?58:32)){
          card=classicCard(subject,key,level,rng);
        }
        if(!card)card=openCard(subject,key,level,Math.max(0,attempt-1),rng);
        const body=fingerprint(card);
        const signature='g'+hash(body).toString(36)+'.'+hash('Odraz'+body).toString(36);
        if(seen.has(signature))continue;
        seen.add(signature);
        card.signature=signature;
        return {slot,card};
      }
    });
    const accepted=await reserve(pending.map(x=>x.card.signature));
    todo=[];
    for(const {slot,card} of pending){
      if(accepted.has(card.signature))result[slot.index]=card;
      else todo.push(slot);
    }
  }
  return result;
}
function compose([,subject,key,seed]){
  if(!Number.isInteger(seed)||!has(topics,subject)||!has(topics[subject],key))return problem();
  const rng=random(seed);
  // Keep the existing drawn geometry, graph and equation constructors in rotation.
  if(subject==='math'&&rng.randrange(4)===0){
    return mathBank[key][rng.randint(1,4)](rng);
  }
  const q=synthesize(subject,key,rng,{F,add,sub,mul,divide,items,makeVariant,examples:exampleBank,mathBank});
  if(!q)return null;
  return {...q,source_label:q.source_label||'Odraz · autorská úloha'};
}

function restore(ref){
  if (!Array.isArray(ref))return problem();
  const [type,key,n,seed]=ref;
  if(type==='flow')return replay(ref);
  if(type==='made')return compose(ref);
  if (type==='math' && has(mathBank,key) && Number.isInteger(n) && n>=0 && n<mathBank[key].length && Number.isInteger(seed)){
    return mathBank[key][n](random(seed));
  }
  if(type==='variant' && has(topics.cz,key) && ['basic','exam'].includes(n) && Number.isInteger(seed)){
    return makeVariant(key,n,random(seed),items);
  }
  return problem();
}
function publicCard(q,ref,subject,topic,signature,rng){
  const sourceLabel=q.source_label,sourceUrl=q.source_url;
  const shuffleSeed=rng.seed();
  const generator=random(shuffleSeed);
  const options=part=>{
    const a=part.options||[];
    if(a.length===2&&a.includes('Ano')&&a.includes('Ne'))return ['Ano','Ne'];
    if(a.length&&a.every(s=>s.slice(1,4)===' · '))return [...a].sort();
    return generator.shuffle(a);
  };
  return {ref,signature,shuffleSeed,id:crypto.randomUUID(),topic:topics[subject][topic].title,prompt:q.prompt,passage:q.passage||'',
    graph:q.graph||[],diagram:q.diagram||[],sourceLabel:sourceLabel||'',sourceUrl:sourceUrl||'',
    options:options(q),parts:q.parts?.map(p=>({prompt:p.prompt,options:options(p)}))};
}
function isNumberCorrect(input,answer,prompt){
  let s=input.trim().replace(/^[xy]\s*=\s*/i,'').replaceAll('−','-').replaceAll('⁄','/').replace(',','.')
    .replace(/(?<=\d)[\u00a0\u202f ](?=\d{3}(?:[\u00a0\u202f ]|\D|$))/g,'');
  if(prompt.toLowerCase().includes('v procentech'))s=s.replace(/\s*%$/,'');
  const m=s.match(/^([+-]?)(\d+(?:\.\d+)?|\.\d+)(?:\s*\/\s*([+-]?\d+))?$/);
  if(!m)return false;
  const [ip,frac='']=m[2].split('.');
  const x=BigInt((m[1]==='-'?'-':'')+(ip||'0')+frac);
  const y=BigInt(m[3]||1)*10n**BigInt(frac.length);
  const [num,den='1']=answer.split('/');
  return y!==0n && x*BigInt(den)===y*BigInt(num);
}
export function grade({ref,values,reveal},allowBlanks=false){
  const q=restore(ref),parts=q.parts||[q];
  if(!reveal&&(!Array.isArray(values)||values.length!==parts.length))return problem();
  const normalize=s=>s.trim().replace(/\s+/gu,' ').normalize('NFC').toLowerCase();
  const rows=parts.map((p,i)=>{
    const submitted=reveal?'':values[i];
    if(!reveal&&(typeof submitted!=='string'||submitted.length>500||
       (!submitted.trim()?!allowBlanks:(p.options&&!p.options.includes(submitted)))))return problem('Doplň všechny odpovědi.');
    const answer=p.answer;
    const correct=!reveal&&!!submitted.trim()&&(p.options ? submitted===answer : (ref[0]==='math'||['flow','made'].includes(ref[0])&&ref[1]==='math') ? isNumberCorrect(submitted,answer,p.prompt)
      :p.ordered ? submitted.replace(/[\s,;→–—>\-]+/g,'').toUpperCase()===answer.replaceAll('-','')
      :normalize(submitted)===normalize(answer));
    return {answer,submitted,explanation:p.explanation,correct};
  });
  return {revealed:!!reveal,correct:rows.every(r=>r.correct),...(q.parts?{parts:rows}:rows[0])};
}


// Store just the recipe and option order in the existing progress journal.
export function restoreCard({ref,shuffleSeed,id}){
  const [type,owner,topic]=ref;
  const legacy=type==='math'||type==='variant';
  const subject=legacy?(type==='math'?'math':'cz'):owner;
  return {...publicCard(restore(ref),ref,subject,legacy?owner:topic,'',{seed:()=>shuffleSeed}),id};
}
