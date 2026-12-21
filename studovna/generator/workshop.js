// An exercise is a variable-length program. Each operand / language sample has
// independent entropy, so the set of exercises is not limited by one 32-bit seed.
// Only its construction parameters are needed for review. Replaying a program
// for grading has no side effects and doesn't register another exercise.
export function workshop([,subject,key,level,plan,...seeds],ctx){
  const {random,items,examples,gcd,lcm}=ctx;
  const exam=level==='exam',r=random(plan),pick=r.choice;
  const answer=(prompt,value,explanation)=>({prompt,answer:String(value),explanation});
  const judge=(prompt,ok,why)=>({...answer(prompt,ok?'Ano':'Ne',why),options:['Ano','Ne']});
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  const label=i=>String.fromCharCode(65+i%26)+(i>=26?String(1+Math.floor(i/26)):'');
  const signed=x=>x<0?'− '+(-x):'+ '+x;
  const letters=seeds.map((_,i)=>label(i));
  const graph=key==='graphs'?r.sample([1,2,3,4,5,6,7,8,9,10],5):[];
  // A row describes a quantity, an exact integer value and a derivation.
  // Constraints are constructed backwards when the unknown must be integral.
  function quantity(k,g){
    const {randint:n,choice:p,sample}=g,coin=()=>n(0,1);
    const q=(text,value,why)=>({text,value,why});
    const a=n(2,exam?14:8),b=n(2,exam?13:7),c=n(2,9),d=n(2,8);
    const x=n(2,exam?32:12),y=n(2,exam?26:10);
    switch(k){
      case 'arithmetic': {
        const u=n(-60,85),v=n(-26,38),w=exam?n(-28,28):0;
        const t=`(${u} − (${v})) · ${c}`;
        return q(exam?`${t} ${signed(w)}`:t,(u-v)*c+w,`V závorce dostaneš ${u-v}. Po vynásobení vyjde ${(u-v)*c}${w?' a po poslední úpravě '+((u-v)*c+w):''}.`);
      }
      case 'fractions': {
        const total=c*d*x,m=n(1,c-1),h=n(1,d-1);
        const first=m*d*x,second=(c-m)*h*x;
        if(!exam)return q(`${m}/${c} z čísla ${total}`,first,`${total} : ${c} · ${m} = ${first}.`);
        const rest=coin();
        return q(`Z ${total} Kč utratím ${m}/${c} a poté ${h}/${d} ze zbytku. ${rest?'Kolik Kč mi zbude?':'Kolik Kč utratím podruhé?'}`,rest?total-first-second:second,
          `Poprvé utratím ${first} Kč. Ze zbývajících ${total-first} Kč pak utratím ${second} Kč. Zbude ${total-first-second} Kč.`);
      }
      case 'powers': {
        const t=exam?`(${a} − ${b})²`:`${a}²`,v=exam?(a-b)**2:a*a;
        return q(`${t} + √${x*x} · ${d}`,v+x*d,`${t} = ${v} a √${x*x} = ${x}. Po sečtení ${v} + ${x*d} = ${v+x*d}.`);
      }
      case 'divisibility': {
        const u=a*c,v=(a+b)*c,h=gcd(u,v),m=lcm(u,v);
        if(coin())return q(`Největší počet stejných sad z ${u} tužek a ${v} per, má-li se využít vše.`,h,`Oba počty musí být dělitelné počtem sad. NSD(${u}, ${v}) = ${h}.`);
        return q(`Dva signály zazní právě teď současně. Jejich periody jsou ${u} s a ${v} s. Za kolik sekund se znovu sejdou?`,m,`První společný čas je NSN(${u}, ${v}) = ${u} · ${v} : ${h} = ${m}.`);
      }
      case 'percent': {
        const rate=p([5,10,15,20,25,30,35,40,45]),price=20*x,discount=rate*x/5;
        if(!exam)return q(`${rate} % z ${price} Kč`,discount,`${price} · ${rate} : 100 = ${discount} Kč.`);
        const back=coin(),fee=5*d;
        return back?q(`Po slevě ${rate} % a připočtení dopravy ${fee} Kč zaplatím ${price-discount+fee} Kč. Jaká byla cena zboží před slevou v Kč?`,price,`Bez dopravy zbývá ${price-discount} Kč, tedy ${100-rate} % původní ceny. Vyděl číslem ${100-rate} a vynásob stem. Vyjde ${price} Kč.`):
          q(`Zboží stojí ${price} Kč. Po slevě ${rate} % se připočte doprava ${fee} Kč. Kolik Kč zaplatím?`,price-discount+fee,`Sleva je ${discount} Kč. Celkem ${price} − ${discount} + ${fee} = ${price-discount+fee} Kč.`);
      }
      case 'ratio': {
        const parts=exam?[a,b,c]:[a,b],sum=parts.reduce((s,t)=>s+t,0),i=n(0,parts.length-1);
        return q(`Rozděl ${sum*x} v poměru ${parts.join(' ∶ ')}. Urči ${i+1}. část.`,parts[i]*x,`Celkem ${sum} dílů, jeden má hodnotu ${x}. Hledaná část je ${parts[i]} · ${x} = ${parts[i]*x}.`);
      }
      case 'units': {
        const scale=p([1000,2000,5000,10000,15000,20000,25000,50000]),seg=x+(exam?b:0);
        return q(`Na mapě v měřítku 1 ∶ ${scale} měří trasa ${x} cm${exam?' a navazující úsek '+b+' cm':''}. Kolik metrů je to celkem ve skutečnosti?`,seg*scale/100,`${seg} cm na mapě znamená ${seg*scale} cm, tedy ${seg*scale/100} m.`);
      }
      case 'equations':
      case 'inequalities':
      case 'algebra': {
        const z=n(-10,16),h=n(-8,9),u=exam?b:0,m=a+u,v=m*(z+h)-u*z;
        const left=h?`${m}(x ${signed(h)})`:`${m}x`,right=u?`${u}x ${signed(v)}`:String(v);
        if(k==='algebra'){
          const sign=coin()?-1:1;
          return q(`Hodnota výrazu ${left} ${signed(sign*c)}x pro x = ${z}.`,m*(z+h)+sign*c*z,`Dosazením za x dostaneš ${m*(z+h)} ${signed(sign*c*z)} = ${m*(z+h)+sign*c*z}.`);
        }
        if(k==='equations')return q(`${left} = ${right}. Urči x.`,z,`Po převedení členů dostaneš ${a}x = ${a*z}, tedy x = ${z}.`);
        const dir=coin(),strict=coin(),op=dir?(strict?'>':'≥'):(strict?'<':'≤'),val=z+(strict?(dir?1:-1):0);
        return q(`${left} ${op} ${right}. Urči ${dir?'nejmenší':'největší'} celé řešení.`,val,`Po úpravě ${a}x ${op} ${a*z}, tedy x ${op} ${z}. Krajní celé řešení je ${val}.`);
      }
      case 'systems':
      case 'word_problems': {
        const cheap=5*a,exp=cheap+5*d,paid=cheap*x+exp*y,ask=coin();
        const why=`Při levnější ceně za všechny kusy by součet byl ${cheap*(x+y)} Kč. Rozdíl ${5*d*y} Kč vyděl příplatkem ${5*d} Kč. Dražších je ${y}, levnějších ${x}.`;
        if(k==='systems')return q(`x + y = ${x+y},  ${cheap}x + ${exp}y = ${paid}. Urči ${ask?'x':'y'}.`,ask?x:y,`Po odečtení ${cheap}násobku první rovnice od druhé zbude ${5*d}y = ${5*d*y}. Proto y = ${y}, x = ${x}.`);
        return q(`Ze ${x+y} vstupenek stála každá buď ${cheap} Kč, nebo ${exp} Kč. Tržba byla ${paid} Kč. Kolik se prodalo ${ask?'levnějších':'dražších'} vstupenek?`,ask?x:y,why);
      }
      case 'proportion': {
        const h=a*c,orig=b*c;
        return q(`Skupina ${orig} stejně výkonných strojů splní zakázku za ${a} hodin. Kolik hodin potřebuje při stejném výkonu každého stroje skupina ${b} strojů?`,h,`Celková práce je ${orig} · ${a} strojohodin. Vyděl ji počtem ${b} strojů. Vyjde ${h} hodin.`);
      }
      case 'statistics': {
        const mu=x+Math.max(a,b),row=[mu+a,mu-a,mu+b,mu-b,mu];
        if(!exam)return q(`Průměr čísel ${g.shuffle(row).join(', ')}.`,mu,`Součet ${mu*5} vyděl pěti. Dostaneš ${mu}.`);
        const hidden=row.splice(n(0,4),1)[0];
        return q(`Průměr pěti hodnot je ${mu}. Znáš ${g.shuffle(row).join(', ')}. Urči chybějící hodnotu.`,hidden,`Součet musí být ${mu*5}. Po odečtení známých hodnot zbude ${hidden}.`);
      }
      case 'graphs': {
        const [i,j]=sample([0,1,2,3,4],2).sort(),w=5*a,unit=exam?b:1;
        const v=graph[i]*w+graph[j]*unit;
        return q(`Za každou jednotku z ${i+1}. dne získáš ${w} bodů a za každou z ${j+1}. dne ${unit} b. Kolik bodů získáš celkem?`,v,`Z grafu přečti obě hodnoty. ${graph[i]} · ${w} + ${graph[j]} · ${unit} = ${v}.`);
      }
      case 'sequences': {
        const step=exam?c+a:c,index=n(8,28),count=Math.floor((index-1)/2),rest=(index-1)%2,value=x+count*step+rest*c;
        return q(`První člen je ${x}. ${exam?'Střídavě přičítej '+c+' a '+a+', začni číslem '+c:'Střídavě přičítej '+c+' a nulu, začni číslem '+c}. Urči ${index}. člen.`,value,`Dvojice kroků přidá ${step}. Od prvního členu provedeš ${index-1} kroků, tedy ${count} dvojic${rest?' a ještě jeden krok':''}. Výsledek je ${value}.`);
      }
      case 'logic': {
        const len=n(3,exam?5:4),pool=n(len+1,9),opts=Array.from({length:len},(_,i)=>pool-i);
        const digits=sample([0,1,2,3,4,5,6,7,8,9],pool).sort((a,b)=>a-b);
        const place=n(1,len),allowed=sample(digits,n(1,Math.min(3,pool-1))).sort();
        if(exam||coin()){
          opts[0]=allowed.length;
          return q(`Kód se skládá z ${len} číslic. Použij číslice ${digits.join(', ')} bez opakování. Na ${place}. místě smí stát jen ${allowed.join(' nebo ')}. Kolik kódů lze vytvořit? Nula smí být i na začátku, pokud splňuje zadání.`,
            opts.reduce((m,t)=>m*t),`Začni omezeným místem, kde máš ${allowed.length} možností. Další místa doplňuj ze zbylých číslic. Počet kódů je ${opts.join(' · ')} = ${opts.reduce((m,t)=>m*t)}.`);
        }
        return q(`Kolik různých kódů délky ${len} lze sestavit z číslic 1 až ${pool} bez opakování?`,opts.reduce((m,t)=>m*t),`Na každém dalším místě zbývá o jednu volbu méně. Počty možností vynásobíš, tedy ${opts.join(' · ')}.`);
      }
      case 'angles': {
        const u=2*x+10,v=2*y+16,z=180-u-v,half=exam&&coin();
        return q(`Dva úhly trojúhelníku měří ${u}° a ${v}°. Urči ${half?'polovinu velikosti':'velikost'} třetího úhlu ve stupních.`,half?z/2:z,`180° − ${u}° − ${v}° = ${z}°.${half?' Polovina je '+z/2+'°.':''}`);
      }
      case 'pythagoras': {
        const [u,v,w]=p([[3,4,5],[5,12,13],[7,24,25],[8,15,17],[12,35,37],[20,21,29]]).map(v=>v*a);
        return coin()?q(`Délka úhlopříčky obdélníku se stranami ${u} cm a ${v} cm v centimetrech.`,w,`√(${u}² + ${v}²) = ${w} cm.`):
          q(`Délka druhé odvěsny v cm, má-li pravoúhlý trojúhelník přeponu ${w} cm a odvěsnu ${u} cm.`,v,`√(${w}² − ${u}²) = ${v} cm.`);
      }
      case 'similarity': {
        const area=exam&&coin(),mult=area?c*c:c;
        return q(`Délky na modelu zvětšíme ${c}krát. Původní ${area?'obsah byl '+x+' cm²':'obvod byl '+x+' cm'}. Urči nový ${area?'obsah v cm²':'obvod v cm'}.`,x*mult,`${area?'Obsahy se mění s druhou mocninou poměru délek.':'Obvody se mění jako délky.'} ${x} · ${mult} = ${x*mult}.`);
      }
      case 'plane_shapes': {
        const width=a+b,h=c+d;
        return q(`Z obdélníku ${width} cm × ${h} cm vystřihni v rohu obdélník ${a} cm × ${c} cm. Urči zbývající obsah v cm².`,width*h-a*c,`Od ${width*h} cm² odečti ${a*c} cm². Zbude ${width*h-a*c} cm².`);
      }
      case 'circles': {
        const rad=5*x,area=coin();
        // An integer multiple of 50 keeps π = 3.14 exact in both formulas.
        const h=10*rad;
        return q(`Kruh má průměr ${2*h} mm. Urči ${area?'obsah v mm²':'obvod v mm'} pro π = 3,14.`,area?h*h*314/100:2*h*314/100,`Poloměr je ${h} mm. Použij ${area?'3,14 · '+h+'²':'2 · 3,14 · '+h}.`);
      }
      case 'solids': {
        const v=a*b*c,t=exam?d:1;
        return q(`Nádoba má rozměry dna ${a} dm × ${b} dm. Hladinu zvýšíme o ${c*t} dm. Kolik litrů vody přilijeme?`,v*t,`1 dm³ je jeden litr. ${a} · ${b} · ${c*t} = ${v*t}.`);
      }
      case 'symmetry': {
        const isX=coin(),u=n(-12,12),v=n(-12,12),cx=n(-8,8),cy=n(-8,8),z=isX?u:v,o=isX?cx:cy;
        return q(`Zobraz bod [${u} ; ${v}] ve středové souměrnosti se středem [${cx} ; ${cy}]. Urči souřadnici ${isX?'x':'y'} obrazu.`,2*o-z,`Střed je průměrem souřadnic. Hledaná hodnota je 2 · (${o}) − (${z}) = ${2*o-z}.`);
      }
      case 'construction': {
        const low=Math.abs(x-y),high=x+y,count=high-low-1;
        const large=exam&&coin();
        return q(`Trojúhelník má dvě strany ${x} cm a ${y} cm. ${large?'Jaký největší celočíselný obvod v cm může mít?':'Kolik různých celých délek v cm může mít třetí strana?'}`,large?2*high-1:count,`Třetí strana je delší než ${low} a kratší než ${high} cm. ${large?'Pro celočíselný obvod lze vzít nejvýše '+(high-1)+' cm.':'Vyhovuje '+count+' délek.'}`);
      }
      default: throw Error('Neznámý matematický okruh');
    }
  }

  // Invent a reversible arithmetic program, then hide its input or any
  // intermediate state. Build divisors from the current value, never by
  // rounding. A path can continue with fresh operations at any length.
  function pathProblem(){
    const initial=r.randint(2,exam?20:10),values=[initial],instructions=[],calculations=[];
    for(const seed of seeds){
      const g=random(seed),v=values.at(-1),factor=g.randint(2,6),delta=g.randint(3,30);
      const ops=[['Přičti '+delta,v+delta,'+ '+delta],['Odečti '+delta,v-delta,'− '+delta]];
      if(Math.abs(v)<=30&&v!==0)ops.push(['Vynásob číslem '+factor,v*factor,'· '+factor]);
      const divisor=g.shuffle([2,3,4,5,6,7,8,9]).find(t=>v%t===0);
      if(v&&divisor)ops.push(['Vyděl číslem '+divisor,v/divisor,': '+divisor]);
      if(exam&&v)ops.push(['Změň znaménko čísla na opačné',-v,'· (−1)']);
      const fresh=ops.filter(o=>!values.includes(o[1]));
      const [rule,val,op]=g.choice(fresh.length?fresh:ops);
      instructions.push(rule);
      calculations.push(`${v<0?'('+v+')':v} ${op} = ${val}`);
      values.push(val);
    }
    const last=values.length-1,known=exam?r.randint(0,last):0;
    const ask=known===0?last:known===last?0:pick([0,last]);
    const position=i=>i===0?'na začátku':i===last?'na konci':'po '+i+'. kroku';
    const prompt=`Jaké číslo bylo na displeji ${position(ask)}?`;
    const passage=`Kalkulačka provádí tyto pokyny postupně. Vždy pracuje s výsledkem předchozího kroku.\n${instructions.map((s,i)=>(i+1)+'. '+s).join('\n')}\n${cap(position(known))} bylo na displeji číslo ${values[known]}.`;
    const trace=ask<known?'Vrať se k prvnímu číslu. Postupuj odzadu a používej opačné operace. Pro kontrolu projdi cestu dopředu.':'Od známé hodnoty pokračuj podle zbývajících pokynů.';
    return {passage,...answer(prompt,values[ask],trace+'\n'+calculations.slice(Math.min(ask,known),Math.max(ask,known)).join('\n'))};
  }
  if(key==='arithmetic'&&seeds.length>1&&r.randrange(2))return pathProblem();

  // A repeated operand inside a comparison would give a trivial clue.
  const seen=new Set();
  function distinct(g,build){
    let row;
    for(let i=0;i<24;i++){
      row=build(g);
      if(!seen.has(row.identity||row.text))break;
    }
    seen.add(row.identity||row.text);
    return row;
  }
  if(subject==='math'){
    const rows=seeds.map(seed=>distinct(random(seed),g=>quantity(key,g)));
    const legend=graph.length?'Graf udává počet jednotek v jednotlivých dnech.\n\n':'';
    if(rows.length===1){
      const {text,value,why}=rows[0];
      return {...answer('Urči výsledek.',value,why),passage:legend+text,graph};
    }
    const passage=legend+rows.map(({text},i)=>`${letters[i]}) ${text}`).join('\n\n');
    const style=exam?r.randrange(5):r.randrange(2);
    if(style===0)return {passage,graph,prompt:'Zapiš samostatně výsledek každé úlohy.',
      parts:rows.map((t,i)=>answer('Výsledek '+letters[i],t.value,t.why))};
    if(style===1||['divisibility','construction','circles','similarity'].includes(key)){
      const parts=rows.map(({value,why},i)=>{
        const proposed=pick([true,false])?value:value+pick([1,2,5,10])*(value>10&&r.randrange(2)?-1:1);
        return judge(`V úloze ${letters[i]} vychází ${proposed}.`,value===proposed,why+' Výsledek je '+value+'.');
      });
      return {passage,graph,prompt:'Rozhodni, zda navržené číselné výsledky odpovídají zadáním.',parts};
    }
    const values=rows.map(t=>t.value),hi=Math.max(...values),lo=Math.min(...values);
    const why=rows.map((t,i)=>letters[i]+') '+t.why+' Výsledek je '+t.value+'.').join('\n');
    if(style===2||hi===lo){
      const sum=values.reduce((s,v)=>s+v,0);
      return {passage,graph,...answer('Vypočítej součet všech číselných výsledků.',sum,why+`\nSoučet výsledků je ${sum}.`)};
    }
    const result=hi-lo;
    if(style===3)return {passage,graph,...answer('O kolik se liší největší a nejmenší číselný výsledek?',result,why+`\nRozdíl je ${hi} − (${lo}) = ${result}.`)};
    const mid=Math.floor((lo+hi)/2),count=values.filter(x=>x>mid).length;
    return {passage,graph,prompt:'Porovnej číselné výsledky jednotlivých úloh.',parts:[
      answer(`Kolik výsledků je větších než ${mid}?`,count,why+`\nHranici ${mid} překročí tento počet výsledků – ${count}.`),
      answer('O kolik se liší největší a nejmenší výsledek?',result,`Rozdíl krajních hodnot je ${hi} − (${lo}) = ${result}.`)
    ]};
  }

  // Czech grammar: the selected inflection, predicate and clause structure are
  // both the source of the text and the proof of its correct analysis.
  const people=[
    ['fotografové','mladí','mladý','i','mužský životný'],['návštěvníci','nedočkaví','nedočkavý','i','mužský životný'],
    ['dobrovolníci','zkušení','zkušený','i','mužský životný'],['cestovatelé','odvážní','odvážný','i','mužský životný'],
    ['studentky','pozorné','pozorný','y','ženský'],['reportérky','zvídavé','zvídavý','y','ženský'],
    ['děti','malé','malý','y','ženský'],['turistky','unavené','unavený','y','ženský'],
    ['děvčata','veselá','veselý','a','střední'],['dvojčata','zvědavá','zvědavý','a','střední']
  ];
  const places=[
    ['u','mostu',2],['vedle','radnice',2],['poblíž','řeky',2],['za','plotem',7],['před','školou',7],
    ['na','náměstí',6],['v','parku',6],['nad','údolím',7],['pod','rozhlednou',7],['v','lese',6]
  ];
  const actions=[
    ['spatřil','spatřit','spatří','dokonavý'],['pozoroval','pozorovat','pozorují','nedokonavý'],
    ['objevil','objevit','objeví','dokonavý'],['fotografoval','fotografovat','fotografují','nedokonavý'],
    ['hledal','hledat','hledají','nedokonavý'],['zahlédl','zahlédnout','zahlédnou','dokonavý'],
    ['sledoval','sledovat','sledují','nedokonavý'],['našl','najít','najdou','dokonavý']
  ];
  const objects=['vzácného ptáka','malou lišku','opuštěné hnízdo','stopy v blátě','prázdnou budku','splašeného koně','ztraceného psa','starou studnu','zvláštní značku','bílé peří'];
  const when=['dnes ráno','včera večer','v sobotu','po poledni','na podzim','za úsvitu','před bouřkou','po dešti','jednoho dne'];
  const female=['Ida','Tereza','Žofie','Eliška','Marta','Barbora','Jitka','Nikola','Ivana','Marie','Sofie','Vanda','Adéla','Markéta','Alena','Zuzana'];
  const male=['Ondřej','Jan','David','Adam','Jakub','Lukáš','Filip','Matěj','Daniel','Petr','Tobiáš','Radek','Šimon','Michal'];
  const row=(text,ask,yes,no,why)=>({text,ask,yes:String(yes),no:String(no),why});
  function syntax(k,g){
    const {choice:p,sample,randrange:n}=g;
    const [[who,adj,base,end,gender],[other,,,tail]]=sample(people,2);
    const [prep,noun,num]=p(places),[stem,inf,now,aspect]=p(actions);
    const time=p(when),obj=p(objects);
    const where=prep+' '+noun,verb=stem+end;
    const sentence=`${cap(time)} ${verb} ${adj} ${who} ${where} ${obj}.`;
    const wrap=word=>sentence.replace(' '+word+' ',' ['+word+'] ');
    const why=`Podmět „${who}“ je v množném čísle a má rod ${gender}. Přísudek má tvar „${verb}“.`;
    if(k==='agreement'){
      const joint=exam&&n(2),ending=!joint?end:[end,tail].includes('i')?'i':end==='a'&&tail==='a'?'a':'y';
      return row(`${cap(adj)} ${who}${joint?' a '+other:''} ${time} ${stem}_ ${where} ${obj}.`,
        'Koncovka přísudku',ending,p(['i','y','a'].filter(t=>t!==ending)),
        joint?`V několikanásobném podmětu „${who} a ${other}“ ${ending==='i'?'je zastoupen mužský životný rod':ending==='a'?'jsou obě jména rodu středního v množném čísle':'není mužský životný rod a nejde výhradně o jména rodu středního v množném čísle'}. Patří sem „${stem+ending}“.`:why);
    }
    if(k==='adjectives'){
      const wrong=base.slice(0,-1)+p(['í','é','á'].filter(s=>!adj.endsWith(s)));
      return row(wrap(adj).replace('['+adj+']','('+base+')'),'Tvar přídavného jména',adj,wrong,
        `Přívlastek se shoduje se jménem „${who}“ v prvním pádě množného čísla. Správně je „${adj} ${who}“.`);
    }
    if(k==='nouns'){
      const [word,pad,note]=p([[noun,num,`Ve spojení „${where}“ se ptáme na místo. Předložka zde vyžaduje ${num}. pád.`],
        [who,1,why],[obj,4,`Ptáme se „Koho nebo co ${verb}?“. Předmět „${obj}“ je ve 4. pádě.`]]);
      return row(word===obj?sentence.replace(obj+'.','['+obj+'].'):wrap(word),'Pád výrazu v závorkách',pad+'. pád',p([1,2,3,4,6,7].filter(v=>v!==pad))+'. pád',note);
    }
    if(k==='wordclasses'||k==='sentence'){
      const [w,wordclass,member]=p([[who,'podstatné jméno','podmět'],[adj,'přídavné jméno','přívlastek shodný'],
        [verb,'sloveso','přísudek'],[where,'','příslovečné určení místa'],[prep,'předložka','']].filter(v=>v[k==='wordclasses'?1:2]));
      return k==='wordclasses'?row(wrap(w),'Slovní druh',wordclass,p(['příslovce','přídavné jméno','podstatné jméno','sloveso','předložka','spojka'].filter(t=>t!==wordclass)),
        `„${w}“ je ${wordclass}. ${member?'Větný člen určujeme jako '+member+'.':'Váže na sebe jméno „'+noun+'“.'}`):
        row(wrap(w),'Větný člen',member,p(['předmět','doplněk','příslovečné určení času']),`Kdo co dělal? ${cap(who)} ${verb}. Výraz „${adj}“ rozvíjí podmět a „${where}“ určuje místo děje.`);
    }
    if(k==='verbs'){
      if(exam&&n(2))return row(wrap(verb),'Slovesný vid',aspect,aspect==='dokonavý'?'nedokonavý':'dokonavý',
        `Infinitiv „${inf}“ označuje ${aspect==='dokonavý'?'završený děj':'průběh děje bez vymezení konce'}. Tvar „${now}“ má význam ${aspect==='dokonavý'?'budoucího':'přítomného'} času.`);
      return row(`${cap(adj)} ${who} ${time} [${verb}] ${where} ${obj}.`,'Infinitiv',inf,p(actions.filter(a=>a[1]!==inf))[1],`Tvar „${verb}“ je v minulém čase. V infinitivu má podobu „${inf}“.`);
    }
    const [clause,kind,reason]=p([
      ['když se rozednilo','časová','Udává, kdy se hlavní děj odehrál.'],
      ['jakmile opadl ranní opar','časová','Vyjadřuje čas následující události.'],
      ['ačkoli se rychle stmívalo','přípustková','Děj nastal navzdory překážce.'],
      ['přestože foukal silný vítr','přípustková','Vítr hlavnímu ději nezabránil.'],
      ['protože je na to místo zavedl průvodce','příčinná','Vysvětluje důvod hlavního děje.'],
      ['jelikož se na místo vrátili','příčinná','Vysvětluje, proč k ději došlo.']
    ].filter(x=>!x[0].includes('vrátili')||end==='i'));
    const relative=exam&&n(2)?`, ${end==='i'?'kteří':end==='y'?'které':'která'} tam čekal${end} už hodinu,`:'';
    const main=`${verb} ${adj} ${who}${relative} ${where} ${obj}.`;
    if(k==='clauses')return row(`[${cap(clause)}], ${main}`,'Druh vyznačené vedlejší věty',kind,
      p(['příčinná','časová','přípustková','podmínková','účelová'].filter(t=>t!==kind)),reason);
    const simple=n(5)===0;
    const full=simple?sentence:`${cap(clause)}, ${main}`;
    return row(full.replaceAll(',',''),'Počet chybějících čárek',(full.match(/,/g)||[]).length,simple?1:relative?2:0,full);
  }

  function words(k,g){
    const {choice:p,sample,randrange:n}=g;
    const who=p(male),first=cap(p(when));
    if(k==='wordbuilding'){
      const [a,b]=sample(examples[k].rows,2);
      const parts=a[0].split(', '),pair=sample(parts,2),extra=p(b[0].split(', '));
      return row(g.shuffle([...pair,extra]).join(' · '),'Slovo, které nepatří do stejné slovní rodiny',extra,p(pair),
        `Slova „${pair.join('“ a „')}“ mají společný kořen „${a[1]}“. Slovo „${extra}“ má kořen „${b[1]}“.`);
    }
    if(k==='idioms'){
      const [context,action]=p([
        ['při stavbě modelu','stavbu modelu'],['během školního projektu','školní projekt'],
        ['při přípravě besídky','přípravu besídky'],['před soutěží','přípravu na soutěž'],
        ['v redakci','práci v redakci'],['při opravě kola','opravu kola'],
        ['na výpravě','výpravu'],['během zkoušky představení','zkoušku představení']
      ]);
      const [phrase,good,bad,reason]=p([
        ['hodil flintu do žita',`Po prvním nezdaru ${action} vzdal.`,'Navzdory potížím vytrval až do konce.','Rčení znamená vzdát se.'],
        ['pracoval jako včela','Celé hodiny se pilně věnoval práci.','Většinu času se jen rozhlížel a práci přenechal ostatním.','Přirovnání ke včele vyjadřuje píli.'],
        ['chodil kolem horké kaše','Dlouho se vyhýbal tomu, co měl ostatním sdělit.','Hned v první větě se dostal k jádru problému.','Rčení popisuje vyhýbání se hlavnímu tématu.'],
        ['uhodil hřebíček na hlavičku','Jako první přesně vystihl podstatu problému.','Jeho odhad byl úplně chybný.','Rčení znamená přesně vystihnout podstatu věci.'],
        ['přilil olej do ohně','Svou poznámkou ještě vyostřil hádku.','Včasným zásahem spor urovnal.','Přilít olej do ohně znamená zhoršit spor.'],
        ['kápl božskou','Nakonec přiznal, kdo za potíže může.','Ani po dlouhém naléhání pravdu neprozradil.','Kápnout božskou znamená přiznat pravdu.'],
        ['mlel páté přes deváté','Přeskakoval mezi tématy a nikdo mu nerozuměl.','Popsal vše přehledně a v logickém pořadí.','Výraz označuje zmatené, nesouvislé vyjadřování.'],
        ['vzal nohy na ramena','Při prvním náznaku nebezpečí utekl.','I v nebezpečí zůstal na místě.','Vzít nohy na ramena znamená rychle utéct.']
      ]);
      return {...row(`${who} ${context} ${phrase}.`,'Situace odpovídající rčení',good,bad,reason),identity:phrase};
    }
    if(k==='vocabulary'){
      const [text,yes,no,why]=p([
        ['[bedlivě] zkoumal','pozorně','namátkou','Bedlivě znamená s velkou pozorností.'],
        ['[letmo] prohlédl','zběžně','důkladně','Letmá prohlídka je krátká a zběžná.'],
        ['[bezodkladně] odeslal','ihned','později','Bez odkladu znamená ihned.'],
        ['[záměrně] ukryl','úmyslně','nedopatřením','Jednal se záměrem, tedy úmyslně.'],
        ['[opět] objevil','znovu','poprvé','Výraz opět značí opakování.'],
        ['[pečlivě] zabalil','důkladně','ledabyle','Pečlivá práce je důkladná.'],
        ['[nečekaně] získal','překvapivě','plánovaně','Událost přišla bez očekávání.'],
        ['[nedopatřením] ztratil','omylem','záměrně','Nedopatření označuje neúmyslnou chybu.']
      ]);
      const item=p(['starou mapu','cenný rukopis','rodinnou fotografii','obálku s dopisem','zápisník','svazek klíčů','výherní los','výkres','krabičku s prstenem']);
      return row(`${first} ${who} ${text} ${item}.`,'Náhrada výrazu v závorkách beze změny významu',yes,no,why);
    }
    if(k==='listed'||k==='spelling'){
      const tpl=k==='listed'?[
        ['musel b_t doma','ý','í','Být ve významu nacházet se patří k vyjmenovaným slovům.'],
        ['chtěl m_t chvíli klidu','í','ý','Mít znamená vlastnit, nejde o mytí.'],
        ['zašel um_t nádobí','ý','í','Umýt je příbuzné s vyjmenovaným slovem mýt.'],
        ['usl_šel volání o pomoc','y','i','Uslyšet souvisí se slovem slyšet.'],
        ['zahlédl za plotem malou m_š','y','i','Myš je vyjmenované slovo.'],
        ['pozoroval vodní v_r','í','ý','Otáčivý pohyb vody nazýváme vír.'],
        ['uviděl na větvi v_ra','ý','í','Výr je sova a vyjmenované slovo.'],
        ['zkoušel rozb_t ořech','í','ý','Rozbít je odvozeno od bít, tedy tlouct.'],
        ['sbíral léčivé b_liny','y','i','Bylina patří k vyjmenovaným slovům.'],
        ['začal s_pat zrní do krmítka','y','i','Sypat je vyjmenované slovo.'],
        ['uklouzl a poranil si l_tko','ý','í','Lýtko patří mezi vyjmenovaná slova.'],
        ['vyfotil mladou l_šku','i','y','Liška není příbuzná se slovem lysý.']
      ]:[
        ['poslal ke ___ mladšího bratra','mně','mě','Po předložce ke následuje 3. pád.'],
        ['čekal na ___ u školy','mě','mně','Čekal na koho? Jde o 4. pád.'],
        ['mluvil o ___ se spolužáky','mně','mě','Mluvil o kom? Jde o 6. pád.'],
        ['přijel beze ___','mě','mně','Předložka bez vyžaduje 2. pád.'],
        ['našel ___ průchod','úzký','ůzký','Na začátku slova úzký píšeme ú.'],
        ['snědl ___ koláče','půlku','púlku','Slovo půlka má uprostřed ů.'],
        ['___ několik mincí ze země','sebral','zebral','Sloveso sebrat píšeme s předponou s-.'],
        ['___ ze zídky dolů','seskočil','zeskočil','Směr dolů vyjadřuje předpona s-.'],
        ['___ si osobní rekord','zlepšil','slepšil','Změnu stavu vyjadřuje předpona z-.'],
        ['___ chybu v zápisu','objevil','oběvil','Za předponou ob- následuje základ jev.']
      ];
      const [fragment,good,bad,why]=p(tpl);
      const line=`${first} ${who} ${fragment}.`;
      return {...row(line,k==='listed'?'Písmeno do mezery':'Výraz do mezery',good,bad,line.replace(/_+/,good)+' '+why),identity:fragment};
    }
    if(k==='literature'){
      const place=p(['nad řekou','za oknem','na horizontu','za městem','nad lesem','v dáli','mezi kopci','nad polem']);
      const [agent,action]=p([['vítr','šeptal staré tajemství'],['déšť','zpíval smutnou píseň'],['mrak','se zlobil na slunce'],['měsíc','se na nás usmál'],['soumrak','se rozloučil s krajinou']]);
      const [thing,how]=p([['mlha','jako závoj'],['oblaka','jako chomáče vaty'],['světla','jako perly'],['červánky','jako plameny'],['hvězdy','jako rozsypané třpytky']]);
      if(n(2))return row(`„${cap(place)} ${agent} ${action}.“`,'Pojmenování použitého prostředku','personifikace','přirovnání',`${cap(agent)} dostává lidskou schopnost. Jde o zosobnění neboli personifikaci.`);
      return row(`„${cap(place)} ${thing} ${how}.“`,'Pojmenování použitého prostředku','přirovnání','personifikace',`Výraz „${how}“ přímo přirovnává dva jevy pomocí slova jako.`);
    }
    const [speaker,recipient]=sample(female,2);
    const [verb,other,obj]=p([['přinesu','přinese','mapu'],['pošlu','pošle','zprávu'],['ukážu','ukáže','cestu'],['půjčím','půjčí','sešit'],['vysvětlím','vysvětlí','pravidla'],['předám','předá','vzkaz'],['vrátím','vrátí','knihu']]);
    const time=p(['po škole','zítra','za hodinu','příští týden','po zkoušce','v neděli','večer','ráno']);
    const ask=n(2);
    const direct=ask?`„${cap(other)}š mi ${time} ${obj}?“`:`„${cap(verb)} ti ${time} ${obj}.“`;
    const one=ask?recipient:speaker,two=ask?speaker:recipient;
    const note=ask?`${speaker} žádá druhou dívku, aby jí vyhověla.`:`${speaker} sama slibuje, že úkol splní.`;
    return row(`${speaker} oslovila kamarádku jménem ${recipient}. ${direct}`,
      `Jméno dívky, která má úkol provést`,one,two,note+` Úkol tedy připadá na dívku jménem ${one}.`);
  }

  function narrative(){
    // Reconstruct the chain of custody or the schedule from independent events,
    // then ask about a state before, after or across two changes.
    const crew=r.sample(female,5);
    const [where,objects]=pick([
      ['V redakci',['rozhovor','titulek','anketu','fotografii','korekturu']],
      ['V oddíle',['trasu','výbavu','lékárničku','mapu','svačinu']],
      ['V divadle',['scénář','osvětlení','hudbu','oponu','výpravu']],
      ['Ve škole',['nástěnku','prezentaci','plakát','výzdobu','pozvánku']],
      ['V knihovně',['výstavu','besedu','soutěž','čtenářskou dílnu','burzu knih']]
    ]);
    const names=crew.slice(0,exam?4:3),jobs=r.sample(objects,names.length),stages=[jobs.slice()];
    const lines=[where+' si dívky rozdělily práci. '+names.map((s,i)=>s+' dostala na starost '+jobs[i]).join(', ')+'.'];
    let last=r.randrange(names.length),before=-1;
    for(const seed of seeds){
      const g=random(seed),i=last;
      const j=g.choice(names.map((_,j)=>j).filter(j=>j!==i&&j!==before));
      const proposed=exam&&stages.length>1&&g.randrange(4)===0;
      const delta=proposed?`${names[i]} a ${names[j]} zvažovaly výměnu, ale nakonec ji odmítly.`:
        g.randrange(2)?`${names[i]} a ${names[j]} si své úkoly vyměnily.`:
          `Úkoly, za které právě odpovídaly ${names[j]} a ${names[i]}, si tyto dvě dívky prohodily.`;
      lines.push(delta);
      if(!proposed)[jobs[i],jobs[j]]=[jobs[j],jobs[i]];
      stages.push(jobs.slice());
      before=i;last=j;
    }
    const idx=r.randrange(names.length),target=r.choice(names.map((_,i)=>i).filter(i=>i!==idx));
    const owner=stages[0].indexOf(jobs[target]);
    const why=names.map((s,i)=>s+' měla na konci na starosti '+jobs[i]+'.').join(' ');
    const parts=[{...answer(`Kdo měl nakonec na starosti ${jobs[idx]}?`,names[idx],why),options:names}];
    if(exam){
      const claim=r.randrange(2)?owner:(owner+1)%names.length;
      parts.push(judge(`${names[target]} měla nakonec na starosti úkol, který původně dostala ${names[claim]}.`,owner===claim,
        `Původně měla ${jobs[target]} na starosti ${names[owner]}. Nakonec za tento úkol odpovídala ${names[target]}.`));
    }
    return {passage:lines.join(' '),prompt:'Odpověz podle toho, jak se měnilo rozdělení práce.',parts};
  }

  function orderText(){
    const [hero,friend]=r.sample(female,2);
    const [where,thing,inside,loc]=pick([
      ['v antikvariátu','starou knihu','založený dopis','dopise'],['v kabinetě','zapomenutou složku','plánek školy','plánku školy'],
      ['ve sklepě','plechovou krabici','svazek klíčů','svazku klíčů'],['v archivu','malou obálku','zažloutlý výstřižek','výstřižku'],
      ['na půdě','proutěnou truhlu','kožený deník','deníku'],['v muzeu','tajnou zásuvku','zaprášený sešit','sešitě']
    ]);
    const steps=[`${cap(pick(when))} našla ${hero} ${where} ${thing}.`,`Když ji otevřela, objevila uvnitř ${inside}.`];
    let last=loc;
    const clues=[['u kašny','malý balíček','balíčku'],['v altánu','přeložený lístek','lístku'],['v knihovně','červený zápisník','zápisníku'],
      ['na radnici','dřevěný kufřík','kufříku'],['v divadle','popsaný plakát','plakátu'],['v šatně','pozvánku na výstavu','pozvánce'],
      ['v podchodu','zarámovaný obrázek','obrázku'],['na nádraží','cestovní kufr','kufru'],['v kavárně','pohlednici','pohlednici'],
      ['u rybníka','lahvičku','lahvičce'],['na zahradě','pestrou stuhu','stuze'],['v klubovně','velkou krabici','velké krabici']];
    let pool=clues.slice();
    const nouns=[inside];
    for(const [i,seed] of seeds.entries()){
      const g=random(seed);
      if(!pool.length)pool=clues.slice();
      const [spot,next,name]=pool.splice(g.randrange(pool.length),1)[0];
      const receiver=i%2?hero:friend;
      const link=i<clues.length?'':`Po ${i}. zastávce `;
      const intro=link?'na':'Na';
      steps.push(g.randrange(2)?
        `${link}${intro} ${last} byl vzkaz. ${receiver} se podle něj vydala na další místo a ${spot} našla ${next}.`:
        `${link}${intro} ${last} si ${receiver} všimla drobného nápisu. Podle této nápovědy objevila ${spot} ${next}.`);
      last=name;nouns.push(next);
    }
    const indices=steps.map((_,i)=>i),order=r.shuffle(indices);
    if(order.every((x,j)=>x===j))order.reverse();
    const format=arr=>arr.map(i=>label(order.indexOf(i))).join('-');
    const correct=format(indices);
    const variants=indices.slice(1).map(i=>{
      const perm=indices.slice();[perm[i-1],perm[i]]=[perm[i],perm[i-1]];return format(perm);
    });
    return {passage:order.map((j,i)=>label(i)+') '+steps[j]).join('\n\n'),
      prompt:'Které pořadí částí vytvoří souvislé vyprávění?',answer:correct,options:[correct,...r.sample(variants,3)],
      explanation:`Nejprve musí ${hero} najít ${thing}. Každá další stopa odkazuje na předchozí nález. Sleduj pořadí ${nouns.join(' → ')}. Správně je ${correct}.`};
  }

  function readingPoem(){
    // Erben's text is fixed. Derive questions about its wording and compare it
    // with an independently composed passage. Never attribute new text to Erben.
    const scenes=[
      [4652,2,'hlasitý projev dítěte','dítě křičí z plna hrdla','se z kočárku ozval pronikavý dětský křik','v kočárku tiše spalo malé dítě'],
      [4654,4,'tiché přibližování','postava se ke stolu plíží tiše','se někdo neslyšně přikradl až ke dveřím','někdo s hlasitým dupáním vběhl do domu'],
      [4656,6,'varování před cestou k vodě','matka dceru od cesty zrazuje','dědeček dětem domlouval, ať k řece raději nechodí','dědeček pozval děti na výlet k řece'],
      [4658,4,'obava z příchodu večera','žena přímo pojmenovává obavu z večera','se hosté děsili chvíle, kdy nastane večer','se všichni těšili, až přijde večer'],
      [4660,7,'přirovnání světla k měsíčnímu svitu','plamen svítí jako měsíček','se okna leskla jako měsíc na nočním nebi','slunce zbarvilo okna do ruda'],
      [4662,5,'opakované zvednutí předmětu','po položení stříbra následuje další zdvihnutí','někdo zvedl minci, odložil ji a vzápětí ji znovu zvedl','ležela mince, které se nikdo nedotkl'],
      [4664,4,'světlo v pozdní hodině','lampa svítí ještě v jedenáct hodin','svítila i o půlnoci jediná lampa','po setmění zhasla úplně všechna světla'],
      [4666,4,'čekání na někoho, kdo odešel do ciziny','milý se z ciziny dosud nevrátil','ještě čekali na návrat syna ze zahraničí','už všichni vítali syna po návratu z ciziny'],
      [4668,5,'zvonění podkov','podkovičky koně zvoní','se ozvalo cinkání koňských podkov','se rozezněly pouze kostelní zvony'],
      [4670,7,'klepání po příjezdu','pán seskočí z koně a zaklepe','jezdec seskočil z koně a zaklepal na vrata','jezdec projel kolem bez zastavení'],
      [4672,4,'protiklad zimy venku a tepla uvnitř','venku je mráz a uvnitř hřejí kamna','venku mrzlo, ale v chalupě bylo u krbu horko','byla ledová zima na ulici i uvnitř domu'],
      [4674,4,'práce se lnem','děvčata předou len','začaly ženy příst len','začaly ženy zpracovávat výhradně vlnu']
    ];
    const [id,size,theme,why,yes,no]=pick(scenes);
    const excerpt=items[id].passage.split('\n').slice(0,size);
    const place=r.sample(['na samotě','na kraji vsi','pod hradem','za mostem','v podhradí','poblíž lesa','nedaleko mlýna','u nádraží','v malé osadě','za humny','v sousední obci','v údolí'],Math.min(12,seeds.length));
    const intro=r.sample(['Jednoho dne','O prázdninách','Na začátku roku','V pondělí','Před lety','Jednou','Minulý týden','V neděli','O víkendu','Včera','V úterý','Na konci roku'],Math.min(12,seeds.length));
    const flags=seeds.map(s=>random(s).randrange(2)===1);
    if(flags.length>1&&flags.every(x=>x===flags[0]))flags[flags.length-1]=!flags[0];
    const notes=flags.map((ok,i)=>`${letters[i]}) ${intro[i%intro.length]} ${place[i%place.length]} ${ok?yes:no}.`);
    const parts=flags.map((ok,i)=>judge(`Text ${letters[i]} a Erbenova ukázka mají společný uvedený motiv.`,ok,
      `V básni ${why}. V textu ${letters[i]} ${ok?'se stejný motiv objevuje':'tento motiv chybí'}.`));
    if(exam){
      const i=r.randrange(size);
      const word=r.choice(excerpt[i].match(/\p{L}+/gu));
      const count=excerpt.filter(line=>line.toLowerCase().match(/\p{L}+/gu)?.includes(word.toLowerCase())).length;
      parts.push(answer(`V kolika verších básně najdeš přesně tvar „${word}“? Nerozlišuj velká a malá písmena.`,count,
        `Počítej řádky s celým slovem „${word}“. Tento tvar obsahují verše s čísly ${excerpt.map((s,j)=>s.toLowerCase().match(/\p{L}+/gu)?.includes(word.toLowerCase())?j+1:null).filter(Boolean).join(', ')}.`));
    }
    return {prompt:`Porovnej motiv „${theme}“ v básni a v krátkých textech.`,
      passage:'K. J. Erben · Kytice\n'+excerpt.join('\n')+'\n\nTexty k porovnání\n'+notes.join('\n'),parts,
      source_label:'K. J. Erben · Kytice / Odraz · doprovodné texty'};
  }

  if(key==='reading')return narrative();
  if(key==='composition')return orderText();
  if(key==='web-reading')return readingPoem();
  const grouped={
    'spelling-group':['listed','spelling','agreement','punctuation'],
    'forms-group':['wordclasses','verbs','nouns','adjectives'],
    'syntax-group':['sentence','clauses','sentence','clauses'],
    'words-group':['idioms','vocabulary','wordbuilding','vocabulary']
  }[key];
  const order=grouped?r.shuffle(grouped):[key];
  const sampleRows=seeds.map((s,i)=>{
    const topic=order[i%order.length];
    const fn=['wordbuilding','idioms','vocabulary','listed','spelling','literature','speech'].includes(topic)?words:syntax;
    return distinct(random(s),g=>fn(topic,g));
  });
  if(grouped&&sampleRows.length>4){
    // Even an extended exam group must have exactly four graded decisions.
    const parts=order.map((_,j)=>{
      const pack=sampleRows.filter((_,i)=>i%4===j),correct=r.randrange(2)===1;
      const mistake=correct?-1:r.randrange(pack.length);
      const text=pack.map((x,i)=>x.text+' — '+x.ask+' – '+(i===mistake?x.no:x.yes)).join(' ');
      return judge(text,correct,pack.map(x=>'Správně je „'+x.yes+'“. '+x.why).join(' '));
    });
    return {prompt:'Rozhodni, zda jsou v dané skupině správné všechny navržené odpovědi.',parts};
  }
  const passage=sampleRows.map((x,i)=>letters[i]+') '+x.text).join('\n\n');
  const prompt=sampleRows[0].ask;
  const why=sampleRows.map((x,i)=>`${letters[i]}) ${x.yes} – ${x.why}`).join('\n');
  if(!grouped&&key!=='idioms'&&sampleRows.every(x=>x.ask===prompt)&&sampleRows.length<=4&&r.randrange(3)===0){
    const option=bits=>sampleRows.map((x,i)=>bits&(1<<i)?x.no:x.yes).join(' · ');
    const choices=r.sample(Array.from({length:2**sampleRows.length-1},(_,j)=>j+1),3);
    const target=(prompt.charAt(0).toLowerCase()+prompt.slice(1))
      .replace(/^koncovka /,'koncovku ').replace(/^náhrada /,'náhradu ');
    const question=key==='speech'?'Která dívka má v každé ukázce splnit úkol? Vyber jména v pořadí ukázek.':
      'U každé ukázky urči '+target+'. Vyber odpovědi v pořadí ukázek.';
    return {passage,prompt:question,options:[option(0),...choices.map(option)],answer:option(0),explanation:why};
  }
  if(!grouped&&['listed','agreement','spelling','nouns','adjectives','verbs','wordclasses','punctuation','speech','wordbuilding'].includes(key)&&r.randrange(2)===0){
    const open=['listed','agreement','adjectives','wordclasses','punctuation','speech','wordbuilding'].includes(key);
    return {passage,prompt:'Vyřeš zadání ke každé ukázce.',parts:sampleRows.map((x,i)=>({
      ...answer(letters[i]+') '+x.ask+(key==='wordbuilding'?' (vypiš celé slovo)':''),x.yes,x.why),
      options:open?undefined:[x.yes,x.no]
    }))};
  }
  return {passage,prompt:'Posuď, zda je navržené řešení u každé ukázky správné.',
    parts:sampleRows.map((x,i)=>{
      const ok=r.randrange(2)===1;
      return judge(`${letters[i]}) ${x.ask} – ${ok?x.yes:x.no}`,ok,'Správně je „'+x.yes+'“. '+x.why);
    })};
}
