export const subjects = {
  math: {name:'Matematika', icon:'calculator', color:'lavender', desc:'Počty, vztahy a geometrie.'},
  czech: {name:'Čeština', icon:'book', color:'sky', desc:'Pravopis, věty a práce s textem.'}
};

export const topics = {
  fractions: {name:'Zlomky a procenta', subject:'math', tip:'Při sčítání hledej společný jmenovatel. U procent si nejdřív ujasni, co je 100 %.'},
  equations: {name:'Rovnice a poměry', subject:'math', tip:'Na obou stranách rovnice prováděj stejnou úpravu. U poměru si spočítej hodnotu jednoho dílu.'},
  geometry: {name:'Geometrie', subject:'math', tip:'Nakresli si jednoduchý náčrt. Při výpočtu obsahu si hlídej stejné jednotky.'},
  spelling: {name:'Pravopis', subject:'czech', tip:'U pravopisu pomáhá určit slovní druh, pád nebo najít příbuzné slovo.'},
  grammar: {name:'Tvarosloví a skladba', subject:'czech', tip:'Nejdřív ve větě najdi přísudek a potom se zeptej, kdo nebo co děj vykonává.'},
  reading: {name:'Porozumění textu', subject:'czech', tip:'Vrať se k větě, která tvoje tvrzení přímo dokládá. Dávej pozor na rozdíl mezi plánem a skutečností.'}
};

const storyA = 'Klára přijela na nádraží v 7.10 a mířila na spoj v 7.16. Na tabuli si přečetla, že vlak vyjede o dvanáct minut později. Rozhodla se využít čekání a koupila si snídani. Když se vrátila na nástupiště, do odjezdu jí podle tabule zbývaly čtyři minuty.';
const storyB = 'Školní knihovna zavedla výměnný regál. Knihu z něj si může kdokoli odnést a vlastní knihu do něj může přidat. Darování knihy je dobrovolné. Za první měsíc zmizelo z regálu 36 knih a přibylo jich 43. Vedoucí knihovny kvůli zájmu přidala druhý regál.';
const storyC = 'V lednu začali členové dramatického kroužku zkoušet novou hru. Premiéra měla být v dubnu. Protože se v dubnu opravovala školní aula, přesunuli ji o měsíc později. V původním termínu místo představení zveřejnili krátkou pozvánku natočenou na chodbě.';

