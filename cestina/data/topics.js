export const topics = [
  { id: 'pravopis', name: 'Pravopis', symbol: 'i/y', description: 'Procvič si zápis slov, koncovky a shodu přísudku s podmětem.', topics: [
    ['vyjmenovana','Vyjmenovaná slova'],['iy','I/Y'],['sz','S/Z'],['me-mne','Mě/mně'],['predpony','Předpony a přípony'],['velka','Velká písmena'],['shoda','Shoda přísudku s podmětem']] },
  { id: 'tvaroslovi', name: 'Tvarosloví', symbol: 'slovem', description: 'Poznej slovní druhy a najdi správný tvar slova.', topics: [
    ['druhy','Slovní druhy'],['kategorie','Mluvnické kategorie'],['sklonovani','Skloňování'],['casovani','Časování'],['spisovne','Spisovné a nespisovné tvary']] },
  { id: 'skladba', name: 'Skladba', symbol: 'věta', description: 'Rozebírej věty a souvětí, hledej vazby a doplňuj čárky.', topics: [
    ['cleny','Větné členy'],['souveti','Věta jednoduchá a souvětí'],['vedlejsi','Druhy vedlejších vět'],['vztahy','Větné vztahy'],['interpunkce','Interpunkce'],['rozbor','Rozbor souvětí']] },
  { id: 'slovnik', name: 'Slovní zásoba a tvoření slov', symbol: 'slovo', description: 'Zkoumej významy, ustálená spojení a stavbu slov.', topics: [
    ['synonyma','Synonyma a antonyma'],['homonyma','Homonyma'],['vyznam','Význam slov'],['stavba','Stavba slova'],['tvoreni','Slovotvorba'],['frazemy','Frazémy']] },
  { id: 'text', name: 'Práce s textem', symbol: 'Aa', description: 'Najdi podstatné informace a ověř, co z textu opravdu vyplývá.', topics: [
    ['porozumeni','Čtení s porozuměním'],['informace','Vyhledávání informací'],['myslenka','Hlavní myšlenka textu'],['vyroky','Význam výroků'],['nazory','Fakta a názory'],['souvislosti','Souvislosti mezi částmi textu']] },
  { id: 'literatura', name: 'Literatura a sloh', symbol: 'A…', description: 'Rozlišuj žánry, slohové útvary a prostředky, které autoři používají.', topics: [
    ['zanry','Literární druhy a žánry'],['prostredky','Básnické prostředky'],['pojmy','Základní literární pojmy'],['utvary','Slohové útvary'],['styly','Funkční styly']] }
];

