// Each row contains an example, a verified answer, a plausible error and its reason.
// The key and seed recreate both exercises and solutions without sending a key to the browser.
const exercises = {};
function examples(key,prompt,lines) {
  exercises[key]={prompt, rows:lines.trim().split('\n').map(line=>line.split('|'))};
}
examples('listed','Která písmena patří do mezer v uvedeném pořadí?',`
Nechci tě připravit o dobré b_dlo.|y|i|Bydlo znamená živobytí nebo obydlí a souvisí se slovem bydlet.
Papoušek seskočil z b_dla.|i|y|Bidlo je dlouhá tyč. Se slovem bydlet nesouvisí.
Kovář začal kladivem b_t do rozžhaveného železa.|í|ý|Bít znamená tlouci.
Před polednem musíme b_t doma.|ý|í|Být ve významu nacházet se je vyjmenované slovo.
Na hladině se vytvořil vodní v_r.|í|ý|Vír označuje otáčivý pohyb vody.
Z větve vzlétl v_r velký.|ý|í|Výr je název sovy a vyjmenované slovo.
Na pasece jsme našli l_šku obecnou.|i|y|Liška se nepíše s y, ani když jde o houbu.
Čerstvě zasněžený svah lákal l_žaře.|y|i|Lyžař je odvozen od vyjmenovaného slova lyže.
Po běhu mě bolelo l_tko.|ý|í|Lýtko patří mezi vyjmenovaná slova po l.
Večer si musím um_t vlasy.|ý|í|Umýt souvisí s vyjmenovaným slovem mýt.
Bratr by chtěl m_t vlastní kolo.|í|ý|Mít znamená vlastnit.
V lékárně nám prodali s_rup.|i|y|Sirup nesouvisí s vyjmenovaným slovem sýr.
Kočka potichu číhala na m_š.|y|i|Myš patří mezi vyjmenovaná slova po m.
Do vody se s_pal písek.|y|i|Sypal je tvar vyjmenovaného slovesa sypat.
Za úsvitu bylo sl_šet zvony.|y|i|Slyšet je vyjmenované slovo po l.
Chlapec se p_šnil medailí.|y|i|Pyšnit se je příbuzné se slovem pýcha.
Vlak znovu zap_skal.|í|ý|Zapískal je tvar slovesa zapískat, které souvisí s pískáním.
Na zahradě kvetlo mnoho b_lin.|y|i|Bylina patří mezi vyjmenovaná slova po b.
`);
examples('agreement','Které koncovky přísudků patří do mezer v uvedeném pořadí?',`
Koťata se schoval_ pod postel.|a|y|Koťata jsou rodu středního v množném čísle.
V dálce se rozsvítil_ pouliční lampy.|y|i|Lampy jsou rodu ženského.
Kolem střechy kroužil_ dravci.|i|y|Dravci jsou rodu mužského životného.
Jana a její bratr odjel_ vlakem.|i|y|Součástí podmětu je bratr, tedy jméno rodu mužského životného.
Děti si před školou hrál_.|y|i|V množném čísle je slovo děti rodu ženského.
Obě děvčata se vrátil_ včas.|a|y|Děvčata jsou rodu středního v množném čísle.
Na nástupiště přijel_ dva vlaky.|y|i|Vlaky jsou rodu mužského neživotného.
Zasněžená pole se třpytil_ na slunci.|a|y|Pole jsou zde rodu středního v množném čísle.
Skupiny turistů se zastavil_ u kašny.|y|i|Podmětem jsou skupiny, nikoli turisté.
Rodiče na nás čekal_ venku.|i|y|Rodiče jsou rodu mužského životného.
Knihy a časopisy ležel_ na stole.|y|i|V podmětu je jméno rodu ženského a jméno rodu mužského neživotného.
Na střeše seděl_ tři holubi.|i|y|Holubi jsou rodu mužského životného.
Zvířata a mláďata se shromáždil_ u vody.|a|y|Obě jména v podmětu jsou rodu středního v množném čísle.
Dveře se prudce otevřel_.|y|i|Pomnožné jméno dveře je rodu ženského.
`);
examples('spelling','Které výrazy doplní všechny věty ve správném pořadí?',`
Na výletě se o ___ dobře starali.|mě|mně|Starali se o koho? Ve 4. pádě píšeme mě.
Záleží ti na ___?|mně|mě|Na kom ti záleží? V 6. pádě píšeme mně.
Přišel ke ___ pro radu.|mně|mě|Předložka ke vyžaduje 3. pád.
Tentokrát tam šli beze ___.|mě|mně|Předložka beze vyžaduje 2. pád.
Podíval se na ___ a usmál se.|mě|mně|Podíval se na koho? Jde o 4. pád.
O prázdninách přijedeš ke ___?|mně|mě|Ke komu? Ve 3. pádě píšeme mně.
Ve staré věži je ___ schodiště.|úzké|ůzké|Na začátku slova úzké je ú.
Na talíři zůstala ___ jablka.|půlka|púlka|Uvnitř domácího slova půlka se píše ů.
Díky tréninku se výrazně ___.|zlepšil|slepšil|Změnu stavu ve slově zlepšit vyjadřuje předpona z-.
Chlapec ___ z kola na zem.|seskočil|zeskočil|Pohyb směrem dolů vyjadřuje předpona se-.
Ráno jsme ___ odpadky ze země.|sebrali|zebrali|Sloveso sebrat se píše s předponou se-.
Po dešti se na nebi ___ duha.|objevila|oběvila|V základu je jev, po předponě ob- zůstává j.
Silný vítr ___ všechny větve.|zlomil|slomil|Sloveso zlomit se píše s předponou z-.
`);
examples('punctuation','Kolik čárek je potřeba doplnit do každého řádku? Vyber počty v pořadí vět.',`
Když ustal déšť vyrazili jsme ven.|1|0|Když ustal déšť, vyrazili jsme ven.
Cesta která vedla do polí se ztrácela v mlze.|2|1|Cesta, která vedla do polí, se ztrácela v mlze.
Přinesl chléb a sýr.|0|1|Chléb a sýr spojuje slučovací spojka a.
Slunce zapadlo ale obloha ještě zářila.|1|0|Slunce zapadlo, ale obloha ještě zářila.
Koupili jsme jablka hrušky švestky a meruňky.|2|3|Koupili jsme jablka, hrušky, švestky a meruňky.
Mami počkej na mě!|1|0|Mami, počkej na mě! Oslovení se odděluje čárkou.
Knihu kterou jsi mi půjčil jsem už přečetl.|2|1|Knihu, kterou jsi mi půjčil, jsem už přečetl.
Otevřela okno a nadechla se.|0|1|Přísudky jsou spojené v poměru slučovacím.
Nevím zda se dnes vrátí.|1|0|Nevím, zda se dnes vrátí.
Pojď Pavle na chvíli sem.|2|1|Pojď, Pavle, na chvíli sem.
Bylo chladno a foukal vítr.|0|1|Věty jsou spojené slučovací spojkou a.
Jakmile se rozednilo všiml jsem si že sněží.|2|1|Jakmile se rozednilo, všiml jsem si, že sněží.
`);
examples('wordclasses','Urči slovní druhy výrazů v hranatých závorkách v pořadí vět.',`
Šli jsme [kolem] rybníka.|předložka|příslovce|Kolem se pojí s podstatným jménem ve 2. pádě.
Autobus projel [kolem].|příslovce|předložka|Kolem samostatně vyjadřuje místo.
Přijdu, [až] přestane pršet.|spojka|příslovce|Až připojuje vedlejší větu.
[Naše] zahrada rozkvetla.|zájmeno|přídavné jméno|Naše je přivlastňovací zájmeno.
Dorazil jako [třetí].|číslovka|přídavné jméno|Třetí označuje pořadí.
Na poličce leželo [čtení] na léto.|podstatné jméno|sloveso|Čtení je podstatné jméno slovesné.
[Ach], to je škoda!|citoslovce|částice|Ach vyjadřuje citovou reakci.
Ráno bylo [chladno].|příslovce|přídavné jméno|Chladno zde pojmenovává stav a neskloňuje se.
[Práci] odevzdáme zítra.|podstatné jméno|sloveso|Práci je tvar podstatného jména práce.
Nad lesem [svítilo] slunce.|sloveso|přídavné jméno|Svítilo vyjadřuje děj v minulosti.
Chata stojí [vedle] zahrady.|předložka|příslovce|Vedle se zde pojí se jménem zahrady.
Na stole stál [skleněný] džbán.|přídavné jméno|podstatné jméno|Skleněný vyjadřuje vlastnost džbánu.
`);
examples('nouns','Ve kterých pádech jsou výrazy v hranatých závorkách? Dodrž pořadí vět.',`
Z lesa vyběhla [srna].|1. pád|4. pád|Kdo vyběhl? Srna je podmětem.
Bez [mapy] se neobejdeme.|2. pád|1. pád|Bez koho nebo čeho? Bez mapy.
Poděkoval jsem [sousedce].|3. pád|6. pád|Komu jsem poděkoval? Sousedce.
Vidím [bratra].|4. pád|2. pád|Vidím koho nebo co? Bratra.
[Pavle], zavři prosím dveře.|5. pád|1. pád|Pavle je oslovení.
Včera psali o [závodech].|6. pád|4. pád|O kom nebo o čem psali? O závodech.
Na výlet jsme vyjeli [vlakem].|7. pád|3. pád|Čím jsme vyjeli? Vlakem.
Šli jsme ke [škole].|3. pád|6. pád|Ke komu nebo k čemu? Ke škole.
Květiny na [okně] už rozkvetly.|6. pád|3. pád|Na kom nebo na čem? Na okně.
Vrátila se od [lékaře].|2. pád|4. pád|Od koho se vrátila? Od lékaře.
Na dvůr přivezli [dřevo].|4. pád|1. pád|Přivezli koho nebo co? Dřevo.
Před [domem] stojí kolo.|7. pád|4. pád|Před kým nebo čím? Před domem.
`);
examples('adjectives','Vyber správné tvary přídavných jmen a zájmen v pořadí mezer.',`
Cestou jsme potkali dva ___ psy.|cizí|cizý|Cizí se skloňuje podle měkkého vzoru jarní.
Na trávě si hráli ___ zajíci.|malí|malý|V 1. pádě množného čísla rodu mužského životného má vzor mladý koncovku -í.
Pozdravili jsme ___ kamarádku.|naši|naší|Ve 4. pádě jednotného čísla rodu ženského má zájmeno naše tvar naši.
Bez ___ pomoci to nezvládneme.|vaší|vaši|Předložka bez vyžaduje 2. pád, proto vaší.
Vzal si s sebou oba ___ sešity.|nové|noví|Sešity jsou rodu mužského neživotného ve 4. pádě množného čísla.
Bydlí v ___ ulici.|naší|naši|Jde o 6. pád jednotného čísla rodu ženského.
Ten batoh je ___.|můj|moje|Zájmeno se shoduje s podstatným jménem batoh.
Malíř použil štětec s ___ štětinami.|jemnými|jemnýmy|V 7. pádě množného čísla je koncovka -ými.
Na výlet přijeli ___ přátelé.|otcovi|otcovy|Přátelé jsou rodu mužského životného v 1. pádě množného čísla.
Viděl jsem ___ přátele.|otcovy|otcovi|Přátele je tvar 4. pádu množného čísla.
Obdivovali jsme ___ kresbu.|její|jejý|Přivlastňovací zájmeno její má měkké skloňování.
U rybníka rostlo několik ___ vrb.|starých|starích|Starý se skloňuje podle tvrdého vzoru mladý.
`);
examples('verbs','Urči slovesný způsob výrazů v hranatých závorkách v pořadí vět.',`
[Posaďte se] vedle okna.|rozkazovací|oznamovací|Posaďte se vyjadřuje pokyn.
Na závody [bych jel] vlakem.|podmiňovací|oznamovací|Podmiňovací způsob poznáš podle tvaru bych.
Příště [budeme číst] nahlas.|oznamovací|rozkazovací|Budeme číst je budoucí čas oznamovacího způsobu.
Bez rady [bychom zabloudili].|podmiňovací|oznamovací|Tvar bychom označuje podmiňovací způsob.
[Nezavírej] to okno!|rozkazovací|oznamovací|Zákaz je vyjádřen záporným rozkazovacím tvarem.
Zítra [přijdeš] včas.|oznamovací|rozkazovací|I když věta může sloužit jako pokyn, tvar přijdeš je oznamovací.
[Pojďme] domů.|rozkazovací|oznamovací|Pojďme je 1. osoba množného čísla rozkazovacího způsobu.
Rádi [byste cestovali] po Evropě?|podmiňovací|oznamovací|Tvar byste vyjadřuje podmiňovací způsob.
Výsledky [byly zveřejněny] večer.|oznamovací|podmiňovací|Byly zveřejněny je minulý čas trpného rodu.
Prosím, [počkej] na mě.|rozkazovací|oznamovací|Počkej je výzva adresovaná jedné osobě.
Dopis [by byl doručen] včas.|podmiňovací|oznamovací|Slovesný tvar obsahuje by a vyjadřuje podmíněný děj.
Co [jste našli] u řeky?|oznamovací|rozkazovací|Tvar našli jste je minulý čas oznamovacího způsobu.
`);
examples('sentence','Urči větné členy v hranatých závorkách v pořadí vět.',`
Za zahradou se tyčí [rozhledna].|podmět|předmět|Co se tyčí? Rozhledna.
Eva si prohlížela [obrazy].|předmět|podmět|Co si Eva prohlížela? Obrazy.
Bratr se vrátil [večer].|určení času|určení místa|Kdy se vrátil? Večer.
Objevil se [před bránou].|určení místa|předmět|Kde se objevil? Před bránou.
Po cestě jel [modrý] traktor.|přívlastek|podmět|Jaký traktor? Modrý.
Na louce [kvetou] sedmikrásky.|přísudek|podmět|Kvetou vyjadřuje, co sedmikrásky dělají.
Čekali jsme [na kamaráda].|předmět|určení místa|Sloveso čekat se zde pojí s předmětem na koho.
Zpívali [hlasitě].|určení způsobu|přívlastek|Jak zpívali? Hlasitě.
Pod stromem odpočíval [pes].|podmět|předmět|Kdo odpočíval? Pes.
Dveře [chaty] byly zavřené.|přívlastek|předmět|Čí dveře? Slovo chaty rozvíjí podstatné jméno dveře.
[Tam] jsme se poprvé potkali.|určení místa|určení času|Kde jsme se potkali? Tam.
Obloha [byla modrá].|přísudek|přívlastek|Byla modrá je přísudek jmenný se sponou.
`);
examples('clauses','Urči druhy vedlejších vět vyznačených v hranatých závorkách.',`
Zůstali jsme doma, [protože pršelo].|příčinná|účelová|Vedlejší věta uvádí důvod, proč jsme zůstali doma.
Vyšli jsme brzy, [abychom stihli vlak].|účelová|příčinná|Stihnout vlak bylo cílem brzkého odchodu.
Vrátím se, [až bude tma].|časová|podmínková|Věta odpovídá na otázku kdy se vrátím.
Přines knihu, [kterou jsem ti půjčil].|přívlastková|předmětná|Vedlejší věta blíže určuje knihu.
Nevím, [kdy odjíždí vlak].|předmětná|časová|Co nevím? Celá věta doplňuje sloveso nevím.
[Pokud bude hezky], pojedeme na kole.|podmínková|časová|Hezké počasí je podmínkou jízdy.
[Ačkoli byl unavený], pokračoval v práci.|přípustková|příčinná|Přes únavu pracoval dál.
Je jasné, [že přijedou pozdě].|podmětná|předmětná|Co je jasné? Vedlejší věta plní funkci podmětu.
Posaď se tam, [kde je volno].|místní|časová|Věta určuje místo k sezení.
Slíbil, [že pomůže].|předmětná|podmětná|Co slíbil? Že pomůže.
[Jakmile se rozednilo], vyrazili jsme.|časová|podmínková|Věta určuje čas odchodu.
Navštívili jsme město, [v němž se narodil].|přívlastková|místní|Vedlejší věta rozvíjí podstatné jméno město.
`);
examples('vocabulary','Které výrazy nejlépe nahradí slova v závorkách, aniž se změní smysl vět?',`
Cesta byla [klikatá].|křivolaká|strmá|Klikatá cesta má mnoho zatáček, nemusí vést do kopce.
Podal jen [stručnou] zprávu.|krátkou|podrobnou|Stručný znamená vyjádřený málo slovy.
Byl to [odvážný] čin.|statečný|bezpečný|Odvaha je blízká statečnosti.
Podmínky se [náhle] změnily.|nenadále|postupně|Náhlá změna přichází nečekaně.
Pozorovali [nepatrný] pohyb.|drobný|výrazný|Nepatrný označuje něco velmi malého.
Kráčel [zvolna].|pomalu|rychle|Zvolna vyjadřuje pomalé tempo.
Jeho odpověď byla [výstižná].|trefná|vyhýbavá|Výstižná odpověď přesně zachycuje podstatu.
Balík dorazil [opožděně].|pozdě|včas|Opožděně znamená po předpokládaném termínu.
Koupili [prostorný] byt.|rozlehlý|stísněný|Prostorný byt má hodně místa.
Výsledek byl [zřejmý].|jasný|sporný|Zřejmý znamená snadno poznatelný.
Na kraji lesa stála [opuštěná] chata.|neobývaná|přeplněná|Opuštěná chata je bez obyvatel.
Je to [vzácný] druh rostliny.|ojedinělý|běžný|Vzácný druh se vyskytuje zřídka.
`);
examples('idioms','Které významy odpovídají uvedeným rčením ve správném pořadí?',`
Vzal nohy na ramena.|utekl|odpočíval|Vzít nohy na ramena znamená rychle utéct.
Hodil flintu do žita.|vzdal se|zvítězil|Hodit flintu do žita znamená přestat se snažit.
Měl hluboko do kapsy.|měl málo peněz|byl bohatý|Hluboko do kapsy má člověk s nedostatkem peněz.
Chodil kolem horké kaše.|vyhýbal se tématu|mluvil přímo|Vyhýbal se tomu, co měl říct.
Pracoval jako včela.|byl pilný|byl roztržitý|Včela symbolizuje pracovitost.
Uhodil hřebíček na hlavičku.|vystihl podstatu|zmýlil se|Výrok přesně zasáhl jádro věci.
Vodili ho za nos.|klamali ho|chránili ho|Vodit někoho za nos znamená obelhávat ho.
Přilil olej do ohně.|zhoršil spor|uklidnil spor|Olej podporuje oheň, obrazně tedy zesiluje konflikt.
Byl z toho na větvi.|byl vyvedený z míry|byl lhostejný|Být na větvi popisuje silné překvapení či rozrušení.
Měl pro strach uděláno.|byl odvážný|bál se|Kdo má pro strach uděláno, jen tak se nelekne.
Kápl božskou.|přiznal pravdu|zatajil pravdu|Kápnout božskou znamená říct pravdu.
Mlel páté přes deváté.|mluvil zmateně|mluvil věcně|Rčení označuje nesouvislou řeč.
`);
examples('wordbuilding','Vyber kořeny společné slovům v jednotlivých řádcích.',`
lesník, prales, lesní|les|lesn|Ve slově prales není n součástí kořene.
hrad, hradba, podhradí|hrad|rád|Kořen hrad je stejný u slov hradba a podhradí.
předpis, podpis, spis|pis|opis|Před- a pod- jsou předpony, ve všech třech slovech najdeš kořen pis.
voda, vodník, podvodní|vod|vodn|Ve slově voda následuje za kořenem jen koncovka -a.
ryba, rybník, rybář|ryb|ryba|Koncovka -a ve slově ryba není součástí kořene.
letadlo, odlet, letec|let|leta|Slovo odlet po oddělení předpony od- ukazuje kořen let.
sad, sadař, sadařství|sad|sada|Slova sad a sadař mají společný kořen sad.
zub, zubař, ozubený|zub|zuba|Všechna slova obsahují kořen zub.
školák, školní, škola|škol|škola|Ve slově škola je -a koncovka.
vlak, vlakový, rychlovlak|vlak|vlakový|Ve všech slovech se opakuje kořen vlak.
čas, předčasný, časopis|čas|časo|Kořen čas mají i slova předčasný a časopis.
květ, květina, rozkvět|květ|květi|Předpona roz- ve slově rozkvět stojí před kořenem květ.
`);
examples('literature','Které literární pojmy nejlépe vystihují jednotlivé ukázky nebo popisy?',`
„Řeka si šeptala své dávné příběhy.“|personifikace|přirovnání|Řeka dostává lidskou schopnost vyprávět.
„Třásl se jako osika.“|přirovnání|personifikace|Spojka jako výslovně srovnává dva jevy.
„Čekám tu na tebe už tisíc let!“|nadsázka|přirovnání|Doba čekání je záměrně přehnaná.
Zvířata jednají jako lidé a příběh končí mravním poučením.|bajka|reportáž|Zvířecí postavy s lidskými vlastnostmi a ponaučení jsou typické pro bajku.
Příběh spojený s místním hradem mísí skutečné události s nadpřirozenými prvky.|pověst|životopis|Pověst se váže ke konkrétnímu místu či osobě.
Na začátku několika po sobě jdoucích veršů se opakuje stejné slovo.|anafora|epifora|Anafora opakuje výraz na začátku.
Na konci po sobě jdoucích veršů se opakuje celé stejné slovo.|epifora|anafora|Epifora opakuje výraz na konci.
„Do ticha se ozvalo hlasité bum, bác!“|zvukomalba|přirovnání|Bum a bác napodobují skutečné zvuky.
Rýmy ve sloce mají schéma AABB.|sdružený rým|střídavý rým|Rýmují se vždy dva sousední verše.
Rýmy ve sloce mají schéma ABBA.|obkročný rým|sdružený rým|První a poslední verš obklopují vnitřní dvojici.
Rýmy ve sloce mají schéma ABAB.|střídavý rým|obkročný rým|První verš se rýmuje se třetím a druhý se čtvrtým.
Postavy na jevišti vedou rozhovor, jejich pohyb popisují scénické poznámky.|drama|lyrika|Repliky postav a scénické poznámky jsou typické pro drama.
`);
const poemFeatures=[
  [4652,'křik dítěte','tichý spánek dítěte','Dítě stojí u lavice a křičí z plna hrdla.'],
  [4654,'tiché přiblížení postavy','hlasitý příchod hostů','Polednice se tiše plíží ke stolu.'],
  [4656,'varování před cestou k vodě','výzva k vyprání šátků','Dcera chce prát, ale matka ji od cesty zrazuje.'],
  [4658,'strach z příchodu večera','radost z příchodu večera','Žena přímo říká, že se bojí večera.'],
  [4660,'přirovnání světla k měsíčnímu svitu','přirovnání zvuku k hromu','Bílý plamen připomíná svit měsíce.'],
  [4662,'opakované zvednutí stříbra','ztrátu zlatého prstenu','Postava stříbro zvedá, pokládá a znovu zvedá.'],
  [4664,'opakování obrazu hořící lampy','zhasnutí všech světel','Lampa stále svítí i po odbití jedenácté.'],
  [4666,'vzpomínku na odchod milého','radost ze shledání s milým','Mluvčí vzpomíná na milého, který se dosud nevrátil.'],
  [4668,'zvuk koňských podkov','zvuk kostelních zvonů','Zvonění se v ukázce ozývá od podkov koně.'],
  [4672,'protiklad zimy venku a tepla uvnitř','protiklad rána a poledne','Mráz u oken stojí proti teplu u kamen.']
];
function sequence(spec,rng,level) {
  const size=level==='exam'?3:2;
  const rows=rng.shuffle(spec.rows).slice(0,size);
  const passage=rows.map(([t],i)=>'('+(i+1)+') '+t).join('\n');
  if(rng.randrange(3)===0){
    // True/false tasks require an independent decision for each example.
    return {passage,prompt:spec.prompt+' U každého řádku posuď, zda je navržená odpověď správná.',
      parts:rows.map((row,i)=>{
        const valid=rng.choice([true,false]);
        return {prompt:'Řádek '+(i+1)+' – '+row[valid?1:2],options:['Ano','Ne'],answer:valid?'Ano':'Ne',
          explanation:'Správně je „'+row[1]+'“. '+row[3]};
      })};
  }
  const format=mask=>rows.map((row,i)=>row[(mask>>i)&1?2:1]).join(' · ');
  const alternatives=size===2?[1,2,3]:rng.choice([[1,2,4],[3,5,6],[1,6,7],[2,5,7],[4,3,7]]);
  const answer=format(0);
  return {prompt:spec.prompt,passage,
    answer,options:[answer,...alternatives.map(format)],
    explanation:rows.map((row,i)=>(i+1)+'. '+row[1]+' – '+row[3]).join('\n')};
}
function combinations(prompt,passage,first,other,second,wrong,why){
  const answer=first+' · '+second;
  return {prompt,passage,answer,options:[answer,first+' · '+wrong,other+' · '+second,other+' · '+wrong],explanation:why};
}
function readingExercise(rng,level){
  const [a,b,c]=rng.shuffle(['malování','plavání','čtení','šachu','keramiky','tance','fotografování','robotiky','hry na flétnu','vaření']);
  const [day,old,extra]=rng.shuffle(['pondělí','úterý','středu','čtvrtek','pátek']);
  const room=rng.randint(10,38), other=room+rng.randint(1,6);
  const time=rng.randint(13,16);
  const former=time+':00',later=(time+1)+':00';
  const when=day==='středu'||day==='čtvrtek'?'ve ':'v ';
  const prompt='Kdy a kde proběhne tento týden kroužek '+a+'? Vyber den a číslo učebny.';
  const words=d=>d==='středu'?'středa':d;
  const passage='Kroužek '+a+' měl tento týden proběhnout v učebně '+room+' ('+words(old)+', '+former+'). Místo něj se tam v původním termínu sejde kroužek '+b+'. Nový termín pro kroužek '+a+' je '+when+day+' v '+later+' v učebně '+other+'.';
  if(level==='basic')return combinations(prompt,passage,words(day),words(old),other,room,'Původní termín převzal kroužek '+b+'. Pro kroužek '+a+' platí '+words(day)+' a učebna '+other+'.');
  const moved=rng.choice([false,true]);
  const bulletin=passage+' Kroužek '+c+' má svůj termín beze změny ('+words(extra)+', '+later+').\n\nPoslední změna – kroužky '+a+' a '+b+' si nakonec vymění pouze '+(moved?'učebny':'časy začátku')+'. Dny zůstávají stejné.';
  return combinations('V kolik hodin a v jaké učebně tento týden začne kroužek '+a+' po poslední změně?',bulletin,
    moved?later:former,moved?former:later,moved?room:other,moved?other:room,
    'Po prvním přesunu platí '+later+' a učebna '+other+'. Nakonec se mění jen '+(moved?'místnost na '+room:'čas na '+former)+'.');
}
function noticeExercise(rng,level){
  const [title,place,backup]=rng.choice([
    ['Koncert','v aule','v tělocvičně'],['Turnaj','na hřišti','v hale'],['Workshop','v ateliéru','v knihovně'],
    ['Školní ples','v kulturním domě','v sokolovně'],['Zápis do kroužků','ve školní jídelně','v učebně hudby'],
    ['Den otevřených dveří','v hlavní budově','v nové přístavbě'],['Kurz první pomoci','v učebně fyziky','v klubovně']
  ]);
  const date=rng.randint(2,23),month=rng.randint(1,12),after=date+rng.randint(1,4),hour=rng.randint(13,18);
  const prompt='Které oznámení je stručné, úplné a zachovává všechny aktuální údaje?';
  const delay=level==='exam'?rng.choice([15,30,45]):0;
  const passage='Akce – '+title+'\nPůvodní plán – '+date+'. '+month+'. v '+hour+':00 '+place+'\nZměna – nový termín '+after+'. '+month+'. '+backup+'. '+(delay?'Začátek bude o '+delay+' minut později.':'Čas začátku se nemění.');
  const line=(d,m,p)=>title+' se koná '+d+'. '+month+'. v '+hour+':'+String(m).padStart(2,'0')+' '+p+'.';
  const answer=line(after,delay,backup);
  return {prompt,passage,answer,options:[answer,line(date,delay,backup),line(after,delay,place),line(after,delay?0:30,backup)],
    explanation:'V oznámení musí být uveden nový termín '+after+'. '+month+'., místo konání '+backup+' a '+(delay?'čas posunutý o '+delay+' minut.':'původní čas začátku.')};
}
function speechExercise(rng,level){
  const [speaker,recipient]=rng.shuffle(['Eva','Hana','Alena','Klára','Nina','Petra','Jana','Věra','Lucie','Zuzana']);
  const [verb,other,thing]=rng.choice([
    ['přinesu','přinese','mapu'],['pošlu','pošle','pozvánku'],['půjčím','půjčí','kolo'],
    ['vrátím','vrátí','sešit'],['ukážu','ukáže','fotky'],['předám','předá','klíče'],
    ['nechám','nechá','vzkaz'],['zabalím','zabalí','svačinu'],['opravím','opraví','batoh']
  ]);
  const when=rng.choice(['po vyučování','ráno','před tréninkem','večer','po obědě','v pátek']);
  const question=level==='exam'&&rng.choice([true,false]);
  const lead=question?'zeptala se':'řekla';
  const infinitive=({přinesu:'přinést',pošlu:'poslat',půjčím:'půjčit',vrátím:'vrátit',ukážu:'ukázat',předám:'předat',nechám:'nechat',zabalím:'zabalit',opravím:'opravit'})[verb];
  const direct=question?'Mám ti '+when+' '+infinitive+' '+thing+'?':verb[0].toUpperCase()+verb.slice(1)+' ti '+when+' '+thing+'.';
  const passage=speaker+' se obrátila na kamarádku jménem '+recipient+'. „'+direct.replace(/\.$/,',')+'“ '+lead+' '+speaker+'.';
  const version=(who,pronoun,correct)=>{
    const text=question?(correct?'zda':'že')+' '+pronoun+' má '+when+' '+infinitive+' '+thing:(correct?'že':'zda')+' '+pronoun+' '+when+' '+other+' '+thing;
    return who+(question?' se zeptala, ':' řekla, ')+text+'.';
  };
  const answer=version(speaker,'jí',true);
  return {prompt:'Který přepis do nepřímé řeči zachovává smysl? Vypravěč se rozhovoru neúčastní.',passage,answer,
    options:[answer,version(recipient,'jí',true),version(speaker,'mi',true),version(speaker,'jí',false)],
    explanation:'Mluví '+speaker+'. Zájmeno „ti“ se při vyprávění nezúčastněné osoby změní na „jí“. '+(question?'Otázku uvedeme spojkou „zda“.':'Oznámení uvedeme spojkou „že“.')};
}
export function makeVariant(key,level,rng,items) {
  let q;
  if(key==='reading')q=readingExercise(rng,level);
  else if(key==='composition')q=noticeExercise(rng,level);
  else if(key==='speech')q=speechExercise(rng,level);
  else if(key==='web-reading'){
    const rows=poemFeatures.map(([id,...facts])=>[items[id].passage.split('\n').slice(0,[4660,4662,4668].includes(id)?5:4).join('\n'),...facts]);
    q=sequence({prompt:'Co lze přímo doložit v jednotlivých ukázkách z Kytice? Dodrž pořadí úryvků.',rows},rng,level);
    if(q.parts)for(const p of q.parts)p.prompt=p.prompt.replace('Řádek','Úryvek');
    q.prompt=q.prompt.replace('U každého řádku','U každého úryvku');
    q.passage=q.passage.replace(/\n\(([23])\) /g,'\n\n($1) ');
    q.source_label='K. J. Erben · Kytice';
  } else if(Object.hasOwn(exercises,key))q=sequence(exercises[key],rng,level);
  else throw Error('Neznámé téma');
  return {source_label:'Odraz · autorská úloha',...q};
}

export const exampleBank=exercises;