const bank = {
  fractions: [
    ['Kolik je ¾ + ⅛?',['⅞','⁴⁄₁₂','⅘','⅝'],0,'Tři čtvrtiny jsou šest osmin. Po přičtení jedné osminy dostaneš sedm osmin.','Převeď čtvrtiny na osminy.'],
    ['Batoh stál 1 200 Kč. Po slevě 15 % zaplatíš…',['1 020 Kč','1 185 Kč','1 050 Kč','1 080 Kč'],0,'15 % z 1 200 je 180 Kč. Odečti slevu od původní ceny: 1 200 − 180 = 1 020 Kč.','Zjisti nejprve, kolik korun činí sleva.'],
    ['Kolik procent z 80 je 12?',['12 %','6,7 %','15 %','20 %'],2,'Podíl 12 ÷ 80 je 0,15. Vynásobením stem získáš 15 %.','Číslo 80 představuje celek.'],
    ['Zkrať zlomek 42/56 na základní tvar.',['⅔','⅚','¾','⁷⁄₈'],2,'Čitatele i jmenovatele vyděl 14. Dostaneš 3/4.','Hledej největší společný dělitel.'],
    ['V lahvi zůstaly ⅔ litru. Odliješ ¼ litru. Kolik zbude?',['⁵⁄₁₂ l','¹⁄₂ l','⁷⁄₁₂ l','¹⁄₈ l'],0,'Převeď oba zlomky na dvanáctiny. Odečítáš 8/12 − 3/12 = 5/12.','Nejmenší společný jmenovatel je 12.'],
    ['Cena stoupla z 500 Kč na 625 Kč. O kolik procent?',['20 %','25 %','12,5 %','125 %'],1,'Rozdíl je 125 Kč. Dělíš původní cenou: 125 ÷ 500 = 0,25.','Základem je původní cena.']
  ],
  equations: [
    ['Vyřeš rovnici 3x − 7 = 14.',['x = 7','x = 3','x = 21','x = 5'],0,'Přičti 7 k oběma stranám. Vyjde 3x = 21, tedy x = 7.','Nejdřív odstraň −7.'],
    ['Rozděl 72 v poměru 5 : 3. Která část je menší?',['9','27','24','45'],1,'Osm dílů odpovídá 72. Jeden díl je 9, menší část má tři díly a je 27.','Sečti počet dílů.'],
    ['Který výraz je roven 4(a − 3) + 2a?',['6a − 3','2a − 12','6a + 12','6a − 12'],3,'Čtyřkou vynásob oba členy závorky. Pak sečti 4a + 2a.','Násob i číslo −3.'],
    ['Za 3 stejné bloky a tužku za 18 Kč zaplatíš 114 Kč. Kolik stojí jeden blok?',['28 Kč','38 Kč','32 Kč','36 Kč'],2,'Po odečtení 18 Kč zůstane 96 Kč za tři bloky. Jeden stojí 32 Kč.','Od celkové ceny odečti cenu tužky.'],
    ['Pět jízdenek stojí 140 Kč. Kolik stojí osm stejných jízdenek?',['196 Kč','224 Kč','240 Kč','210 Kč'],1,'Jedna jízdenka stojí 28 Kč. Osm stojí 8 × 28 = 224 Kč.','Začni cenou jedné jízdenky.'],
    ['Najdi x, jestliže 2(x + 4) = 3x − 5.',['13','3','−13','8'],0,'Po roznásobení je 2x + 8 = 3x − 5. Odečti 2x a přičti 5. Vyjde x = 13.','Rozevři levou závorku.']
  ],
  geometry: [
    ['Obdélník má strany 7 cm a 4 cm. Jaký má obvod?',['11 cm','22 cm','28 cm','14 cm'],1,'Obvod je součet všech stran: 2 × (7 + 4) = 22 cm.','Obě délky se na obvodu vyskytují dvakrát.'],
    ['Dva vnitřní úhly trojúhelníku měří 42° a 68°. Kolik měří třetí?',['68°','80°','110°','70°'],3,'Vnitřní úhly trojúhelníku dávají 180°. Třetí měří 180° − 42° − 68° = 70°.','Součet vnitřních úhlů je 180°.'],
    ['V pravoúhlém trojúhelníku mají odvěsny délky 5 cm a 12 cm. Jaká je přepona?',['13 cm','17 cm','14 cm','7 cm'],0,'Podle Pythagorovy věty je druhá mocnina přepony 25 + 144 = 169. Přepona je 13 cm.','Sečti druhé mocniny odvěsen.'],
    ['Podstava trojúhelníku je 14 cm a výška na ni 5 cm. Jaký je obsah?',['70 cm²','35 cm²','19 cm²','38 cm²'],1,'Obsah trojúhelníku je základna krát výška děleno dvěma. 14 × 5 ÷ 2 = 35 cm².','Trojúhelník má polovinu obsahu odpovídajícího rovnoběžníku.'],
    ['Kvádr má rozměry 3 cm, 4 cm a 6 cm. Jaký je objem?',['13 cm³','54 cm³','72 cm³','36 cm³'],2,'Vynásob délku, šířku a výšku: 3 × 4 × 6 = 72 cm³.','Objem je součin všech tří rozměrů.'],
    ['V měřítku 1 : 50 má stěna na plánu délku 8 cm. Jak je dlouhá ve skutečnosti?',['4 m','40 m','0,4 m','8 m'],0,'Jeden centimetr na plánu znamená 50 cm. Osm centimetrů je 400 cm, tedy 4 m.','Nejdřív počítej v centimetrech.']
  ],
  spelling: [
    ['Ve které větě je chyba ve vyjmenovaném nebo příbuzném slově?',['Na mýtině jsme našli houby.','Na hladině vznikl výr.','Slyšela jsem sovu.','Vjeli jsme do vyjetých kolejí.'],1,'Vodní vír píšeme s měkkým i. Výr s tvrdým y je druh sovy.','Zvaž rozdíl mezi sovou a pohybem vody.'],
    ['Doplň vhodný tvar: „Přišel ke ___ na návštěvu.“',['mě','mně','mnĕ','mňe'],1,'Předložka ke vyžaduje třetí pád. Ve třetím pádě použijeme mně nebo mi, po předložce jen mně.','Ptej se „ke komu?“'],
    ['Která věta má správnou shodu přísudku s podmětem?',['Vlaštovky odletěly.','Štěňata přiběhly.','Chlapci sledovaly zápas.','Domy se zbourali.'],0,'Vlaštovky jsou ženského rodu, proto je správně odletěly. Štěňata přiběhla, chlapci sledovali a domy se zbouraly.','Urči rod podmětu.'],
    ['Která možnost je napsaná správně?',['Náměstí míru v Praze','náměstí Míru v Praze','náměstí míru v praze','Náměstí Míru v praze'],1,'V tomto pojmenování píšeme druhové označení náměstí s malým písmenem. Vlastní jména Mír (zde Míru) a Praha jsou součástí pojmenování.','V pojmenování ulice či náměstí odliš druhové označení od vlastního jména.'],
    ['Ve které větě je správně čárka?',['Když pršelo, zůstali jsme doma.','Když, pršelo zůstali jsme doma.','Když pršelo zůstali, jsme doma.','Když pršelo zůstali jsme, doma.'],0,'Vedlejší větu „Když pršelo“ oddělujeme čárkou od hlavní věty „zůstali jsme doma“.','Najdi konec vedlejší věty.'],
    ['Doplň správný tvar slovesa „pobít“ ve významu pokrýt hřebíky: „Děda ___ střechu plechem.“',['pobyl','pobíl','pobil','pobýl'],2,'Pobil je tvar slovesa pobít, které je příbuzné se slovem bít. Pobyl znamená, že někde strávil čas.','Děda střechu pokryl plechem.']
  ],
  grammar: [
    ['Co je podmětem ve větě „Na dvoře hlasitě štěkali sousedovi psi.“?',['na dvoře','sousedovi','psi','štěkali'],2,'Zeptej se „Kdo štěkal?“ Odpověď je psi. „Sousedovi“ slovo psi rozvíjí.','Najdi, kdo vykonává děj.'],
    ['Jaký slovní druh je „velmi“ ve spojení „velmi rychle“?',['přídavné jméno','příslovce','částice','předložka'],1,'Velmi je příslovce míry. Rozvíjí příslovce rychle a odpovídá na otázku „Jak moc?“','Zkus otázku „Jak moc rychle?“'],
    ['Jaký je pád slova „stromu“ ve spojení „bez stromu“?',['2. pád','3. pád','4. pád','6. pád'],0,'Spojení „bez koho, čeho?“ vyžaduje druhý pád.','Ptej se spolu s předložkou.'],
    ['Která část souvětí „Až skončí film, půjdeme domů“ je věta hlavní?',['Až skončí film','film půjdeme','půjdeme domů','domů'],2,'Věta „půjdeme domů“ je hlavní. „Až skončí film“ říká, kdy půjdeme, a je vedlejší časová.','Která věta může samostatně předat hlavní sdělení?'],
    ['Najdi přísudek ve větě „Zítra bychom mohli navštívit muzeum.“',['zítra','bychom mohli navštívit','navštívit muzeum','muzeum'],1,'Přísudek tvoří podmiňovací tvar modálního slovesa s infinitivem: bychom mohli navštívit.','Zachovej modalitu i významové sloveso.'],
    ['Jaký je význam slova „ale“ v souvětí „Chtěl přijít, ale onemocněl.“?',['stupňování','důsledek','odpor','slučování'],2,'Spojka ale vyjadřuje odpor. Druhá věta uvádí okolnost, která je v rozporu s původním plánem.','Všimni si protikladu mezi záměrem a tím, co nastalo.']
  ],
  reading: [
    ['Na kolik byla podle tabule posunutá doba odjezdu?',['7.22','7.24','7.28','7.32'],2,'Původní spoj měl odjet v 7.16. Po přičtení dvanácti minut vychází 7.28.','Odděl příjezd Kláry od plánovaného odjezdu.',storyA],
    ['Proč si Klára stihla koupit snídani?',['Přijela o hodinu dříve.','Díky zpoždění vlaku měla více času.','Vlak na ni čekal.','Změnila spoj.'],1,'Text výslovně říká, že vlak měl zpoždění a Klára využila čekání k nákupu snídaně.','Co se dozvěděla z tabule?',storyA],
    ['Které tvrzení o výměnném regálu platí?',['Knihu si mohou vzít jen dárci.','Za knihu se platí.','Regál obsahuje výhradně školní učebnice.','Knihu si může odnést i člověk, který žádnou nedaroval.'],3,'Darování je podle textu dobrovolné a knihu si může odnést kdokoli.','Všimni si významu slova „dobrovolné“.',storyB],
    ['Jak se za první měsíc změnil počet knih v regálu?',['O 7 přibylo.','O 7 ubylo.','Přibylo jich 36.','Počet se nezměnil.'],0,'Přibylo 43 knih a 36 jich ubylo. Čistá změna je 43 − 36 = 7 knih navíc.','Přírůstek a úbytek mají opačný vliv.',storyB],
    ['Kdy se podle nového plánu měla konat premiéra?',['V lednu','V březnu','V dubnu','V květnu'],3,'Původní dubnový termín byl posunut o jeden měsíc později, tedy na květen.','Od dubna se posuň o měsíc dopředu.',storyC],
    ['Co kroužek zveřejnil v původním termínu?',['Záznam premiéry','Krátkou pozvánku','Rozpis oprav auly','Nový scénář hry'],1,'V původním termínu zveřejnil pozvánku. Představení se mělo odehrát později.','Hledej poslední větu výchozího textu.',storyC]
  ]
};