// Page numbers from the numbered tasks in the bundled CERMAT solution guides.
export const guidePages = {
  "cz-2026-r1": [2, 2, 3, 3, 3, 4, 0, 5, 6, 6, 6, 6, 7, 0, 8, 9, 10, 10, 0, 11, 12, 12, 12, 13, 13, 0, 14, 14, 15, 15],
  "cz-2026-r2": [2, 3, 3, 3, 3, 4, 5, 5, 6, 6, 6, 7, 0, 0, 8, 9, 10, 10, 0, 12, 12, 12, 13, 13, 0, 14, 15, 15, 15, 16],
  "cz-2026-n1": [2, 3, 3, 3, 3, 4, 5, 0, 6, 6, 7, 7, 0, 8, 9, 9, 10, 10, 0, 0, 12, 12, 12, 13, 13, 0, 14, 15, 15, 16],
  "cz-2026-n2": [2, 2, 2, 3, 3, 4, 5, 6, 6, 6, 7, 0, 7, 8, 9, 9, 10, 0, 12, 12, 12, 12, 13, 13, 0, 14, 15, 15, 15, 16],
  "cz-2025-r1": [2, 3, 3, 3, 4, 4, 5, 5, 6, 6, 6, 7, 0, 0, 8, 9, 10, 0, 0, 12, 12, 13, 13, 0, 14, 15, 15, 16, 16, 16],
  "cz-2025-r2": [2, 3, 3, 3, 4, 4, 5, 6, 6, 7, 7, 0, 0, 8, 9, 10, 0, 0, 12, 12, 13, 13, 13, 0, 14, 15, 15, 15, 16, 16],
  "cz-2024-r1": [2, 3, 3, 3, 4, 5, 5, 6, 6, 7, 7, 0, 8, 8, 9, 10, 10, 0, 12, 12, 12, 13, 13, 13, 0, 14, 15, 15, 0, 16],
  "cz-2024-r2": [2, 3, 3, 3, 4, 5, 5, 6, 6, 6, 7, 0, 8, 8, 9, 10, 10, 0, 12, 12, 12, 12, 13, 13, 0, 14, 14, 15, 0, 16],
  "cz-2023-r1": [2, 2, 3, 3, 3, 4, 4, 5, 6, 6, 6, 7, 0, 0, 8, 9, 9, 10, 0, 12, 12, 12, 13, 13, 0, 14, 15, 15, 15, 16],
  "cz-2023-r2": [2, 3, 3, 3, 4, 4, 5, 6, 6, 7, 7, 0, 8, 8, 0, 9, 10, 10, 11, 12, 0, 12, 13, 13, 0, 14, 15, 15, 15, 16],
  "cz-2022-r1": [2, 3, 3, 3, 4, 4, 5, 5, 6, 6, 6, 0, 0, 8, 9, 9, 10, 0, 0, 12, 12, 13, 13, 13, 0, 15, 15, 15, 16, 16],
  "cz-2022-r2": [2, 3, 3, 3, 4, 5, 6, 6, 6, 6, 7, 7, 0, 8, 9, 10, 10, 0, 0, 12, 12, 13, 13, 14, 0, 15, 15, 15, 16, 16],
  "cz-2021-r1": [2, 2, 3, 3, 3, 4, 4, 5, 0, 6, 6, 7, 7, 0, 8, 9, 9, 10, 0, 11, 12, 12, 12, 13, 13, 0, 14, 15, 15, 15],
  "cz-2021-r2": [2, 2, 3, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 0, 8, 9, 9, 10, 0, 12, 12, 12, 13, 13, 0, 0, 15, 15, 15, 16],
  "cz-2021-i1": [2, 3, 3, 3, 4, 4, 4, 5, 6, 6, 6, 6, 7, 0, 8, 9, 9, 10, 0, 11, 12, 0, 13, 13, 13, 14, 14, 15, 0, 15],
  "cz-2020-r1": [2, 3, 3, 3, 0, 4, 5, 6, 6, 6, 6, 7, 7, 8, 8, 9, 9, 10, 0, 11, 12, 12, 13, 13, 0, 14, 14, 15, 15, 15],
  "cz-2020-i1": [2, 2, 3, 3, 0, 4, 5, 6, 0, 7, 7, 7, 7, 8, 9, 10, 11, 12, 0, 14, 14, 14, 0, 0, 16, 17, 17, 17, 17, 18],
  "cz-2019-r1": [2, 2, 3, 3, 0, 4, 4, 5, 5, 6, 6, 6, 7, 7, 8, 9, 10, 0, 11, 11, 12, 12, 12, 0, 13, 14, 14, 15, 15, 15],
  "cz-2019-r2": [2, 2, 3, 0, 4, 4, 4, 5, 6, 6, 6, 6, 7, 7, 8, 9, 10, 0, 12, 12, 12, 13, 0, 0, 14, 15, 15, 16, 16, 17],
  "cz-2019-i1": [2, 2, 3, 3, 4, 4, 4, 5, 6, 6, 6, 7, 0, 8, 0, 9, 10, 0, 11, 11, 12, 12, 12, 13, 14, 14, 15, 15, 15, 15],
  "cz-2018-r1": [2, 2, 3, 0, 4, 4, 4, 5, 6, 7, 0, 9, 9, 9, 10, 10, 11, 0, 12, 13, 13, 13, 14, 14, 15, 0, 16, 17, 17, 17],
  "cz-2018-r2": [2, 2, 3, 3, 0, 4, 4, 4, 5, 0, 6, 7, 0, 0, 9, 9, 10, 10, 0, 11, 0, 12, 13, 13, 14, 14, 15, 15, 15, 16],
  "cz-2018-i1": [2, 2, 3, 3, 4, 4, 4, 5, 0, 6, 6, 7, 7, 7, 8, 9, 10, 11, 12, 12, 13, 13, 13, 14, 14, 15, 15, 0, 0, 16],
  "cz-2017-r1": [2, 2, 3, 3, 3, 4, 5, 5, 5, 0, 6, 6, 6, 7, 7, 8, 8, 9, 10, 11, 0, 11, 12, 0, 13, 0, 14, 14, 15, 15],
  "cz-2017-r2": [2, 2, 2, 3, 4, 5, 0, 5, 5, 6, 6, 0, 8, 8, 8, 8, 9, 10, 10, 0, 0, 11, 12, 12, 12, 13, 14, 14, 14, 14],
  "cz-2017-i1": [2, 2, 3, 0, 4, 5, 5, 6, 6, 7, 0, 0, 7, 8, 8, 9, 9, 10, 0, 11, 12, 12, 12, 12, 13, 14, 0, 15, 15, 15],
  "cz-2016-r1": [2, 2, 3, 4, 4, 5, 5, 6, 6, 0, 7, 7, 7, 8, 8, 9, 10, 10, 0, 11, 11, 12, 0, 12, 13, 14, 14, 14, 14, 15],
  "cz-2016-i1": [2, 2, 2, 3, 3, 4, 4, 5, 6, 0, 7, 7, 0, 0, 8, 9, 9, 9, 10, 10, 11, 12, 12, 13, 13, 13, 14, 14, 14, 15],
  "cz-2015-r1": [2, 2, 2, 3, 3, 4, 5, 6, 6, 6, 0, 7, 8, 8, 9, 10, 0, 11, 12, 12, 12, 13, 0, 13, 14, 15, 15, 16, 16, 16],
  "cz-2015-i1": [2, 2, 2, 3, 3, 4, 5, 5, 5, 6, 6, 7, 7, 8, 0, 8, 9, 10, 10, 11, 11, 11, 0, 12, 13, 13, 0, 14, 14, 15],
};
