// A seed describes the entire construction. Rebuild answers only for grading.
export function synthesize(subject,key,r,ctx){
  const {randint:int,shuffle,choice:pick,sample}=r;
  const {F,add,sub,mul,divide,items,makeVariant}=ctx;
  const yes=()=>int(0,1)===1;
  const num=(prompt,answer,explanation)=>({prompt,answer:String(answer),explanation});
  const group=(passage,parts,prompt='Vyřeš následující úlohy.')=>({passage,parts,prompt});
  const test=(prompt,truth,why)=>({...num(prompt,truth?'Ano':'Ne',why),options:['Ano','Ne']});
  const select=(prompt,answer,others,explanation)=>({...num(prompt,answer,explanation),options:[answer,...others].map(String)});
  const fmt=n=>String(n).replace('.',',');
  const ratio=(n,d)=>String(F(n,d));
  const spaced=v=>v<0?'− '+Math.abs(v):'+ '+v;
  const steps=(prompt,parts,answer)=>num(prompt,answer,parts.join('\n'));
  const rounded=n=>Math.round(n*1e8)/1e8;
  const ordinal=['první','druhé','třetí','čtvrté'];
  // Compile a path of affine changes forwards, then choose which observation is hidden.
  // Amounts are integral at every intermediate stop, including all rate changes.
  function transformations(){
    const price=key==='percent'&&yes();
    const [context,unit]=price?pick([
      ['Cena sportovního vybavení v prodejně','Kč'],['Cena víkendového pobytu pro rodinu','Kč'],
      ['Cena ročního členství v klubu','Kč'],['Cena jízdního kola v e-shopu','Kč'],
      ['Cena sady učebnic pro celou třídu','Kč']
    ]):pick([['Množství vody v nádrži','l'],['Hmotnost zásob ve skladu','kg'],['Délka kabelu na cívce','m'],
      ['Množství barvy v zásobníku','l'],['Hmotnost papíru ve sběrně','kg']]);
    const n=int(2,4), kinds=shuffle(['rate',...Array.from({length:n-1},()=>pick(['offset','offset','rate']))]);
    if(key==='word_problems'||key==='equations')kinds[kinds.indexOf('offset')>=0?kinds.indexOf('offset'):n-1]='factor';
    const edges=kinds.map(k=>{
      const sign=yes()?1:-1;
      if(k==='offset')return {a:1,b:1,delta:sign*int(1,9)*20};
      let [a,b]=k==='factor'?pick([[2,1],[3,1],[1,2]]):pick([[1,4],[1,5],[1,10],[2,5],[1,2]]);
      return k==='factor'?{a,b,delta:0,factor:true}:{a:b+sign*a,b,delta:0};
    });
    let path;
    // Search a feasible initial amount. A failed divisibility check discards the whole path.
    const options=[];
    for(let start=price?1000:120;start<=(price?12000:1800);start+=price?20:5){
      const values=[start];
      for(const {a,b,delta} of edges){
        const next=values.at(-1)*a/b+delta;
        if(!Number.isInteger(next)||next<=0||values.includes(next))break;
        values.push(next);
      }
      if(values.length===n+1)options.push(values);
    }
    if(!options.length)return null;
    path=pick(options);
    const action=e=>{
      if(e.delta)return (e.delta>0?'zvýšení o ':'snížení o ')+Math.abs(e.delta)+' '+unit;
      if(e.factor)return e.b===2?'snížení na polovinu':e.a===2?'zvýšení na dvojnásobek':'zvýšení na trojnásobek';
      if(key==='fractions'||(key!=='percent'&&yes()))return (e.a>e.b?'zvýšení o ':'snížení o ')+ratio(Math.abs(e.a-e.b),e.b)+' aktuální hodnoty';
      return (e.a>e.b?'zvýšení o ':'snížení o ')+Math.round(Math.abs(e.a-e.b)*100/e.b)+' %';
    };
    const labels=edges.map(action);
    const pos=i=>i===0?'na začátku':i===n?'na konci':'po '+ordinal[i-1]+' změně';
    const hint=(from,to)=>{
      const notes=[];
      for(let i=from;i!==to;){
        const next=i+Math.sign(to-i),e=edges[Math.min(i,next)],back=next<i;
        const op=e.delta?spaced(back?-e.delta:e.delta):'· '+ratio(back?e.b:e.a,back?e.a:e.b);
        notes.push(`${back?'Zpětně přes':'Použij'} ${Math.max(i,next)}. změnu → ${path[i]} ${op} = ${path[next]} ${unit}.`);
        i=next;
      }
      return notes;
    };
    const hidden=key==='percent'&&n>2&&yes()?edges.findIndex(e=>!e.delta&&!e.factor):-1;
    const known=pick([n,n,0]);
    const target=known===0?n:0;
    const passage=`${context} se postupně mění. Každá změna vychází z hodnoty po předchozím kroku.\n${labels.map((t,i)=>`${i+1}. ${i===hidden?(edges[i].a>edges[i].b?'zvýšení':'snížení')+' o neznámý počet procent':t}`).join('\n')}`;
    if(hidden>=0){
      const e=edges[hidden],pct=Math.round(Math.abs(e.a-e.b)*100/e.b);
      return {...steps(`O kolik procent se hodnota změnila v kroku číslo ${hidden+1}? Odpověz kladným číslem v procentech.`,
        [...hint(0,hidden),...hint(n,hidden+1),`Rozdíl ${Math.abs(path[hidden]-path[hidden+1])} vyděl hodnotou před změnou (${path[hidden]}) a násob stem. Vyjde ${pct} %.`],pct),
        passage:passage+`\nPočáteční hodnota byla ${path[0]} ${unit}, konečná ${path[n]} ${unit}.`};
    }
    const parts=[steps(`Urči hodnotu ${pos(target)}. Výsledek uveď v jednotkách ze zadání.`,hint(known,target),path[target])];
    const delta=Math.abs(path[0]-path[n]);
    if(key==='percent'&&100*delta%path[0]===0){
      parts.push(num('O kolik procent se liší konečná hodnota od počáteční? Urči velikost změny v procentech.',100*delta/path[0],`Základem je počáteční hodnota. Počítej ${delta} : ${path[0]} · 100 = ${100*delta/path[0]} %.`));
    }else if(n>2){
      const pivot=pick([1,...Array.from({length:n-1},(_,i)=>i+1)].filter(i=>i!==known));
      parts.push(steps(`Jaká byla hodnota ${pos(pivot)}?`,hint(known,pivot),path[pivot]));
    }
    const text=passage+`\nHodnota ${pos(known)} činila ${path[known]} ${unit}.`;
    return parts.length===1?{...parts[0],passage:text}:group(text,parts);
  }
  function membership(){
    const [groupName,first,second]=pick([['oddílu','žáků','žákyň'],['kroužku','chlapců','dívek'],['souboru','zpěváků','zpěvaček'],['týmu','hráčů','hráček']]);
    const [p,q]=sample([20,25,30,40,50,60,70,75,80],2);
    const cases=[];
    for(let before=10;before<=100;before++){
      const left=p*before/100;
      if(!Number.isInteger(left))continue;
      for(let addA=0;addA<=12;addA++){
        const after=100*(left+addA)/q,addB=after-before-addA;
        if(Number.isInteger(addB)&&addB>=0&&addB<=12&&addA+addB>=5)cases.push({before,left,after,addA,addB});
      }
    }
    if(!cases.length)return null;
    const {before,left,after,addA,addB}=pick(cases);
    const passage=`V ${groupName} byl původně podíl ${first} ${p} %. Potom se přihlásilo ${addA+addB} nových členů. Z toho byl počet ${first} ${addA} a počet ${second} ${addB}. Nikdo neodešel. Podíl ${first} je nyní ${q} %.`;
    return group(passage,[num('Kolik členů bylo ve skupině původně?',before,
      `Označ původní počet x. Počet ${first} po změně lze vyjádřit dvěma způsoby. Po vynásobení stem platí ${p}x + ${100*addA} = ${q}(x + ${addA+addB}). Odtud ${p-q}x = ${q*(addA+addB)-100*addA}, tedy x = ${before}.`),
      num(`Jaký je nyní počet ${second}?`,after-left-addA,`Počet všech členů je ${after}. Zbývajících ${100-q} % z tohoto počtu je ${after-left-addA}.`)]);
  }
  function sales(){
    const [a,b]=sample([10,15,20,25,30,35,40,50],2);
    const price=int(5,36)*200, reduced=price*(100-a)*(100-b)/10000;
    const alt=int(25,65),second=price*(100-alt)/100;
    const product=pick(['stan','batoh','kufr','monitor','dalekohled','spací pytel','kočárek']);
    const reverse=yes();
    const passage=`Dva obchody prodávaly stejný ${product} za stejnou původní cenu. První obchod ho zlevnil o ${a} % a pak ještě o ${b} % z již snížené ceny. Ve druhém obchodě proběhla jediná sleva o ${alt} %. ${reverse?'V prvním obchodě nyní stojí '+fmt(reduced)+' Kč.':'Před slevami stál '+price+' Kč.'}`;
    const first=reverse?num('Urči původní cenu v korunách.',price,`Po obou slevách zbývá ${100-a}/100 · ${100-b}/100 původní ceny. Částku ${fmt(reduced)} vyděl tímto součinem. Vyjde ${price} Kč.`):
      num('Kolik stojí zboží po druhém zlevnění v prvním obchodě? Výsledek uveď v korunách.',F(price*(100-a)*(100-b),10000),`Po první slevě stojí ${price*(100-a)/100} Kč. Zbývá zaplatit ${100-b} % z této částky, tedy ${fmt(reduced)} Kč.`);
    return group(passage,[first,num('O kolik korun se liší konečné ceny v obou obchodech? Uveď nezápornou hodnotu.',F(Math.abs(price*(100-a)*(100-b)-second*10000),10000),
      `Druhý obchod požaduje ${100-alt} % z ${price} Kč, tedy ${second} Kč. Rozdíl oproti ${fmt(reduced)} Kč je ${fmt(rounded(Math.abs(second-reduced)))} Kč.`)]);
  }
  function ledger(){
    const [context,a,b,unit]=pick([
      ['U pokladny kina prodávali','běžných vstupenek','zlevněných vstupenek','Kč'],
      ['V papírnictví prodávali','velkých sešitů','malých sešitů','Kč'],
      ['V pekárně prodávali','koláčů','rohlíků','Kč'],
      ['V půjčovně účtovali pronájem','kol','koloběžek','Kč'],
      ['V přístavu nakládali','velkých beden','malých beden','kg']
    ]);
    const first=int(3,14),second=int(2,first-1),k=unit==='kg'?1:pick([2,5,10]);
    const v=first*k,w=second*k;
    const x=int(6,42),y=int(8,36),total=x*v+y*w;
    const ratioMode=key==='ratio'||(key==='word_problems'&&yes());
    const rel=key==='systems'&&yes()&&x!==y;
    const gcd=(a,b)=>b?gcd(b,a%b):a, factor=gcd(x,y),u=x/factor,vv=y/factor;
    const price=unit==='Kč';
    const intro=`${context} dva druhy položek. ${price?'Cena':'Hmotnost'} jednoho kusu je u ${a} ${v} ${unit}, u ${b} ${w} ${unit}.`;
    const detail=ratioMode?`Poměr počtu ${a} k počtu ${b} je ${ratio(x,y).replace('/', ' : ')}${x%y===0?' : 1':''}.`:
      rel?`Počet ${a} byl o ${Math.abs(x-y)} ${x>y?'vyšší':'nižší'} než počet ${b}.`:`Celkem šlo o ${x+y} kusů.`;
    const passage=`${intro} ${detail} Celková ${price?'částka':'hmotnost'} byla ${total} ${unit}.`;
    const explanation=ratioMode?`Poměr lze zapsat jako ${x} : ${y}. Těmto počtům odpovídá ${x} · ${v} + ${y} · ${w} = ${total} ${unit}. Protože větší násobek by dal větší součet, jde o jediné řešení.`:
      rel?`Označ počet ${b} jako y. Potom ${v}(y ${spaced(x-y)}) + ${w}y = ${total}, takže ${v+w}y = ${y*(v+w)}. Vyjde y = ${y}, druhá skupina má ${x} kusů.`:
        `Pokud by všechny kusy měly nižší hodnotu, vyšlo by ${(x+y)*w} ${unit}. Rozdíl ${total-(x+y)*w} ${unit} vyděl rozdílem na jeden kus (${v-w} ${unit}). Výsledkem je ${x}, do celku chybí ${y}.`;
    const moved=int(2,Math.min(x-1,y-1)),swap=yes();
    return group(passage,[swap?num(`Urči počet ${a}.`,x,explanation):num(`Urči počet ${b}.`,y,explanation),
      num(`Jaká by byla celková ${price?'částka':'hmotnost'} v ${unit}, kdyby se počet ${a} ${swap?'snížil':'zvýšil'} o ${moved} a počet ${b} se o stejný počet ${swap?'zvýšil':'snížil'}?`,
        total+(swap?-1:1)*moved*(v-w),`Každá výměna změní součet o ${v-w} ${unit}. K částce či hmotnosti ${total} tedy ${swap?'odečti':'přičti'} ${moved} · ${v-w}.`)]);
  }
  // Compose an expression tree rather than substituting into a fixed expression.
  function expression(){
    const fraction=key==='fractions',power=key==='powers';
    const leaf=()=>{
      let v=int(2,14),d=fraction?int(2,11):1;
      if(power&&yes())return yes()?{s:'√'+v*v,n:F(v)}:{s:'(−'+v+')²',n:F(v*v)};
      if(!fraction&&yes())v=-v;
      return {s:fraction?'('+v+'/'+d+')':v<0?'(−'+(-v)+')':String(v),n:F(v,d)};
    };
    const pool=Array.from({length:int(4,6)},leaf),history=[];
    if(power){const root=int(2,7);pool[0]={s:'(−'+root+')³',n:F(-(root**3))}}
    let times=0;
    while(pool.length>1){
      const i=int(0,pool.length-2),a=pool[i],b=pool[i+1];
      const ops=pool.length===2&&!times?['·']:['+','−','·',...(Number(b.n)?[':']:[])];
      const op=pick(ops),value=({'+':add,'−':sub,'·':mul,':':divide})[op](a.n,b.n);
      if(op==='·'||op===':')times++;
      if(Math.abs(value.n)>3000||value.d>420||!Number(value))return null;
      history.push(`${a.s} ${op} ${b.s} = ${value}`);
      pool.splice(i,2,{s:`(${a.s} ${op} ${b.s})`,n:value});
    }
    const result=pool[0];
    return {...steps('Vypočítej hodnotu výrazu. Výsledek zapiš přesně.',history,result.n),passage:result.s.slice(1,-1)};
  }
  function linear(){
    const x=int(-12,18),parts=[],amount=int(3,5);
    let a=0,b=0;
    for(let i=0;i<amount;i++){
      const factor=int(2,7)*(i&&yes()?-1:1),multi=int(1,4),offset=int(1,12)*(yes()?1:-1);
      parts.push((i?spaced(factor):factor)+'('+(multi===1?'':multi)+'x '+spaced(offset)+')');
      a+=factor*multi;b+=factor*offset;
    }
    if(!a||Math.abs(a)>25||!b)return null;
    const lhs=parts.join(' '),c=int(2,10),d=(a-c)*x+b;
    const reduced=`Po roznásobení a sečtení podobných členů vyjde ${a}x ${spaced(b)}.`;
    if(key==='algebra')return group(lhs,[num('Jaký je po úpravě koeficient u x?',a,reduced),
       num(`Vypočítej hodnotu výrazu pro x = ${x}.`,a*x+b,`Dosazení dává ${a} · (${x}) ${spaced(b)} = ${a*x+b}.`)]);
    if(a===c)return null;
    const sign=key==='inequalities'?pick(['<','>','≤','≥']):'=';
    const passage=lhs+' '+sign+' '+c+'x '+spaced(d);
    const why=reduced+` Po převedení členů dostaneš ${a-c}x ${sign} ${d-b}.`;
    if(sign==='=')return {...num('Vyřeš rovnici. Zapiš hodnotu x.',x,why+` Obě strany vyděl číslem ${a-c}. Vyjde x = ${x}.`),passage};
    const upper=['<','≤'].includes(sign)===(a>c),strict=sign==='<'||sign==='>';
    const answer=x+(strict?(upper?-1:1):0);
    return {...num(`Urči ${upper?'největší':'nejmenší'} celé číslo, které splňuje nerovnici.`,answer,
      why+` ${a<c?'Při dělení záporným číslem se znaménko nerovnosti obrátí. ':''}Hranicí je ${x}. ${strict?'Hranice do řešení nepatří.':'Hranice do řešení patří.'} Hledané číslo je ${answer}.`),passage};
  }
  function progression(){
    const changes=Array.from({length:int(3,5)},()=>int(2,10)*(yes()?1:-1));
    const gain=changes.reduce((s,n)=>s+n,0);
    if(gain<3||changes.every(n=>n>0))return null;
    const initial=int(35,60),at=int(13,27),mark=int(75,118);
    const track=[initial];
    for(let i=0;track.at(-1)<=mark||i<=at;i++)track.push(track.at(-1)+changes[i%changes.length]);
    const first=track.findIndex(v=>v>mark),full=Math.floor(at/changes.length),rem=at%changes.length;
    return group(`Na počítadle je na začátku číslo ${initial}. Střídají se pokyny v tomto pořadí.\n${changes.map(n=>(n<0?'Odečti ':'Přičti ')+Math.abs(n)).join(' → ')}\nV každém kroku se provede jediný pokyn. Po posledním se pokračuje znovu od prvního.`,
      [num(`Co ukáže počítadlo po ${at}. kroku?`,track[at],`Po každém celém cyklu přibude ${gain}. Po ${full} cyklech je na počítadle ${initial+full*gain}. Zbývá provést ${rem} pokynů. Výsledek je ${track[at]}.`),
        num(`Ve kterém kroku hodnota poprvé překročí ${mark}?`,first,`Maximum v prvním cyklu je ${Math.max(...track.slice(1,changes.length+1))}. V dalších cyklech roste vždy o ${gain}. Před ${first}. krokem bylo dosavadní maximum ${Math.max(...track.slice(0,first))}, pak se zobrazí ${track[first]}.`)]);
  }
  function distribution(){
    const data=sample([1,2,3,4,5,6,7,8,9,10],5),scale=int(2,16),sum=data.reduce((a,b)=>a+b,0),i=int(0,4);
    const j=(i+int(1,4))%5,loss=int(1,data[i]),bonus=int(2,7);
    const total=sum*scale, revised=total+(bonus-loss)*scale;
    const claims=[
      [`Ve dnech ${i+1} a ${j+1} se dohromady vyrobilo víc než třetina všech kusů.`,3*(data[i]+data[j])>sum,`Tři součty za tyto dva dny dávají ${3*(data[i]+data[j])*scale} kusů. Celkový počet je ${total}.`],
      [`Průměrná denní výroba byla alespoň ${Math.floor(total/5)+int(0,1)} kusů.`,null,`Počet kusů ${total} vyděl pěti. Průměr je ${fmt(total/5)}.`],
      [`Kdyby se v den číslo ${i+1} vyrobilo o ${loss*scale} kusů méně a v den číslo ${j+1} o ${bonus*scale} kusů více, celková výroba by vzrostla alespoň o 10 %.`,10*revised>=11*total,`Nový součet je ${revised} kusů. Pro růst o 10 % je třeba nejméně ${fmt(total*11/10)} kusů.`]
    ];
    claims[1][1]=total/5>=Number(claims[1][0].match(/\d+/)[0]);
    const plot=key==='graphs';
    return {...group((plot?'Graf ukazuje denní výrobu v celých baleních.':'Počty vyrobených balení za pět po sobě jdoucích dnů byly postupně '+data.join(', ')+'.')+` Každé balení obsahuje ${scale} kusů.`,
      shuffle(claims).map(c=>test(...c)),'Rozhodni u každého tvrzení, zda je pravdivé.'),graph:plot?data:[]};
  }
  function geometry(){
    const [x,y,z]=pick([[3,4,5],[5,12,13],[8,15,17],[7,24,25],[20,21,29],[12,35,37],[9,40,41]]);
    let k=int(2,12),a=x*k,b=y*k,c=z*k,scale=int(2,6);
    const border=int(1,Math.floor((a-1)/2));
    if(key==='similarity'){
      const orig=pick([['fotografie','fotografii'],['mapy','mapu'],['předlohy','předlohu']]);
      return group(`Šířka původní ${orig[0]} je ${a} mm a její úhlopříčka měří ${c} mm. Při zvětšení této obdélníkové plochy se zachoval poměr stran. Obsah se zvětšil na ${scale*scale}násobek původního obsahu.`,
        [num('Jaká je výška zvětšeniny v mm?',b*scale,`Z Pythagorovy věty dostaneš původní výšku √(${c}² − ${a}²) = ${b} mm. Poměr délek je √${scale*scale} = ${scale}.`),
        num('O kolik mm se zvětšil obvod?',2*(a+b)*(scale-1),`Původní obvod je ${2*(a+b)} mm. Rozdíl obvodů je původní obvod násobený číslem ${scale-1}.`)]);
    }
    if(key==='circles'){
      const d=int(3,24),R=d+int(2,11),pieces=pick([2,4,8]),slices=int(1,pieces-1);
      const inner=F(314*(R*R-d*d)*slices,100*pieces);
      return group(`Ze dvou soustředných kružnic s průměry ${2*d} cm a ${2*R} cm vzniklo mezikruží. Rozdělíme ho na ${pieces} stejných částí pomocí paprsků ze středu. Spojíme ${slices} sousedních částí do jednoho výřezu. Počítej s π = 3,14.`,
        [num('Urči obsah výřezu v cm².',inner,`Odečti obsahy kruhů s poloměry ${R} a ${d} cm. Výsledek vynásob zlomkem ${slices}/${pieces}.`),
         num('Urči obvod výřezu v cm.',add(F(628*(R+d)*slices,100*pieces),2*(R-d)),`Sečti oba oblouky 2 · 3,14 · (${R} + ${d}) · ${slices}/${pieces} a dvě přímé části délky ${R-d} cm.`)]);
    }
    if(key==='angles'){
      const [m,n]=sample([2,3,4,5,6,7],2),u=int(4,Math.floor(156/(m+n))),v=180-u*(m+n);
      const ext=yes();
      return group(`V trojúhelníku ABC jsou vnitřní úhly u vrcholů A a B v poměru ${m} : ${n}. ${ext?'Vedlejší úhel k vnitřnímu úhlu u C má velikost '+(180-v):'Vnitřní úhel u C má velikost '+v}°. Bod D leží na straně BC a polopřímka AD je osou úhlu BAC.`,
      [num('Vypočítej velikost úhlu BAD ve stupních.',m*u/2===Math.floor(m*u/2)?m*u/2:F(m*u,2),`Na úhly u A a B zbývá ${180-v}°. Jeden díl má ${u}°. Úhel u A rozděl na poloviny.`),
      num('Vypočítej velikost úhlu ADC ve stupních.',F(2*(180-v)-m*u,2),`V trojúhelníku ADC znáš úhel u C (${v}°) a polovinu úhlu u A (${fmt(m*u/2)}°). Oba odečti od 180°.`)]);
    }
    if(key==='construction'){
      let [a,b]=sample(Array.from({length:26},(_,j)=>j+3),2),step=int(2,Math.min(5,a,b)),lo=Math.abs(a-b),hi=a+b;
      const candidates=Array.from({length:hi},(_,i)=>i).filter(i=>i>lo&&i%step===0);
      return group(`Dvě strany trojúhelníku mají délky ${a} cm a ${b} cm. Délka třetí strany v centimetrech je kladným násobkem čísla ${step}.`,
       [num('Kolik různých délek může mít třetí strana?',candidates.length,`Třetí strana musí být delší než ${lo} cm a kratší než ${hi} cm. Vyhovují násobky ${candidates.join(', ')}.`),
        num('Jaký největší obvod v centimetrech může mít tento trojúhelník?',hi+candidates.at(-1),`Nejdelší přípustná strana má ${candidates.at(-1)} cm. Přičti délky obou známých stran.`)]);
    }
    if(key==='symmetry'){
      const from=[int(-9,9),int(-9,9)],center=[int(-5,5),int(-5,5)];
      let [a,b]=from;
      const rules=[],trace=[];
      for(const type of shuffle([0,1,2]).slice(0,yes()?2:3)){
        if(type===0){b=-b;rules.push('osová souměrnost podle osy x')}
        if(type===1){[a,b]=[b,a];rules.push('osová souměrnost podle přímky y = x')}
        if(type===2){a=2*center[0]-a;b=2*center[1]-b;rules.push('středová souměrnost se středem S = ['+center.join(' ; ')+']')}
        trace.push('['+[a,b].join(' ; ')+']');
      }
      const why='Podle osy x se mění znaménko druhé souřadnice, podle přímky y = x se souřadnice prohodí. Při středové souměrnosti platí A′ = 2S − A. Postupně vyjde '+trace.join(' → ')+'.';
      return group(`Bod A = [${from.join(' ; ')}] zobraz postupně podle níže uvedených pravidel. Pokaždé pracuj s výsledkem předchozího kroku.\n${rules.map((s,i)=>i+1+'. '+s).join('\n')}`,
       [num('Urči souřadnici x výsledného bodu.',a,why),num('Urči souřadnici y výsledného bodu.',b,why)]);
    }
    if(key==='solids'||key==='units'){
      const w=int(20,65),h=int(3,16),l=int(25,92),fill=int(1,h-1),blocks=int(2,6),side=int(2,Math.min(fill+1,5));
      if(side>fill||side*blocks>l||blocks*side**3>=w*l*(h-fill))return null;
      return group(`Nádrž tvaru kvádru má vnitřní rozměry dna ${fmt(l/10)} dm a ${w} cm, výšku ${h} cm. Voda sahá do výšky ${fill} cm. Na dno položíme vedle sebe kovové kostky o hraně ${side} cm. Počet kostek je ${blocks}. Jsou celé ponořené.`,
       [num('O kolik milimetrů se hladina zvedne? Výsledek můžeš zapsat zlomkem.',F(10*blocks*side**3,w*l),`Vytlačený objem je ${blocks} · ${side}³ cm³. Vyděl ho obsahem dna ${w*l} cm² a převeď centimetry na milimetry.`),
        num('Kolik litrů vody ještě můžeme dolít až po okraj?',F(w*l*(h-fill)-blocks*side**3,1000),`Od původního volného objemu ${w*l*(h-fill)} cm³ odečti objem kostek ${blocks*side**3} cm³ a vyděl tisícem.`)]);
    }
    const original=key==='pythagoras'?`Jedna strana měří ${a} m a úhlopříčka ${c} m.`:`Kratší strana měří ${a} m a obvod je ${2*(a+b)} m.`;
    const desc=`Obdélníkový pozemek obepíná podél všech čtyř stran zevnitř pás široký ${border} m. ${original} Zbytek pozemku tvoří trávník.`;
    const first=key==='pythagoras'?`Druhou stranu dopočítej jako √(${c}² − ${a}²) = ${b} m.`:`Druhou stranu získáš jako ${a+b} − ${a} = ${b} m.`;
    const inner=(a-2*border)*(b-2*border);
    return group(desc,[num('Jaký je obsah pásu v m²?',a*b-inner,first+` Travnatá plocha má rozměry ${a-2*border} m a ${b-2*border} m. Odečti její obsah od ${a*b} m².`),
      num(`Na kolik celých balení osiva stačí rozpočet, pokud jedno balení stojí ${scale*50} Kč a na osivo je vyčleněno ${inner*5} Kč?`,Math.floor(inner/(10*scale)),`Rozpočet vyděl cenou balení a zaokrouhli dolů.`)]);
  }
  function machinery(){
    const n=int(3,9),rate=int(3,19),time=int(3,8),more=int(2,5),hours=int(2,6),printed=rate*time*n;
    const [devices,units]=pick([['tiskáren','stránek'],['strojů','součástek'],['linek','lahví'],['čerpadel','litrů vody']]);
    return group(`Při zkoušce pracovalo ${n} ${devices} přesně ${time} hodin. Celkový výkon za tuto dobu byl ${printed} ${units}. Všechna zařízení pracují stejně rychle a bez přestávky. Při druhé zkoušce se po ${hours} hodinách připojila další zařízení v počtu ${more}.`,
      [num(`Jaký byl celkový počet ${units} za prvních ${hours+time} hodin druhé zkoušky, jestliže na jejím začátku pracovalo opět ${n} zařízení?`,rate*(hours*n+time*(n+more)),
        `Hodinový výkon jednoho zařízení je ${printed} : ${n} : ${time} = ${rate}. Vynásob ho součtem ${hours} · ${n} + ${time} · ${n+more}.`),
       num(`Kolik minut by všem ${n+more} zařízením společně trvalo dosáhnout výsledku první zkoušky?`,F(60*time*n,n+more),`První zkouška představuje ${time*n} hodin práce jednoho zařízení. Vyděl je počtem ${n+more} a vynásob 60.`)]);
  }
  function codes(){
    const digits=sample([1,2,3,4,5,6,7,8,9],5),m=pick([3,4,6,9]),limit=int(230,670);
    const valid=[];
    for(const a of digits)for(const b of digits)for(const c of digits){
      const v=100*a+10*b+c;
      if(a!==b&&b!==c&&a!==c&&v>limit&&v%m===0)valid.push(v);
    }
    if(valid.length<2||valid.length>12)return null;
    valid.sort((a,b)=>a-b);
    const why=`Vyber stovky, desítky a jednotky bez opakování. Po vyřazení čísel nejvýše ${limit} a čísel, která nejsou dělitelná číslem ${m}, zůstanou ${valid.join(', ')}.`;
    return group(`Z číslic ${digits.sort().join(', ')} sestavujeme trojciferná čísla. Žádná číslice se v čísle nesmí opakovat. Hledáme čísla větší než ${limit}, která jsou dělitelná číslem ${m}.`,
      [num('Jaké je nejmenší vyhovující číslo?',valid[0],why),num('Kolik různých čísel splňuje obě podmínky?',valid.length,why)]);
  }
  if(subject==='math'){
    const engine={
      arithmetic:expression,powers:expression,fractions:pick([expression,transformations]),
      percent:pick([sales,membership,transformations,transformations]),ratio:ledger,systems:ledger,
      equations:pick([linear,transformations]),algebra:linear,inequalities:linear,word_problems:pick([ledger,transformations,membership]),
      sequences:progression,proportion:machinery,logic:codes,divisibility:codes,statistics:distribution,graphs:distribution
    }[key]||geometry;
    return engine();
  }
  // Czech text generation uses a small model of the events, then draws
  // statements from the resulting facts (including plausible false inferences).
  const names=['Ema','Anna','Věra','Lucie','Petra','Magda','Klára','Nina','Hana','Alena','Tereza','Karolína','Julie','Zuzana'];
  const times=['po vyučování','brzy ráno','v pátek odpoledne','těsně před polednem','po obědě','před začátkem vyučování'];
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  function story(){
    const [a,b,c]=sample(names,3);
    const [where,task,item,action,cover]=pick([
      ['v redakci','vydat zvláštní číslo','poslední rozhovor','upravit titulní stranu','poslat číslo do tisku'],
      ['v divadelním kroužku','uspořádat představení','seznam účinkujících','připravit kostýmy','rozeslat pozvánky'],
      ['ve škole','připravit výstavu','plán sálu','vybrat fotografie','rozvěsit snímky'],
      ['v knihovně','připravit besedu','souhlas hosta','vybrat ukázky z knih','zveřejnit termín'],
      ['v turistickém oddíle','uspořádat výpravu','jízdní řád','naplánovat trasu','koupit jízdenky'],
      ['v rozhlasovém studiu','odvysílat reportáž','záznam rozhovoru','napsat úvod','dokončit střih']
    ]);
    const day=pick(['pondělí','úterý','středu','čtvrtek','pátek']),when=day==='středu'||day==='čtvrtek'?'ve '+day:'v '+day;
    const swapped=yes(),arrived=yes(),who=swapped?b:a,rest=swapped?a:b;
    const context=`${cap(where)} se rozhodli ${task}. ${a} měla ${action}, zatímco ${b} měla ${cover}. ${c} si vzala na starost ${item}.`;
    const change=swapped?`Protože ${a} potřebovala odejít dřív, první dvě dívky si nakonec své úkoly vyměnily.`:
      `${b} sice navrhla, že si s ní ${a} práci vymění, ta však trvala na původním rozdělení.`;
    const condition=`Vedoucí dovolil ${cover} pouze za předpokladu, že ${c} dodá ${item} nejpozději ${when} do ${int(12,16)} hodin.`;
    const outcome=arrived?`Podklad dorazil deset minut před stanovenou hodinou. Zda ho ještě téhož dne někdo použil, se v zápisu nepíše.`:
      `Podklad dorazil až následující ráno. Vedoucí předem upozornil, že výjimku nikomu neudělí.`;
    const one=yes(),two=yes(),three=one||two?yes():arrived;
    const checks=[
      test(`Podle konečného rozdělení měla ${one?who:rest} ${action}.`,one,`Původně to měla udělat ${a}. ${swapped?'Po výměně tuto práci převzala '+b+'.':'K navržené výměně nedošlo.'}`),
      test(`${two?c:b} měla od začátku obstarat ${item}.`,two,`Tuto práci si hned na začátku vzala na starost ${c}.`),
      test(`Časová podmínka vedoucího ${three?'byla':'nebyla'} splněna.`,three===arrived,arrived?'Podklad přišel deset minut před uzávěrkou.':'Podklad přišel až další den.'),
      test(`Text potvrzuje, že se podařilo ${cover} ještě ${when}.`,false,arrived?'Včasné dodání podkladu ještě nedokazuje, že na něj navázala další práce.':'Podmínka vedoucího nebyla splněna a žádnou výjimku nepovolil.')
    ];
    return group([context,change,condition,outcome].join(' '),shuffle(checks),'Rozhodni, zda každé tvrzení jednoznačně vyplývá z textu.');
  }
  function order(){
    const [name,friend]=sample(names,2);
    const [place,part,target]=pick([
      ['v opuštěném skladu','truhlu','odřený lodní deník'],
      ['na půdě','krabici','svazek starých pohlednic'],
      ['ve školním archivu','obálku','plánek okolí školy'],
      ['v podkroví radnice','zásuvku','zaprášený sešit'],
      ['v zámecké knihovně','tajnou přihrádku','dopis bez podpisu']
    ]);
    const where=pick(['u nádraží','za starým mostem','vedle rybníka','pod hradbami','u mlýna','na náměstí']);
    const event=pick(['opravenou studnu','kamennou sochu','novou pamětní desku','dřevěnou zvoničku']);
    const time=pick(['jednoho deštivého odpoledne','o prázdninách','během jarního úklidu','první den volna']);
    const lines=[
      `${cap(time)} pomáhala ${name} s úklidem ${place}. Za hromadou starých novin objevila ${part}.`,
      `Když ji opatrně otevřela, našla uvnitř ${target}.`,
      `Jeho poslední řádek byl téměř nečitelný, a tak ho ${name} vyfotila a snímek poslala kamarádce.`,
      `Tou kamarádkou byla ${friend}. Na zvětšené fotografii se jí podařilo rozluštit zmínku o místě ${where}.`,
      `Právě tam se obě druhý den vydaly. Na místě našly ${event}.`
    ];
    const order=shuffle([0,1,2,3,4]);
    const letter=i=>String.fromCharCode(i+65),answer=lines.map((_,i)=>letter(order.indexOf(i))).join('-');
    if(answer==='A-B-C-D-E')return null;
    return {passage:order.map((j,i)=>letter(i)+') '+lines[j]).join('\n\n'),
      prompt:'Seřaď části vyprávění tak, aby na sebe navazovaly. Zapiš pět písmen od začátku do konce.',
      ordered:true,answer,explanation:`Nejprve je třeba objevit ${part}. Zájmeno „ji“ na tento nález odkazuje. Následuje čtení posledního řádku, poslání fotografie, rozluštění textu a návštěva místa. Pořadí je ${answer}.`};
  }
  const actors=[
    ['skauti','zkušenější','i','životný mužský'],['čtenářky','pozorné','y','ženský'],['děti','místní','y','ženský'],
    ['rodiče','ochotní','i','životný mužský'],['dívky','nejmladší','y','ženský'],['děvčata','soutěžící','a','střední'],
    ['žáci','přihlášení','i','životný mužský'],['učitelky','nové','y','ženský'],['chlapci','starší','i','životný mužský'],
    ['sportovkyně','mladé','y','ženský'],['dvojčata','nerozlučná','a','střední'],['sousedé','místní','i','životný mužský']
  ];
  const verbs=[
    ['vyhledal','vyhledat','zmínku o historii školy'],['přinesl','přinést','balík starých fotografií'],
    ['připravil','připravit','materiály k výstavě'],['zkontroloval','zkontrolovat','seznam účastníků'],
    ['vytvořil','vytvořit','podrobný plán'],['uspořádal','uspořádat','malou sbírku'],
    ['získal','získat','podporu vedení školy'],['sestavil','sestavit','program slavnosti'],
    ['prohlédl','prohlédnout','staré zápisy'],['objevil','objevit','ztracenou mapu']
  ];
  function grammar(){
    const [a,b]=sample(actors,2),[one,two]=sample(verbs,2),day=pick(times);
    const joint=yes(),verb=one[0]+a[2];
    const ending=!joint?b[2]:a[2]==='i'||b[2]==='i'?'i':a[2]===b[2]&&b[2]==='a'?'a':'y';
    const verb2=two[0]+ending;
    const first=`${cap(day)} ${verb} ${a[1]} ${a[0]} ${one[2]}.`;
    const second=`${cap(b[0])}${joint?' a '+a[0]:''} potom ${verb2} ${two[2]}.`;
    const intro=`${first} ${second}`;
    const reason=`Podmět „${a[0]}“ je v množném čísle a má rod ${a[3]}. Proto píšeme „${verb}“.`;
    const why=joint?`Několikanásobný podmět „${b[0]} a ${a[0]}“ ${ending==='i'?'obsahuje jméno rodu mužského životného':ending==='a'?'obsahuje jen jména středního rodu v množném čísle':'neobsahuje jméno rodu mužského životného ani výhradně jména středního rodu'}. Patří sem „${verb2}“.`:
      `Podmětem je „${b[0]}“ (rod ${b[3]}), proto je správně „${verb2}“.`;
    if(key==='agreement'||key==='verbs'){
      return group(intro.replace(verb,'('+one[1]+')').replace(verb2,'('+two[1]+')'),[
        num('Zapiš minulý čas prvního slovesa.',verb,reason),num('Zapiš minulý čas druhého slovesa.',verb2,why)
      ],'Doplň do obou vět správné tvary sloves v závorkách. Zachovej číslo podmětu.');
    }
    const clauses=pick([
      ['Ačkoli se blížil večer','přípustková','časová','Děj proběhl navzdory pozdní hodině.'],
      ['Když skončila přestávka','časová','podmínková','První věta určuje, kdy nastal další děj.'],
      ['Protože se termín rychle blížil','příčinná','účelová','Spěch je příčinou následujícího děje.'],
      ['Aby se všechno stihlo včas','účelová','příčinná','První věta vyjadřuje zamýšlený cíl.'],
      ['Přestože venku pršelo','přípustková','příčinná','Déšť ději nezabránil.']
    ]);
    const complex=`${clauses[0]}, ${verb} ${a[1]} ${a[0]} ${one[2]}.`;
    if(key==='sentence')return group(complex+' '+second,[
      num('Vypiš holý podmět hlavní věty prvního souvětí.',a[0],`Kdo vykonal děj vyjádřený slovesem „${verb}“? Podmětem je „${a[0]}“, výraz „${a[1]}“ ho pouze rozvíjí.`),
      num('Vypiš z téže hlavní věty přísudek.',verb,reason)
    ],'Najdi základní skladební dvojici v hlavní větě.');
    if(key==='clauses'||key==='punctuation'||key==='syntax-group'){
      const addition=pick([
        ['který už znal celý plán','učitel','přívlastková'],
        ['která měla na starosti rozpočet','ředitelka','přívlastková'],
        ['který přišel jako první','správce','přívlastková']
      ]);
      const third=`${cap(addition[1])}, ${addition[0]}, potom všem poděkoval${addition[1]==='ředitelka'?'a':''}.`;
      const question=key==='punctuation'?complex.replace(',','')+' '+third.replaceAll(',',''):complex+' '+third;
      const common=key==='punctuation'?[num('Kolik čárek chybí v obou souvětích dohromady?',3,'První vedlejší větu odděluje jedna čárka. Vložená vedlejší věta ve druhém souvětí vyžaduje čárky dvě.'),
        num('Vypiš slovo, za nímž má být úplně poslední čárka.',addition[0].split(' ').at(-1),third)]:[
        select('Urči druh vedlejší věty v prvním souvětí.',clauses[1],[clauses[2],'předmětná','přívlastková'],clauses[3]),
        num('Vypiš podstatné jméno, které rozvíjí vedlejší věta druhého souvětí.',addition[1],`Vedlejší věta „${addition[0]}“ blíže určuje výraz „${addition[1]}“.`)];
      return group(question,common,key==='punctuation'?'Doplň v duchu všechny chybějící čárky.':'Pracuj s oběma souvětími.');
    }
    const [prep,noun,caseNo,other]=pick([['u','školy',2,4],['před','knihovnou',7,4],['v','parku',6,4],['poblíž','hřiště',2,6],['vedle','tělocvičny',2,7],['za','divadlem',7,6]]);
    const text=`${cap(a[1])} ${a[0]} ${verb} ${one[2]} a později se zastavil${a[2]} ${prep} ${noun}. ${second}`;
    const parts=[
      num(`Vypiš z prvního větného celku přídavné jméno, které rozvíjí výraz „${a[0]}“.`,a[1],`Na otázku „Jací nebo jaké?“ odpovídá výraz „${a[1]}“.`),
      select(`Urči pád výrazu „${noun}“.`,caseNo+'. pád',[other+'. pád','1. pád','3. pád'],`Ve spojení „${prep} ${noun}“ se užívá ${caseNo}. pád.`),
      select('Jakým slovním druhem je v ukázce slovo „později“?','příslovce',['částice','spojka','přídavné jméno'],'Určuje čas děje a jeho tvar se neskloňuje.'),
      num('Vypiš spojku mezi větami prvního souvětí.','a','Spojka a spojuje dva přísudky se společným podmětem.')
    ];
    return group(text,key==='forms-group'?parts:key==='nouns'?[parts[1],num('Vypiš holý podmět první věty.',a[0],reason)]:key==='adjectives'?[parts[0],parts[1]]:[parts[2],parts[0]]);
  }
  function pairings(topic){
    const base=ctx.examples[topic];
    const rows=sample(base.rows,4);
    const bad=sample([0,1,2,3],2).sort();
    const pairs=['1 a 2','1 a 3','1 a 4','2 a 3','2 a 4','3 a 4'];
    const passage=rows.map(([t,ok,no],i)=>`(${i+1}) ${t}\nNavržená odpověď – ${bad.includes(i)?no:ok}`).join('\n\n');
    const correct=bad.map(i=>i+1).join(' a ');
    const why=rows.map(([t,ok,no,reason],i)=>`${i+1}. ${ok} – ${reason}`).join('\n');
    const instruction=base.prompt.replace(/ (?:Dodrž pořadí vět|Vyber počty v pořadí vět)\.$/,'')
      .replace(/ (?:ve správném pořadí|v pořadí vět|v pořadí mezer|v uvedeném pořadí)([.?])$/,'$1');
    return {...select(instruction+' Ve kterých dvou řádcích je navržená odpověď chybná?',correct,sample(pairs.filter(p=>p!==correct),3),why),passage};
  }
  function spellingSet(topic){
    const rows=sample(ctx.examples[topic].rows,4);
    const mistakes=sample([0,1,2,3],int(1,3));
    const tasks=rows.map(([text,good,bad,why],i)=>{
      const right=text.replace(/_+/,good),wrong=text.replace(/_+/,bad);
      return test(mistakes.includes(i)?wrong:right,!mistakes.includes(i),right+' '+why);
    });
    return {prompt:'Rozhodni, zda je každá z uvedených vět napsaná pravopisně správně.',parts:tasks};
  }
  if(key==='composition')return yes()?order():makeVariant(key,'exam',r,items);
  if(key==='reading')return yes()?story():makeVariant(key,'exam',r,items);
  if(key==='speech'||key==='web-reading')return makeVariant(key,'exam',r,items);
  if(key.endsWith('-group')){
    const keys={
      'spelling-group':['listed','agreement','spelling','punctuation'],
      'forms-group':['wordclasses','nouns','adjectives','verbs'],
      'syntax-group':['sentence','clauses','sentence','clauses'],
      'words-group':['vocabulary','idioms','wordbuilding','vocabulary']
    }[key];
    const used=new Set();
    const parts=shuffle(keys).map(k=>{
      const spec=ctx.examples[k],row=pick(spec.rows.filter(x=>!used.has(x[0])));
      used.add(row[0]);
      const trueClaim=yes();
      const direction=({listed:'Doplněné písmeno',agreement:'Koncovka',spelling:'Doplněné slovo',punctuation:'Počet chybějících čárek',
        wordclasses:'Slovní druh',nouns:'Pád',adjectives:'Doplněný tvar',verbs:'Slovesný způsob',sentence:'Větný člen',clauses:'Druh vedlejší věty',
        vocabulary:'Náhrada výrazu',idioms:'Význam rčení',wordbuilding:'Společný kořen'})[k];
      return test(row[0]+'\n\n'+direction+' – '+row[trueClaim?1:2],trueClaim,'Správně je „'+row[1]+'“. '+row[3]);
    });
    return {prompt:'Rozhodni u každé ukázky, zda je navržené řešení správné.',parts};
  }
  if(['listed','agreement','spelling','adjectives'].includes(key)&&yes())return spellingSet(key);
  if(['agreement','adjectives','nouns','wordclasses','verbs','sentence','clauses','punctuation'].includes(key)&&int(1,3)!==1)return grammar();
  return yes()?pairings(key):makeVariant(key,'exam',r,items);
}