const extra = {
  fractions: [
    ['Kolik korun je 8 % z 750 Kč? Odpověz číslem.',null,60,'Jedno procento z 750 je 7,50. Osm procent je 8 × 7,50 = 60 Kč.','Kolik korun představuje 1 %?'],
    ['Vypočítej ¾ − ⅖. Výsledek zapiš jako zlomek nebo desetinné číslo.',null,0.35,'Převeď na dvacetiny: 15/20 − 8/20 = 7/20, tedy 0,35.','Společný jmenovatel může být 20.']
  ],
  equations: [
    ['Jakou hodnotu má x, když 2x + 9 = 4? Odpověz číslem.',null,-2.5,'Odečti 9 od obou stran. Vyjde 2x = −5. Po vydělení dvěma je x = −2,5.','Výsledkem může být záporné číslo.'],
    ['Čísla a a b jsou v poměru 3 : 7 a jejich součet je 50. Jak velké je větší číslo?',null,35,'Deset dílů v součtu odpovídá 50. Sedm dílů tvoří 7 × 5 = 35.','Větší číslo představuje sedm dílů.']
  ],
  geometry: [
    ['Čtverec má obsah 81 cm². Jaký je jeho obvod v centimetrech?',null,36,'Strana čtverce měří 9 cm, protože 9 × 9 = 81. Obvod je 4 × 9 = 36 cm.','Nejprve najdi délku strany.'],
    ['Do nádoby tvaru kvádru se dnem 20 cm × 15 cm naliješ 900 cm³ vody. Kolik centimetrů vysoko sahá hladina?',null,3,'Obsah dna je 300 cm². Výška hladiny je 900 ÷ 300 = 3 cm.','Objem vody je obsah dna krát výška hladiny.']
  ],
  spelling: [
    ['Který zápis je správný?',['neoblomný','neoblonmý','neoblomnný','neobloný'],0,'Přídavné jméno neoblomný má základ oblom- a příponu -ný.','Přemýšlej nad slovem zlom.'],
    ['Ve které větě má oslovení správnou interpunkci?',['Můžeš Jano zavřít okno?','Můžeš, Jano zavřít okno?','Můžeš Jano, zavřít okno?','Můžeš, Jano, zavřít okno?'],3,'Oslovení vložené doprostřed věty oddělujeme čárkami z obou stran.','Najdi slovo, kterým mluvčí přímo oslovuje druhého.']
  ],
  grammar: [
    ['Které slovo je ve větě „Zítra se sejdeme před školou“ předložkou?',['zítra','se','sejdeme','před'],3,'Předložka před tvoří spojení s podstatným jménem školou. Vyjadřuje, kde k setkání dojde.','Které slovo určuje vztah k místu?'],
    ['Ve které možnosti je sloveso v podmiňovacím způsobu?',['zavoláš','zavolej','zavolal bych','zavolali'],2,'Tvar zavolal bych vyjadřuje možnost či podmínku. Zavolej je rozkaz, ostatní tvary jsou oznamovací.','Hledej tvar se slovem bych, bys nebo by.']
  ],
  reading: [
    ['Kdy se Klára vrátila na nástupiště?',['V 7.12','V 7.20','V 7.24','V 7.28'],2,'Nový odjezd je v 7.28. Čtyři minuty před odjezdem je 7.24.','Přičti k původnímu času odjezdu zpoždění.',storyA],
    ['Které tvrzení o premiéře lze doložit výchozím textem?',['Odklad souvisel s opravou auly.','Představení se vůbec nekonalo.','Členové kroužku začali zkoušet až v dubnu.','Pozvánka vznikla při premiéře.'],0,'Text jako důvod odkladu výslovně uvádí opravu školní auly. O tom, zda se premiéra nakonec uskutečnila, zde nepíše.','Odliš důvod odkladu od toho, co o výsledku nevíme.',storyC]
  ]
};

const examBank = {
  "fractions": [
    [
      "Zimní bunda stála 1 200 Kč. Nejdřív zdražila o 20 %, potom novou cenu snížili o 25 %. O kolik procent se výsledná cena liší od původní?",
      [
        "Je o 5 % nižší.",
        "Je o 10 % nižší.",
        "Je o 5 % vyšší.",
        "Je o 10 % vyšší."
      ],
      1,
      "Po zdražení stála 1 440 Kč. Po slevě stála 75 % z 1 440 Kč, tedy 1 080 Kč. Rozdíl 120 Kč je 10 % původní ceny.",
      "Druhé procento se počítá z nové ceny."
    ],
    [
      "Z nádrže naplněné z jedné čtvrtiny nikdo vodu neodebíral. Po přilití 6 litrů byla naplněná ze tří osmin. Jaký je její objem v litrech? Odpověz číslem.",
      null,
      48,
      "Rozdíl mezi 3/8 a 1/4 je 1/8. Šest litrů tedy představuje osminu celku. Celkem se do nádrže vejde 48 litrů.",
      "Převeď obě části na osminy."
    ],
    [
      "V tabulce je páteční návštěvnost dvou kin. V sobotu přišlo do A o čtvrtinu více než v pátek, do B o čtvrtinu méně. O kolik procent se změnila celková návštěvnost obou kin?",
      [
        "Klesla o 5 %.",
        "Nezměnila se.",
        "Vzrostla o 5 %.",
        "Vzrostla o 10 %."
      ],
      2,
      "V pátek přišlo 200 lidí. V sobotu přišlo 150 + 60 = 210 lidí. Nárůst o 10 lidí dělíme původními 200, tedy 5 %.",
      "Přepočítej oba řádky zvlášť.",
      null,
      [["Kino", "Pátek"], ["A", "120 návštěvníků"], ["B", "80 návštěvníků"]]
    ],
    [
      "V kroužku je 45 děvčat. Děvčata tvoří 60 % všech členů. Na výlet jela třetina chlapců a dvě pětiny děvčat. Kolik členů jelo na výlet? Odpověz číslem.",
      null,
      28,
      "Z rovnice 0,6 × celkový počet = 45 vyjde 75 členů, tedy 30 chlapců. Na výlet jelo 10 chlapců a 18 děvčat.",
      "Zjisti počet chlapců z celkového počtu členů."
    ]
  ],
  "equations": [
    [
      "V pokladně je 18 mincí, všechny jsou desetikoruny nebo dvacetikoruny. Dohromady mají hodnotu 250 Kč. Kolik je dvacetikorun? Odpověz číslem.",
      null,
      7,
      "Označ počet dvacetikorun x. Potom 20x + 10(18 − x) = 250, tedy 10x = 70 a x = 7.",
      "Zbytek do 18 tvoří desetikoruny."
    ],
    [
      "Kratší strana obdélníku je o 5 cm kratší než delší. Když kratší zdvojnásobíš a delší zkrátíš o 2 cm, obvod se zvětší o 10 cm. Jak velký byl původní obvod?",
      [
        "28 cm",
        "32 cm",
        "38 cm",
        "48 cm"
      ],
      2,
      "U polovičního obvodu nastane změna x − 2 = 5, kde x je kratší strana. Strany měří 7 a 12 cm, původní obvod je 38 cm.",
      "Sleduj změnu součtu délek dvou stran."
    ],
    [
      "Ve dvou policích je 84 knih. Když z první přendáme 6 knih do druhé, budou počty v poměru 3 : 4. Kolik knih bylo původně v první polici? Odpověz číslem.",
      null,
      42,
      "Po přesunu stále zbývá 84 knih. První police obsahuje 3/7 z 84, tedy 36. Před přesunem v ní bylo o 6 knih víc.",
      "Poměr 3 : 4 platí až po přesunu."
    ],
    [
      "Po určitém počtu kroků ukazuje první počítadlo hodnotu 3n + 4 a druhé 5n − 10. Druhé má ukazovat o 6 víc než první. Kolik kroků n musí proběhnout?",
      [
        "4",
        "7",
        "10",
        "14"
      ],
      2,
      "Sestav 5n − 10 = 3n + 4 + 6. Po odečtení 3n a přičtení 10 vyjde 2n = 20.",
      "Přičti 6 k hodnotě prvního počítadla."
    ]
  ],
  "geometry": [
    [
      "Obdélníkový záhon má délku 8 m a šířku 6 m. Kolem něj je zvenčí po všech stranách pás široký půl metru. Jaký obsah má samotný pás?",
      [
        "7 m²",
        "14 m²",
        "15 m²",
        "18 m²"
      ],
      2,
      "Vnější obdélník má rozměry 9 × 7 m a obsah 63 m². Po odečtení záhonu o obsahu 48 m² zbude 15 m².",
      "Pás prodlužuje rozměr na dvou koncích."
    ],
    [
      "Žebřík délky 5 m byl opřený o svislou stěnu. Jeho pata byla 3 m od stěny. Pak patu posunuli o 1,6 m ke stěně. O kolik se zvětšila výška horního konce nad zemí?",
      [
        "0,4 m",
        "0,8 m",
        "1,4 m",
        "1,6 m"
      ],
      1,
      "Původní výška je √(25 − 9) = 4 m. Po posunu je pata 1,4 m od stěny; nová výška je √(25 − 1,96) = 4,8 m. Rozdíl je 0,8 m.",
      "Použij Pythagorovu větu před přesunem i po něm."
    ],
    [
      "Prázdná nádrž má dno 50 cm × 40 cm a výšku 30 cm. Nejprve se do ní nalije 12 litrů vody, potom dalších 18 litrů. Do jaké části celkové výšky vystoupí hladina?",
      [
        "Do jedné čtvrtiny.",
        "Do jedné třetiny.",
        "Do jedné poloviny.",
        "Do dvou třetin."
      ],
      2,
      "Objem nádrže je 60 000 cm³ = 60 litrů. Nalili jsme 30 litrů. Při stejném průřezu nádrže je výška hladiny polovina celkové výšky.",
      "Převeď objem nádrže na stejné jednotky jako objem vody."
    ],
    [
      "Na plánku v měřítku 1 : 200 je pravoúhlý dvůr zakreslený jako trojúhelník s odvěsnami 3 cm a 4 cm. Jaký obvod má dvůr ve skutečnosti, v metrech? Odpověz číslem.",
      null,
      24,
      "Na plánku má přepona 5 cm, obvod je 12 cm. Jeden centimetr na plánku představuje 2 m, tedy 12 × 2 = 24 m.",
      "Nejdřív dopočítej třetí stranu."
    ]
  ],
  "spelling": [
    [
      "Ve které větě je pravopisná chyba?",
      [
        "Větve se po bouři ohýbaly až k zemi.",
        "Turisté se brzy vydali k vrcholu.",
        "Poblíž lesa jsme zahlédli dvě vydry.",
        "O přestávce si žáci vyměnili nabité dojmi."
      ],
      3,
      "Dojmy jsou ve 4. pádě množného čísla a skloňují se podle vzoru hrad. Správný zápis je dojmy.",
      "Urči pád posledního podstatného jména."
    ],
    [
      "Vyber správný zápis celého souvětí.",
      [
        "Petr který se předem omluvil, nakonec přišel.",
        "Petr, který se předem omluvil nakonec přišel.",
        "Petr, který se předem omluvil, nakonec přišel.",
        "Petr, který se předem omluvil, nakonec, přišel."
      ],
      2,
      "Vloženou vedlejší větu „který se předem omluvil“ oddělujeme čárkou z obou stran. Hlavní věta zní „Petr nakonec přišel“.",
      "Přečti hlavní větu bez vložené části."
    ],
    [
      "Která dvojice tvarů doplní větu správně? „___ spolužáci se ___.“",
      [
        "Oba · omluvily",
        "Obě · omluvili",
        "Oba · omluvili",
        "Obě · omluvily"
      ],
      2,
      "Spolužáci jsou v množném čísle rodu mužského životného. Použijeme oba a v přísudku koncovku -i.",
      "Slovo spolužáci určuje oba tvary."
    ],
    [
      "Ve které větě je správně použitý význam i pravopis slova?",
      [
        "Na lavici stál nabitý telefon.",
        "Lukáš nabyl telefon do zásuvky.",
        "Sestra nabyla do baterie energii nabíječkou.",
        "Sbírka nabila na hodnotě."
      ],
      0,
      "Telefon se nabíjí, proto je nabitý. Hodnoty lze nabýt, správné spojení v poslední větě by tedy bylo „nabyla na hodnotě“.",
      "Odliš získání hodnoty od doplnění elektrické energie."
    ]
  ],
  "grammar": [
    [
      "Která dvojice tvoří základní skladební dvojici ve větě „Na konci ulice se kolem staré lípy shromáždily davy lidí“?",
      [
        "lípy — shromáždily",
        "davy — shromáždily se",
        "lidí — shromáždily se",
        "davy — kolem lípy"
      ],
      1,
      "Podmětem jsou davy a přísudkem shromáždily se. „Lidí“ rozvíjí davy, předložkové spojení určuje místo.",
      "Ptej se, co se shromáždilo."
    ],
    [
      "Jaký je vztah věty „přestože jsme vyrazili brzy“ k hlavní větě v souvětí „Přestože jsme vyrazili brzy, na začátek jsme nedorazili“?",
      [
        "Uvádí příčinu pozdního příchodu.",
        "Uvádí podmínku příchodu.",
        "Připouští okolnost, od které bychom čekali opačný výsledek.",
        "Určuje přesný čas příchodu."
      ],
      2,
      "Časný odchod by obvykle pomohl dorazit včas. Hlavní věta říká opak očekávání, proto je vedlejší věta přípustková.",
      "Nahraď spojku výrazem „i když“."
    ],
    [
      "Ve které větě je výraz „kolem“ předložkou a ne příslovcem?",
      [
        "Brzy projel kolem.",
        "Stačilo se rozhlédnout kolem.",
        "Kolem školy vedla úzká cesta.",
        "Všichni seděli kolem."
      ],
      2,
      "Ve větě „Kolem školy vedla úzká cesta“ výraz kolem řídí druhý pád slova školy. V ostatních větách stojí samostatně jako příslovce.",
      "Zkus najít slovo, jehož pád „kolem“ určuje."
    ],
    [
      "Která vedlejší věta zastupuje předmět?",
      [
        "Poznal jsem, že cesta tudy nevede.",
        "Jakmile zazvonilo, vyšel ze třídy.",
        "Přišel tam, kde začíná les.",
        "Dopis, který jsem dostal, leží na stole."
      ],
      0,
      "V první větě se ptáme „Co jsem poznal?“ Odpovědí je vedlejší věta. Ostatní vedlejší věty vyjadřují čas, místo nebo rozvíjejí podstatné jméno.",
      "Polož k vedlejší větě otázku po předmětu."
    ]
  ],
  "reading": [
    [
      "Která dvojice skutečností nejlépe vyvrací tvrzení, že rekonstrukce zastavila všechny služby knihovny?",
      [
        "Internet nefungoval a oprava trvala tři týdny.",
        "Čítárna byla zavřená a schránka stála u dveří.",
        "Fungovalo výdejní okénko a knihy šlo vracet do schránky.",
        "Počet návštěv klesl a později stoupl."
      ],
      2,
      "Výdej přes okénko i vracení do schránky text výslovně popisuje jako služby fungující během uzavření. Pokles návštěv neříká, které služby běžely.",
      "Hledej služby dostupné během opravy.",
      "Knihovna na tři týdny uzavřela čítárnu, protože se opravovalo topení. Ve dvoře ale otevřela okénko pro výdej objednaných knih a u dveří nechala schránku na jejich vracení. První týden kvůli poruše internetu nepřijímala nové objednávky přes web. Už připravené knihy si lidé mohli vyzvednout. Počet návštěv během opravy klesl a po otevření se vrátil k obvyklé hodnotě."
    ],
    [
      "Který závěr lze doložit oběma výpověďmi?",
      [
        "Představení skončilo dřív, než diváci čekali.",
        "Při uvádění hry nastala technická komplikace.",
        "Diváci si výpadku vůbec nevšimli.",
        "Herci museli kvůli výpadku upravit text hry."
      ],
      1,
      "Marek popisuje zhasnutí reflektorů, Nina potvrzuje nové nasvícení ze sálu. Oba popisují komplikaci se světly. Změnu textu ani reakci všech diváků z jejich slov neznáme.",
      "Vyber tvrzení společné oběma pohledům.",
      "Marek: „Během úvodní scény zhasly reflektory. Chvíli jsem ve tmě hledal dveře, ale svou repliku jsem nakonec řekl podle plánu.“ Nina: „Světla jsme během první scény nahradili lampami ze sálu. Od té chvíle už hra pokračovala v původním tempu.“"
    ],
    [
      "Které tvrzení rozlišuje plán od toho, co text opravdu potvrzuje?",
      [
        "Kůlna se stala dílnou a každý týden se v ní opravují kola.",
        "Porada o kůlně byla zrušena kvůli nedostatku nářadí.",
        "Výstava proběhla, rozhodnutí o dílně mělo teprve přijít.",
        "Dílna se přesunula do sálu vedle výstavy."
      ],
      2,
      "Text potvrzuje uskutečněnou výstavu a uvádí teprve plánované jednání o dílně. O otevření dílny z něj nic nevyplývá.",
      "Najdi poslední událost, která se již stala.",
      "Spolek chtěl přeměnit starou obecní kůlnu v dílnu. Na jaře uspořádal výstavu fotografií v sousedním sále a u vchodu sepsal zájemce o opravy kol. Správce mezitím zjistil, že kůlna potřebuje novou elektroinstalaci. Zastupitelé měli o návrhu hlasovat na schůzi příští měsíc."
    ],
    [
      "Proč je závěr „Emě vadily všechny změny v jízdním řádu“ podle textu příliš silný?",
      [
        "O změnách se Ema dozvěděla až po odjezdu.",
        "Ema nemluvila o jízdním řádu.",
        "Ema si na žádnou změnu nestěžovala.",
        "U jedné změny uznala výhodu pro cestující."
      ],
      3,
      "První spoj by Emě ztížil cestu, ale u pozdějšího uznala výhodu. Absolutní tvrzení o všech změnách je proto v rozporu s jejím hodnocením.",
      "Porovnej první a pozdější spoj.",
      "Od ledna se chystal nový jízdní řád. První ranní spoj měl mít kratší trasu, což Emě komplikovalo cestu do školy. Pozdější spoj přidal zastávku u polikliniky. „Mně časově nepomůže, ale pro lidi, co tam dojíždějí, to bude lepší,“ řekla Ema."
    ]
  ]
};

const makeQuestion = (topic, id, level, [prompt, options, correct, explanation, hint, passage, table]) =>
  ({id, topic, level, subject:topics[topic].subject, prompt, options, correct, explanation, hint, passage, table});

export const questions = Object.entries(bank).flatMap(([topic, entries]) => [
  ...[...entries,...extra[topic]].map((entry,index) => makeQuestion(topic,topic+'-'+(index+1),'warmup',entry)),
  ...examBank[topic].map((entry,index) => makeQuestion(topic,topic+'-exam-'+(index+1),'exam',entry))
]);
