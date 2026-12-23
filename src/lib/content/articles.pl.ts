/*
 * The chapters in Polish. The English file has the same chapters with
 * the same sequence of blocks; a unit test compares the two.
 */
import type { ArticleId } from '../site.ts';
import type { Article } from './types.ts';

export const ARTICLES_PL: Record<ArticleId, Article> = {
  basics: {
    lead: 'Napięcie, prąd, rezystancja i moc. Tymi czterema liczbami opiszesz lampę, czajnik i zwarcie w gnieździe.',
    blocks: [
      { h: 'Obwód musi się zamknąć', id: 'circuit' },
      {
        p: 'Prąd płynie z zacisku L przez odbiornik i wraca przewodem N. Przerwa w dowolnym miejscu zatrzymuje go w całym obwodzie, ale nie zabiera napięcia: przed przerwą faza jest nadal. Dlatego łącznik światła wstawia się w L, a nie w N.',
      },
      { lesson: 'led' },
      { h: 'Napięcie, prąd, rezystancja', id: 'ohm' },
      {
        list: [
          '**Napięcie U**, w woltach (V): różnica potencjałów między dwoma punktami. Mierzy się je zawsze między czymś a czymś: L i N, L i PE.',
          '**Prąd I**, w amperach (A): natężenie w jednym przewodzie. Od niego grzeją się żyły i od niego działają wyłączniki.',
          '**Rezystancja R**, w omach (Ω): opór odbiornika, żyły albo styku. Poluzowana śruba ma ułamek oma i przy 16 A już się grzeje.',
        ],
      },
      {
        formula: 'I = U / R',
        where: 'Lampa 60 W ma około 882 Ω, więc przy 230 V płynie 230 / 882 = 0,26 A.',
      },
      {
        p: 'Z tego wzoru widać, czym jest **zwarcie**: gdy zamiast lampy zostaje sam przewód, R spada do ułamka oma, a prąd rośnie do setek amperów.',
      },
      { h: 'Moc i energia', id: 'power' },
      {
        formula: 'P = U · I · cos φ',
        where: 'Dla czajnika i grzejnika cos φ = 1. Czajnik 2200 W pobiera 2200 / 230 = 9,6 A.',
      },
      {
        p: 'Energia to moc razy czas. Kilowatogodzina to 1000 W przez godzinę: pół godziny czajnika 2000 W albo cztery doby lampy LED 10 W. Koszt policzysz w [kalkulatorze](calculators#cost).',
      },
      { h: 'Prąd przemienny, 50 Hz', id: 'ac' },
      {
        p: 'W ciągu sekundy jest 50 pełnych okresów, więc prąd zmienia kierunek sto razy. Napięcie znamionowe to 230 V, a dopuszczalne odchylenie ±10 % przez 95 % tygodnia, czyli od 207 do 253 V. Częstotliwość ma się mieścić w ±1 % przez 99,5 % tygodnia. [^grid]',
      },
      {
        figure: 'waves',
        caption: 'Trzy fazy to trzy takie same przebiegi przesunięte o jedną trzecią okresu.',
      },
      { h: 'Jedna faza i trzy fazy', id: 'phases' },
      {
        p: 'Do domu dochodzi jeden przewód fazowy albo trzy. Między fazą i N jest 230 V, między dwiema fazami 400 V. [^grid] Druga liczba wynika z pierwszej: 230 · √3 = 398 V, w zaokrągleniu 400 V.',
      },
      {
        p: 'Trzy fazy zasilają silniki i mocne płyty, a obwody jednofazowe rozkłada się między nie po równo. Przy równym obciążeniu prądy w N się znoszą. Przerwany N w sieci trójfazowej jest groźny dla sprzętu: na słabiej obciążonej fazie napięcie rośnie wtedy znacznie ponad 230 V.',
      },
      { lesson: 'contactor' },
      { h: 'Szeregowo i równolegle', id: 'parallel' },
      {
        p: 'W szeregu odbiorniki dzielą się napięciem i jeden prąd płynie przez wszystkie. Równolegle każdy dostaje całe napięcie, a prądy się dodają. Lampy i gniazda w domu są połączone równolegle.',
      },
      { lesson: 'parallel' },
      {
        note: 'safety',
        text: 'Na stole ćwicz z baterią 9 V. Układy na 230 V łącz tylko na ekranie.',
      },
    ],
  },
  conductors: {
    lead: 'Kolor żyły mówi, do czego służy, przekrój, ile prądu wytrzyma, a sposób ułożenia, ile z tego zostaje.',
    blocks: [
      { h: 'Kolory żył', id: 'colours' },
      { figure: 'cable', caption: 'Przewód trzyżyłowy: faza, neutralny i ochronny.' },
      {
        table: {
          caption: 'Kolory przewodów w Polsce, prąd przemienny [^zpe]',
          head: ['Przewód', 'Oznaczenie', 'Kolor'],
          rows: [
            ['Fazowy, jedna faza', 'L', 'brązowy, czarny lub szary'],
            ['Fazowe, trzy fazy', 'L1, L2, L3', 'brązowy, czarny, szary'],
            ['Neutralny', 'N', 'niebieski'],
            ['Ochronny', 'PE', 'żółto-zielony'],
            ['Ochronno-neutralny', 'PEN', 'żółto-zielony z niebieską końcówką'],
          ],
        },
      },
      {
        note: 'safety',
        text: 'W starszych budynkach kolory bywają inne albo przypadkowe. Niebieska żyła bywa tam przedłużeniem fazy od łącznika. Przed dotknięciem sprawdza się brak napięcia na każdej żyle, bez względu na kolor.',
      },
      { h: 'Co znaczy YDYżo 3x2,5', id: 'marking' },
      {
        list: [
          '**Y** na początku i w środku: izolacja żył i powłoka z polwinitu (PVC). [^zpe]',
          '**D**: żyła z jednego drutu. **L** oznacza linkę, czyli wiele cienkich drucików. [^zpe]',
          '**żo**: w środku jest żyła żółto-zielona. [^zpe]',
          '**3x2,5**: trzy żyły po 2,5 mm².',
        ],
      },
      { h: 'Ile prądu wytrzyma przewód', id: 'capacity' },
      {
        p: 'Granicą jest temperatura izolacji: dla PVC 70 °C. Ta sama żyła 2,5 mm² wytrzymuje 27 A na wierzchu ściany, a w ścianie z wełną 18,5 A, bo ciepło nie ma jak uciec.',
      },
      {
        table: {
          caption:
            'Obciążalność długotrwała w amperach: miedź, PVC, dwie obciążone żyły, otoczenie 30 °C [^elpar]',
          head: ['Przekrój', 'W ścianie z izolacją', 'W rurce na ścianie', 'Kabel na ścianie'],
          rows: [
            ['1,5 mm²', '14', '16,5', '19,5'],
            ['2,5 mm²', '18,5', '23', '27'],
            ['4 mm²', '25', '30', '36'],
            ['6 mm²', '32', '38', '46'],
            ['10 mm²', '43', '52', '63'],
          ],
        },
      },
      {
        p: 'Przy 40 °C te wartości mnoży się przez 0,87, przy 50 °C przez 0,71. [^elpar] Kable ułożone w wiązce grzeją się nawzajem, więc ich obciążalność jest jeszcze mniejsza.',
      },
      {
        formula: 'IB ≤ In ≤ Iz',
        where:
          'Prąd odbiorników IB, prąd wyłącznika In, obciążalność przewodu Iz: zawsze w tej kolejności. [^elpar]',
      },
      { lesson: 'overload' },
      { h: 'Najmniejszy przekrój i miedź', id: 'smallest' },
      {
        p: 'W instalacji ułożonej na stałe przewód miedziany ma co najmniej 1,5 mm². [^elpar] Do 10 mm² włącznie żyły muszą być miedziane. [^building]',
      },
      { h: 'Spadek napięcia', id: 'drop' },
      {
        p: 'Na żyłach też odkłada się napięcie, tym większe, im dłuższy i cieńszy przewód. Norma SEP N SEP-E-002 zaleca najwyżej 3 % od licznika do odbiornika i 4 % łącznie od złącza. [^elpar] Swój przypadek policzysz w [kalkulatorze](calculators#drop).',
      },
      { h: 'Którędy idą przewody', id: 'routes' },
      {
        p: 'Trasę prowadzi się w liniach prostych, równolegle do krawędzi ścian i stropu. [^building] Stąd wiadomo, gdzie nie wiercić: pionowo nad i pod każdym gniazdem i łącznikiem oraz w poziomie na wysokości puszek. Nad przewodem ułożonym w tynku musi być co najmniej 5 mm tynku. [^building]',
      },
      { h: 'Łączenie przewodów', id: 'joining' },
      {
        p: 'Żyły łączy się w puszkach, oprawach i rozdzielnicy [złączką instalacyjną](symbols/joint) o tylu torach, ile jest żył. Kolejność: odizoluj na długość z obudowy, wciśnij do oporu, pociągnij każdą żyłę. Skręcone druty pod taśmą luzują się i grzeją. Puszki nie wolno zatynkować.',
      },
      { symbols: ['joint', 'supply1', 'supply3'] },
      { lesson: 'twoLamps' },
      {
        p: 'Kabel do garażu, bramy lub altany idzie w ziemi. Głębokość, piasek i folię opisuje rozdział [Kable w ziemi](underground-cables).',
      },
    ],
  },
  protection: {
    lead: 'Wyłącznik nadprądowy chroni przewód, różnicowoprądowy człowieka, ogranicznik przepięć sprzęt. Potrzebne są wszystkie trzy i sprawny przewód PE.',
    blocks: [
      {
        figure: 'protection',
        caption: 'Co mierzy każdy z trzech aparatów i co dzięki temu chroni.',
      },
      { h: 'Wyłącznik nadprądowy', id: 'mcb' },
      {
        p: 'Ma dwa wyzwalacze. Elektromagnes działa przy zwarciu, w setnych częściach sekundy. Pasek bimetalu nagrzewa się prądem, wygina i zwalnia zamek przy przeciążeniu, po sekundach albo minutach.',
      },
      {
        figure: 'curves',
        caption:
          'Przy jakim prądzie działa elektromagnes: wielokrotność prądu znamionowego. [^eti]',
      },
      {
        list: [
          '**B**, od 3 do 5 razy In: oświetlenie i gniazda w domu.',
          '**C**, od 5 do 10 razy In: odbiorniki z większym prądem rozruchu, na przykład silniki.',
          '**D**, od 10 do 20 razy In: ciężki rozruch, na przykład transformatory.',
        ],
      },
      {
        p: 'Małe przeciążenie trwa długo. Prąd 1,13 In może znosić godzinę i dłużej, a przy 1,45 In ma wyłączyć w czasie krótszym niż godzina. [^eti] Dla B16 to 18 A bez wyłączenia i 23 A przez godzinę. Tyle musi znieść przewód, więc na B16 daje się 2,5 mm², a nie 1,5 mm².',
      },
      { lesson: 'lamp' },
      { h: 'Bezpiecznik topikowy', id: 'fuse' },
      {
        p: 'Topik we wkładce przepala się od prądu zwarcia. Wkładka gG chroni też przed przeciążeniem. Po zadziałaniu wkłada się nową o tym samym prądzie i charakterystyce, nigdy naprawianą drutem. W domu bezpieczniki zostały głównie w złączu i przed licznikiem.',
      },
      { h: 'Wyłącznik różnicowoprądowy', id: 'rcd' },
      {
        p: 'L i N przechodzą przez jeden rdzeń. Gdy oba prądy są równe, ich pola się znoszą. Gdy część prądu ucieka przez człowieka albo zawilgoconą grzałkę, w uzwojeniu na rdzeniu pojawia się sygnał i aparat wyłącza.',
      },
      {
        list: [
          'Do ochrony ludzi służy prąd różnicowy **do 30 mA**, do ochrony przeciwpożarowej do 500 mA. [^zpe]',
          'Wymagany jest dla gniazd ogólnego użytku do 20 A i dla wszystkich obwodów w łazience. [^rcdUse]',
          '**Typ AC** widzi tylko prąd przemienny. **Typ A** widzi też prąd pulsujący, jaki dają urządzenia z elektroniką, dlatego producenci zalecają go w domach. [^hager]',
          'Przycisk TEST sprawdza sam mechanizm. ABB zaleca naciskać go co pół roku, jeśli przepisy nie mówią inaczej. [^abb]',
        ],
      },
      {
        note: 'limit',
        text: 'Wyłącznik różnicowoprądowy nie widzi człowieka, który dotyka naraz L i N: prąd wypływa i wraca, więc różnicy nie ma. Nie zauważy też zwarcia L z N ani przeciążenia.',
      },
      { lesson: 'residual' },
      { h: 'Przewód ochronny', id: 'earth' },
      {
        p: 'PE łączy metalowe obudowy z uziemionym punktem sieci. Gdy faza dotknie obudowy, przez PE płynie prąd zwarcia i wyłącznik odcina obwód. Bez PE nic nie wyłączy, a obudowa ma 230 V względem ziemi.',
      },
      {
        p: 'Wyłączenie ma zdążyć przed porażeniem. W obwodach odbiorczych do 32 A przy 230 V zasilanie ma zniknąć w 0,4 s w układzie TN i w 0,2 s w układzie TT. [^networks]',
      },
      { h: 'Układy sieci', id: 'earthing' },
      {
        figure: 'earthing',
        caption:
          'T z przodu: źródło uziemione. Druga litera: obudowy odbiorców połączone z siecią (N) albo z własnym uziomem (T). W TN-C-S uziemienie jest wprost w punkcie rozdziału PEN.',
      },
      {
        list: [
          '**TN-C**: jeden przewód PEN jest zarazem ochronny i neutralny. Spotkasz go w starych budynkach. Bolec gniazda dostaje tam PEN jako pierwszy, a N mostkiem od bolca. [^measuring] Wyłącznika różnicowoprądowego się w nim nie stosuje. [^measuring]',
          '**TN-S**: N i PE osobno na całej długości.',
          '**TN-C-S**: PEN dochodzi do złącza lub rozdzielnicy głównej i tam dzieli się na N i PE. Uziemia się sam punkt podziału: PEN wchodzi na szynę PE, od niej idzie przewód do uziomu i mostek do szyny N. Za tym punktem N i PE nie mogą się już spotkać. [^networks]',
          '**TT**: odbiorca ma własny uziom, niezależny od uziemienia sieci.',
        ],
      },
      {
        p: 'Przewód PEN ma co najmniej 10 mm² miedzi albo 16 mm² aluminium i nie wolno wstawiać w niego łącznika. [^networks] W nowych obwodach N i PE są zawsze osobne. [^building]',
      },
      { symbols: ['mcb', 'fuse', 'rcd2', 'isolator'] },
      { h: 'Ochrona przeciwprzepięciowa', id: 'surge' },
      {
        p: 'Ogranicznik zwiera na chwilę L i N z PE, gdy napięcie skoczy po wyładowaniu lub łączeniu w sieci. Przepisy wymagają go w instalacji budynku. [^building] Który typ, gdzie i jak krótko go podłączyć, opisuje rozdział [Ochrona przeciwprzepięciowa](surge-protection).',
      },
    ],
  },
  'surge-protection': {
    lead: 'Ogranicznik przepięć działa tylko wtedy, gdy ma właściwy typ, stoi blisko wejścia zasilania i ma krótką drogę do uziemienia.',
    blocks: [
      { h: 'Skąd bierze się przepięcie', id: 'source' },
      {
        p: 'Uderzenie pioruna w linię albo w pobliżu budynku i przełączenia w sieci dają skok napięcia do kilku kilowoltów, który trwa mikrosekundy. Izolacja przewodów zwykle to wytrzymuje, elektronika w telewizorze i sterowniku pieca nie. Przepisy wymagają urządzenia ochrony przeciwprzepięciowej w instalacji elektrycznej budynku. [^building]',
      },
      { h: 'Typ 1, 2 i 3', id: 'types' },
      {
        figure: 'spdPlaces',
        caption: 'Kształt udaru, na który bada się ogranicznik, i miejsce montażu.',
      },
      {
        list: [
          '**Typ 1** wytrzymuje część prądu pioruna, badany prądem Iimp 10/350 µs. Potrzebny, gdy budynek ma instalację odgromową albo zasila go linia napowietrzna. Norma PN-HD 60364-5-534 żąda wtedy co najmniej 12,5 kA na biegun. [^rst]',
          '**Typ 2** zbija przepięcia indukowane i łączeniowe, badany prądem In 8/20 µs. W rozdzielnicy głównej wystarcza, gdy nie ma odgromu, a budynek zasila kabel w ziemi. Stawia się go też w rozdzielnicach piętrowych. [^rst]',
          '**Typ 3** chroni jedno urządzenie i stoi tuż przy nim, w gnieździe albo listwie. Sam nie wystarcza, bo ma małą wytrzymałość.',
          'Nazwy „klasa B”, „klasa C” i „B+C” są potoczne. Na aparacie szukaj T1, T2 albo T1+T2. [^rst]',
        ],
      },
      { symbols: ['spd'] },
      { h: 'Miejsce w rozdzielnicy', id: 'place' },
      {
        p: 'Kolejność od zasilania: rozłącznik główny, ogranicznik przepięć, kontrola faz, wyłączniki różnicowoprądowe, wyłączniki nadprądowe. [^rst] Rozłącznik stoi pierwszy, żeby wkład dało się wymienić bez napięcia. Przed licznikiem ogranicznik wolno zamontować tylko za zgodą operatora. Stoen Operator dopuszcza tam wyłącznie ograniczniki iskiernikowe, w plombowanej części tablicy. [^stoen]',
      },
      {
        p: 'Liczba biegunów zależy od układu sieci. Trójfazowa instalacja TN-C potrzebuje trzech modułów, a TN-S czterech, bo osobny N też trzeba chronić. [^rst]',
      },
      { h: 'Krótkie przewody', id: 'leads' },
      {
        figure: 'spdLeads',
        caption:
          'Liczy się suma odcinka od fazy i odcinka do szyny PE. Układ V usuwa pierwszy z nich.',
      },
      {
        p: 'Prąd udaru narasta tak szybko, że na każdym metrze przewodu pojawia się dodatkowe napięcie. Przykład z poradnika Phoenix Contact: 2 m przewodów przy 10 kA dodają około 2,5 kV do napięcia, które przepuszcza sam ogranicznik. [^phoenix] Dlatego oba odcinki razem mają mieć do 0,5 m, a nigdy więcej niż 1 m. [^dehn]',
      },
      {
        list: [
          'Przewód do głównej szyny uziemiającej: **16 mm²** miedzi dla typu 1, **6 mm²** dla typu 2. [^rst]',
          'Prosto, bez pętli i bez zapasu zwiniętego w rozdzielnicy.',
          'W układzie V przewody fazowe wchodzą na zacisk ogranicznika i z niego wychodzą dalej. Zacisk przewodzi wtedy cały prąd instalacji, więc sprawdź jego obciążalność.',
        ],
      },
      { h: 'Dobezpieczenie', id: 'backup' },
      {
        p: 'Producent podaje największe zabezpieczenie, które może stać przed ogranicznikiem, na przykład 160 A gG w odgałęzieniu i 80 A gG w układzie V. [^phoenix] Osobny bezpiecznik przed ogranicznikiem jest potrzebny tylko wtedy, gdy zabezpieczenie w zasilaniu jest większe od tej wartości. W domu z zabezpieczeniem 25, 32 albo 63 A zwykle się go nie daje, bo wydłuża drogę udaru i pogarsza ochronę. [^rst]',
      },
      { h: 'Sprawdzanie', id: 'check' },
      {
        steps: [
          'Raz w roku i po silnej burzy obejrzyj okienka wkładów. Czerwone oznacza wymianę.',
          'Wkład zastąp takim samym: ten sam typ, napięcie i producent.',
          'Przed pomiarem izolacji wyjmij wkłady, a po pomiarze włóż je z powrotem.',
        ],
      },
      {
        note: 'limit',
        text: 'Ogranicznik nie zastępuje instalacji odgromowej i nie chroni przed długotrwałym podwyższeniem napięcia, na przykład po przerwaniu N. Na stole w symulacji nie przewodzi, bo przepięć symulacja nie liczy.',
      },
    ],
  },
  'energy-meter': {
    lead: 'Licznik i zabezpieczenie przed nim są po stronie operatora sieci i pod plombą. Twoja instalacja zaczyna się za licznikiem.',
    blocks: [
      { h: 'Droga od sieci do mieszkania', id: 'way' },
      {
        figure: 'meterChain',
        caption: 'Od złącza do rozdzielnicy. Żółty znak oznacza miejsce z plombą operatora.',
      },
      {
        steps: [
          '**Złącze** z bezpiecznikami. Tu odłącza się budynek od sieci. Przepisy każą umieścić je w miejscu dostępnym dla obsługi i zabezpieczyć przed osobami postronnymi. [^building]',
          '**Zabezpieczenie przedlicznikowe** ogranicza pobór mocy i chroni przewód do mieszkania.',
          '**Licznik** mierzy energię w kilowatogodzinach.',
          '**Wewnętrzna linia zasilająca** (WLZ) prowadzi do rozdzielnicy w mieszkaniu.',
        ],
      },
      { h: 'Gdzie wisi licznik', id: 'place' },
      {
        p: 'W budynku wielorodzinnym licznik musi być poza mieszkaniem, w zamykanej szafce. W każdym budynku ma być łatwo dostępny i osłonięty przed uszkodzeniem i osobami nieuprawnionymi. [^building] Dom jednorodzinny ma go zwykle w szafce złączowo-pomiarowej w ogrodzeniu.',
      },
      { symbols: ['meter', 'fuse', 'isolator'] },
      { h: 'Zabezpieczenie przedlicznikowe', id: 'premeter' },
      {
        list: [
          'Rodzaj, miejsce i prąd zabezpieczenia głównego określają warunki przyłączenia. [^grid]',
          'Prąd wynika z mocy przyłączeniowej. Jedna faza 25 A to 230 · 25 = 5,75 kW, trzy fazy 25 A to około 17 kW.',
          'Ma być selektywne z zabezpieczeniami za licznikiem i z tymi w złączu. [^stoen]',
          'Operator je plombuje albo zamyka w plombowanej obudowie. [^stoen]',
        ],
      },
      {
        p: 'Gdy opada zabezpieczenie przedlicznikowe, a wyłączniki w mieszkaniu stoją, najczęściej pracowało naraz za dużo urządzeń na jednej fazie. Pomaga rozłożenie obwodów między fazy. Większe zabezpieczenie wymaga wniosku do operatora o zwiększenie mocy.',
      },
      { h: 'Odczyt i próba licznika', id: 'read' },
      {
        list: [
          'Licznik elektroniczny wyświetla na zmianę datę i stany kolejnych stref taryfy. Co znaczy który kod, podaje instrukcja operatora.',
          'Dioda opisana na przykład 1000 imp/kWh mignie tysiąc razy na każdą kilowatogodzinę. Jedno mignięcie co 3,6 s to pobór 1000 W.',
          'Próba: włącz sam czajnik 2000 W i policz mignięcia przez minutę. Przy 1000 imp/kWh ma ich być około 33.',
        ],
      },
      { h: 'Podlicznik', id: 'submeter' },
      {
        p: 'Własny licznik na szynę za rozłącznikiem głównym pokaże zużycie garażu, pompy ciepła albo wynajmowanego pokoju. Faza i N przechodzą przez niego, PE go omija. Do rozliczeń z operatorem się nie nadaje.',
      },
      {
        note: 'safety',
        text: 'Plomb nie zrywa się samodzielnie. Każda praca, która narusza plombę operatora, wymaga jego wcześniejszej zgody. Zaciski przed rozłącznikiem głównym są zawsze pod napięciem.',
      },
    ],
  },
  'consumer-unit': {
    lead: 'Czyta się ją od zasilania do odpływów: rozłącznik, ogranicznik przepięć, wyłączniki różnicowoprądowe, a za nimi po jednym wyłączniku na obwód.',
    blocks: [
      { h: 'Kolejność aparatów', id: 'order' },
      {
        steps: [
          '**Rozłącznik główny** odcina L i N całego mieszkania. Jego strona zasilania zostaje pod napięciem.',
          '**Ogranicznik przepięć** tuż za nim, z jak najkrótszym przewodem do szyny PE. [^rst] Za nim można dodać [lampki faz](phase-lamps).',
          '**Wyłączniki różnicowoprądowe**, po jednym na grupę obwodów, każdy z własną szyną N.',
          '**Wyłączniki nadprądowe**, po jednym na obwód.',
          '**Szyny N i PE** zbierają niebieskie i żółto-zielone przewody obwodów.',
        ],
      },
      {
        scene: 'smallBoard',
        caption:
          'Mała rozdzielnica z jednego z zadań: rozłącznik, wyłącznik różnicowoprądowy i dwa obwody. Światło jest włączone.',
      },
      { lesson: 'smallBoard' },
      { h: 'Dlaczego obwodów jest tyle', id: 'circuits' },
      {
        p: 'W mieszkaniu przepisy wymagają osobnych obwodów dla: oświetlenia, gniazd ogólnego przeznaczenia, gniazd w łazience, gniazd do urządzeń w kuchni i odbiorników, które potrzebują własnego zabezpieczenia. [^building]',
      },
      {
        p: 'Przy jednym wyłączniku różnicowoprądowym upływ w pralce gasi też światło i lodówkę. Dlatego dzieli się obwody na grupy, każda z własnym aparatem i własną szyną N. Gdy przewód N trafi na szynę innej grupy, wyłączają się oba aparaty, choć izolacja jest dobra.',
      },
      { h: 'Selektywność', id: 'selectivity' },
      {
        p: 'Przy zwarciu w gnieździe ma opaść B16 tego gniazda, a nie zabezpieczenie przedlicznikowe. Przepisy wprost tego wymagają. [^building] Dwa wyłączniki o zbliżonych prądach nie są selektywne: przy dużym prądzie zwarcia elektromagnesy obu działają razem. Pewny dobór dają tabele producenta.',
      },
      { h: 'Moduły i szyna', id: 'modules' },
      {
        p: 'Aparaty zatrzaskuje się na szynie TH 35. Jeden moduł ma 18 mm szerokości, tyle co jednobiegunowy wyłącznik. [^eti] Policz moduły wszystkich aparatów i zostaw wolne miejsca na kolejne obwody.',
      },
      { h: 'Gdy coś wyłączy', id: 'tripped' },
      {
        steps: [
          'Sprawdź, który aparat opadł, i przeczytaj opis obwodu.',
          'Wyjmij z gniazd wszystko, co jest na tym obwodzie.',
          'Załącz raz. Jeśli trzyma, podłączaj urządzenia po kolei: winne pokaże się samo.',
          'Jeśli wyłącza dalej bez urządzeń, usterka jest w instalacji. Zostaw wyłączone i wezwij elektryka.',
        ],
      },
      {
        note: 'safety',
        text: 'Dalej domownik już nic nie robi. Osłon rozdzielnicy nie zdejmuje się bez uprawnień: przed rozłącznikiem głównym napięcie jest zawsze, nawet gdy w domu jest ciemno.',
      },
    ],
  },
  'phase-lamps': {
    lead: 'Trzy lampki na szynie mówią, czy do rozdzielnicy dochodzą wszystkie trzy fazy. Zajmują jeden moduł i oszczędzają szukania po ciemku.',
    blocks: [
      { h: 'Co pokazują', id: 'show' },
      {
        list: [
          '**Świecą trzy**: L1, L2 i L3 są w rozdzielnicy.',
          '**Nie świeci jedna**: brakuje tej fazy. Działa część obwodów, a silnik trójfazowy buczy i się grzeje. Odłącz go od razu.',
          '**Nie świeci żadna**: brak zasilania, wyłączony rozłącznik główny albo zadziałało zabezpieczenie lampek.',
        ],
      },
      { h: 'Podłączenie', id: 'wiring' },
      {
        figure: 'phaseLamps',
        caption:
          'Lampki biorą trzy fazy zza rozłącznika głównego przez własne małe zabezpieczenie.',
      },
      {
        steps: [
          'Wyłącz rozłącznik główny, zabezpiecz go i sprawdź brak napięcia na jego wyjściu.',
          'Zapnij lampkę na szynie obok rozłącznika.',
          'Połącz L1, L2 i L3 w kolejności z obudowy, a N z szyną N sprzed wyłączników różnicowoprądowych.',
          'Załącz zasilanie: mają świecić wszystkie trzy.',
        ],
      },
      {
        p: 'F&F w instrukcji modelu LK-713K wymaga osobnego zabezpieczenia do 6 A, gdy przed lampką stoi zabezpieczenie 25 A lub większe. Ten model bierze 1,7 mA na 3 × 230 V i przyjmuje przewody do 2,5 mm². [^fif] Powód jest prosty: cienki przewód do lampki musi mieć zabezpieczenie dobrane do siebie, a nie do całej rozdzielnicy.',
      },
      { symbols: ['phaseLamps', 'mcb3'] },
      { h: 'Czego nie pokażą', id: 'limits' },
      {
        list: [
          'Kolejności faz. Zamienione L1 i L2 świecą tak samo.',
          'Przerwy w N obwodu za lampką ani przerwy w PE.',
          'Wartości napięcia. Do tego służy woltomierz na szynę albo przekaźnik kontroli napięcia, który przy zaniku fazy sam odłączy silnik.',
        ],
      },
      {
        note: 'safety',
        text: 'Zgaszona lampka nie dowodzi, że napięcia nie ma. Mogła się zepsuć. Przed dotknięciem sprawdź każdą żyłę wskaźnikiem dwubiegunowym.',
      },
    ],
  },
  rooms: {
    lead: 'W kuchni liczy się moc i osobne obwody, w łazience strefy i 30 mA, w pokoju dziecka przesłony w gniazdach.',
    blocks: [
      {
        figure: 'plan',
        caption: 'Plan z symbolami instalacyjnymi. Każdy z nich jest w legendzie pod rysunkiem.',
      },
      { symbols: ['socket', 'switch1', 'switchTwoWay', 'push', 'lamp', 'mcb'] },
      { h: 'Przedpokój', id: 'hall' },
      {
        list: [
          'Tu zwykle wisi rozdzielnica. Nie zabudowuj jej szafą: dźwignie mają być dostępne od razu.',
          'Mieszkanie w budynku wielorodzinnym ma mieć dzwonek, a jego przycisk montuje się od 0,8 do 1,2 m nad posadzką. [^building]',
          'Długi korytarz to miejsce na [układ schodowy](lesson:twoWay) albo [czujnik ruchu](lesson:motion).',
        ],
      },
      { lesson: 'bell' },
      { h: 'Kuchnia', id: 'kitchen' },
      {
        list: [
          'Gniazda do urządzeń kuchennych mają osobny obwód. [^building] Czajnik, piekarnik i zmywarka razem łatwo przekraczają 16 A.',
          'Płyta indukcyjna dostaje własny obwód, zwykle dwu- albo trójfazowy, bo jedna faza przy B16 daje tylko 3680 W.',
          'Gniazda nad blatem stawia się z boku zlewu i płyty, a nie nad nimi, żeby kabel czajnika nie wisiał nad wodą ani palnikiem.',
        ],
      },
      { lesson: 'overload' },
      { h: 'Łazienka', id: 'bathroom' },
      { figure: 'bathroom', caption: 'Strefy przy wannie, widok z boku.' },
      {
        list: [
          '**Strefa 0**: wnętrze wanny lub brodzika.',
          '**Strefa 1**: nad nimi, do 225 cm od podłogi. [^bathroomSizes]',
          '**Strefa 2**: pas 60 cm poza strefą 1, do tej samej wysokości. [^bathroomSizes]',
          'W strefach 1 i 2 sprzęt ma stopień ochrony co najmniej IPX4, a gniazda 230 V są poza strefami. [^bathroom]',
          'Przy prysznicu bez brodzika strefy 2 nie ma, za to strefa 1 sięga 120 cm. [^bathroom]',
        ],
      },
      {
        p: 'Wszystkie obwody łazienki chroni wyłącznik różnicowoprądowy do 30 mA. [^rcdUse] Gniazda w łazience mają osobny obwód. [^building] Metalowe rury i grzejniki łączy się z przewodem ochronnym połączeniami wyrównawczymi. [^building]',
      },
      { h: 'Salon', id: 'living' },
      {
        list: [
          'Za telewizorem zaplanuj gniazda na każde urządzenie, zamiast jednej listwy: telewizor, dekoder, konsola, router i głośniki to już pięć wtyczek.',
          'Lampę stojącą najwygodniej zasilić z gniazda załączanego łącznikiem przy drzwiach. To [dopuszczalne rozwiązanie](symbols/socket).',
          'Żyrandol z dwiema grupami żarówek obsłuży [łącznik świecznikowy](lesson:twoGang).',
        ],
      },
      { h: 'Pokój dziecka', id: 'child' },
      {
        list: [
          'Gniazda z przesłonami: otwory odsłaniają się dopiero, gdy oba bolce wtyczki wchodzą razem.',
          'Lampka nocna i ładowarka wymagają gniazda przy łóżku, żeby kabel nie leżał w poprzek podłogi.',
          'Wyłącznik różnicowoprądowy 30 mA dla tych gniazd to wymaganie, nie dodatek. [^rcdUse]',
        ],
      },
      {
        note: 'limit',
        text: 'To wybrane zasady. Rozmieszczenie i dobór osprzętu określa projekt według norm serii PN-HD 60364.',
      },
    ],
  },
  accessories: {
    lead: 'Ten sam łącznik kupisz do puszki w ścianie i do przykręcenia na wierzch. Różnią się puszką, sposobem mocowania i szczelnością.',
    blocks: [
      { h: 'Podtynkowy i natynkowy', id: 'kinds' },
      {
        figure: 'mounting',
        caption: 'Osprzęt podtynkowy chowa się w puszce, natynkowy ma własną obudowę na ścianie.',
      },
      {
        table: {
          caption: 'Co wybrać',
          head: ['Cecha', 'Podtynkowy', 'Natynkowy'],
          rows: [
            ['Gdzie', 'pokoje, kuchnia, przedpokój', 'garaż, piwnica, warsztat, elewacja'],
            [
              'Przewód',
              'pod tynkiem lub w pustej ścianie',
              'w uchwytach, rurce lub listwie na ścianie',
            ],
            ['Puszka', 'osobna, Ø 60 mm', 'niepotrzebna, obudowa jest puszką'],
            ['Szczelność', 'zwykle IP20', 'często IP44 lub więcej'],
            ['Montaż po remoncie', 'wymaga kucia', 'bez kucia, przewód zostaje widoczny'],
          ],
        },
      },
      { h: 'Puszka podtynkowa', id: 'box' },
      {
        list: [
          'Standard 60 mm oznacza rozstaw wkrętów, którymi mocuje się gniazdo lub łącznik. [^boxes]',
          'Głębokości spotykane w sklepach to około 41 mm (płytka), 61 mm (głęboka) i 81 mm (bardzo głęboka). Płytka mieści sam mechanizm, głęboka także złączki. [^boxes]',
          'Ściemniacz, czujnik i moduł sterowania zajmują więcej miejsca. Do nich daj puszkę głęboką.',
          'Krawędź puszki ma być równo z tynkiem. Osadzoną za głęboko ratuje pierścień dystansowy, wystającą trzeba przyciąć. [^boxes]',
          'Do płyty gipsowo-kartonowej jest osobna puszka z łapkami, które chwytają płytę od tyłu. [^elbud]',
        ],
      },
      { h: 'Montaż gniazda krok po kroku', id: 'steps' },
      {
        steps: [
          'Wyłącz obwód, zabezpiecz go i sprawdź brak napięcia na każdej żyle.',
          'Zostaw w puszce tyle żyły, żeby mechanizm dało się wysunąć przed ścianę.',
          'Odizoluj na długość ze wzornika na mechanizmie. Najpierw podłącz PE, potem N, na końcu L.',
          'Pociągnij każdą żyłę. Goła miedź nie może wystawać z zacisku.',
          'Ułóż żyły w głębi puszki, wsuń mechanizm, wypoziomuj i przykręć wkrętami do puszki. Łapki rozporowe zostaw na puszki bez wkrętów.',
          'Załóż ramkę, załącz obwód i zmierz: L–N, L–PE, N–PE. Na końcu ciągłość PE.',
        ],
      },
      { h: 'Osprzęt natynkowy', id: 'surface' },
      {
        list: [
          'Przewód wprowadź od dołu. Woda spłynie wtedy po nim poza obudowę, a nie do środka.',
          'Dławnica musi pasować do średnicy przewodu. Za luźna nie trzyma szczelności, więc IP44 zostaje tylko na papierze. [^elbud]',
          'Nieużywane otwory zaślep.',
          'Na zewnątrz potrzebna jest też klapka na gnieździe i miejsce osłonięte od deszczu.',
        ],
      },
      { h: 'Co znaczy IP44', id: 'ip' },
      {
        p: 'Pierwsza cyfra 4: do środka nie wejdzie nic grubszego niż 1 mm. Druga cyfra 4: obudowa wytrzyma bryzgi z każdej strony. IP55 znosi już strumień wody. [^elbud] W łazience sama szczelność nie wystarcza, bo gniazda 230 V muszą być poza strefami. [^bathroom]',
      },
      { symbols: ['switch1', 'switch2', 'switchTwoWay', 'switchInter', 'dimmer', 'socket'] },
      { lesson: 'socket' },
    ],
  },
  'underground-cables': {
    lead: 'Kabel do garażu, bramy albo altany leży na 70 cm, w piasku i pod niebieską folią. Opisuje to norma N SEP-E-004.',
    blocks: [
      { h: 'Wykop w przekroju', id: 'trench' },
      {
        figure: 'trench',
        caption:
          'Wykop w skali dla kabla do 1 kV poza terenem rolnym, według N SEP-E-004. [^cables]',
      },
      { h: 'Głębokość', id: 'depth' },
      {
        table: {
          caption:
            'Najmniejsza głębokość kabla do 1 kV, od powierzchni gruntu do jego górnej powierzchni',
          head: ['Gdzie', 'Głębokość', 'Źródło'],
          rows: [
            ['Działka, trawnik', '70 cm', 'N SEP-E-004 [^cables]'],
            [
              'Pod chodnikiem: zasilanie oświetlenia i sygnalizacji',
              '50 cm',
              'N SEP-E-004 [^cables]',
            ],
            ['Pole, las, teren zadrzewiony', '100 cm', 'standard Enea Operator [^enea]'],
          ],
        },
      },
      {
        p: 'Płycej wolno położyć kabel tylko tam, gdzie głębokości nie da się zachować, na przykład przy wejściu do budynku albo przy obejściu rury. Na tym odcinku musi leżeć w rurze osłonowej. [^enea]',
      },
      { h: 'Kolejność prac', id: 'steps' },
      {
        steps: [
          'Sprawdź na mapie i u gestorów sieci, co już leży w ziemi. Przy skrzyżowaniach kop ręcznie.',
          'Wykop rów i usuń z dna kamienie i gruz.',
          'Wsyp **10 cm piasku**. W gruncie piaszczystym kabel może leżeć wprost na dnie. [^cables]',
          'Ułóż kabel luźno, lekko falą, bez naprężeń i ostrych załamań.',
          'Zasyp go kolejną warstwą **10 cm piasku** i ubij. [^cables]',
          'Dosyp gruntu rodzimego i połóż **niebieską folię 25 do 35 cm nad kablem**, na całej długości. [^cables]',
          'Załóż na kabel oznaczniki co 10 m, przy mufach i skrzyżowaniach. [^cables]',
          'Zanim zasypiesz, zrób zdjęcia i zmierz trasę od stałych punktów. Zmierz też izolację kabla.',
        ],
      },
      { h: 'Folia', id: 'tape' },
      {
        p: 'Niebieska oznacza kabel do 1 kV, czerwona powyżej 1 kV. [^cables] Folia ma być szersza niż kable pod nią: Enea wymaga, żeby wystawała co najmniej 5 cm z każdej strony. [^enea] Nie chroni przed łopatą, tylko ostrzega, że pod spodem jest kabel.',
      },
      { h: 'Odległości', id: 'distances' },
      {
        table: {
          caption: 'Najmniejsze odległości kabla do 1 kV w ziemi według N SEP-E-004 [^enea]',
          head: ['Od czego', 'Na skrzyżowaniu, w pionie', 'Obok siebie, w poziomie'],
          rows: [
            ['Inny kabel do 1 kV', '15 cm', '5 cm'],
            ['Rura wodna, ściekowa, cieplna', '25 cm + średnica rury', '25 cm + średnica rury'],
            ['Ściana budynku, fundament', 'nie krzyżuje się', '50 cm'],
            ['Zbiornik gazu lub paliwa', 'nie krzyżuje się', '200 cm'],
          ],
        },
      },
      {
        p: 'Mniejsze odstępy są możliwe w osłonie otaczającej i po uzgodnieniu z właścicielem sąsiedniej instalacji. Przy gazociągu obowiązuje jego strefa kontrolowana, więc pytaj gestora sieci. [^enea]',
      },
      { h: 'Jaki kabel', id: 'cable' },
      {
        list: [
          'Do ziemi idzie kabel w powłoce do układania w gruncie, na przykład YKY 0,6/1 kV. Przewód YDY do tego się nie nadaje.',
          'Przekrój dobierz z obciążalności i ze spadku napięcia. Przy 40 m do garażu częściej decyduje spadek, policz go w [kalkulatorze](calculators#drop).',
          'Obwód do ogrodu i garażu z gniazdami dostaje wyłącznik różnicowoprądowy 30 mA. [^rcdUse]',
          'Przejście przez ścianę prowadź w rurze ze spadkiem na zewnątrz i uszczelnij.',
        ],
      },
      {
        note: 'limit',
        text: 'Podajemy N SEP-E-004 za opracowaniami producenta kabli i operatora sieci, bo norma jest płatna. Tablice operatora powołują wydanie z 2004 roku, więc przed robotami sprawdź je w aktualnym wydaniu.',
      },
    ],
  },
  measurements: {
    lead: 'Lampa świeci także wtedy, gdy PE jest przerwany. Czy zabezpieczenia zadziałają, widać dopiero w protokole pomiarów.',
    blocks: [
      { h: 'Zanim ktokolwiek dotknie przewodu', id: 'before' },
      {
        p: 'Przepisy podają kolejność czynności przed pracą przy wyłączonych urządzeniach. [^work] Kroków się nie przestawia i nie pomija.',
      },
      {
        steps: [
          'Wyłącz zasilanie i zabezpiecz je przed ponownym włączeniem.',
          'Oznacz miejsce wyłączenia tabliczką „Nie załączać”, bo ktoś szuka już, czemu nie ma światła.',
          'Sprawdź brak napięcia na każdej żyle, wskaźnikiem sprawdzonym chwilę wcześniej na czynnym gnieździe.',
          'Uziem, jeśli wymaga tego technologia pracy.',
          'Oznacz strefę pracy.',
        ],
      },
      { h: 'Kto może to robić', id: 'who' },
      {
        p: 'Montaż, naprawy i pomiary wymagają świadectwa kwalifikacyjnego. [^qualifications] Świadectwo jest ważne pięć lat. [^energy] Sama obsługa domowych urządzeń zgodnie z instrukcją, na przykład włączenie wyłącznika, go nie wymaga. [^qualifications]',
      },
      { h: 'Kiedy się mierzy', id: 'when' },
      {
        list: [
          '**Przed użytkowaniem**: instalacji w budynku mieszkalnym nie wolno używać bez pomiarów i odbioru potwierdzonego protokołem. [^building]',
          '**Okresowo**: co najmniej raz na pięć lat, razem z kontrolą budynku. [^construction]',
          '**Po przeróbkach** i po każdym zdarzeniu, które mogło uszkodzić izolację, na przykład po zalaniu.',
        ],
      },
      { h: 'Co się mierzy', id: 'what' },
      {
        table: {
          caption: 'Podstawowe pomiary w instalacji do 500 V [^measuring]',
          head: ['Pomiar', 'O co pyta', 'Warunek'],
          rows: [
            [
              'Ciągłość PE',
              'Czy przewód ochronny dochodzi do każdego punktu',
              'próba prądem co najmniej 0,2 A, źródło 4 do 24 V',
            ],
            [
              'Rezystancja izolacji',
              'Czy prąd nie ucieka między żyłami',
              'co najmniej 1 MΩ przy napięciu próby 500 V',
            ],
            ['Pętla zwarcia', 'Czy przy zwarciu wyłącznik zdąży', 'Zs ≤ 2/3 · Uo / Ia'],
            [
              'Wyłącznik różnicowoprądowy',
              'Czy wyłącza przy właściwym prądzie i dość szybko',
              'miernikiem, przycisk TEST nie wystarcza',
            ],
          ],
        },
      },
      { h: 'Pętla zwarcia na liczbach', id: 'loop' },
      {
        p: 'Wyłącznik B16 działa natychmiast na pewno przy 5 · 16 = 80 A. [^eti] Żeby tyle popłynęło przy 230 V, cała pętla może mieć najwyżej 230 / 80 = 2,9 Ω.',
      },
      {
        formula: 'Zs ≤ 2/3 · 230 / 80 = 1,9 Ω',
        where:
          'Zapas jednej trzeciej jest dlatego, że mierzy się przewody zimne, a przy zwarciu się grzeją. [^measuring]',
      },
      {
        note: 'safety',
        text: 'Część pomiarów robi się pod napięciem. Robi je osoba ze świadectwem obejmującym pomiary, sprawnym i sprawdzonym miernikiem.',
      },
    ],
  },
  faults: {
    lead: 'Zacznij od trzech pytań: który aparat opadł, kiedy i co było wtedy włączone.',
    blocks: [
      { h: 'Objaw, przyczyna, następny krok', id: 'table' },
      {
        table: {
          caption: 'Najczęstsze objawy w domu',
          head: ['Co się dzieje', 'Prawdopodobna przyczyna', 'Co możesz zrobić'],
          rows: [
            [
              'Wyłącznik nadprądowy opada natychmiast',
              'zwarcie w urządzeniu albo w przewodzie',
              'odłącz urządzenia; jeśli opada dalej, wezwij elektryka',
            ],
            [
              'Opada po kilku minutach',
              'przeciążenie: za dużo mocy na jednym obwodzie',
              'przełącz część urządzeń do gniazd innego obwodu',
            ],
            [
              'Opada różnicowoprądowy',
              'upływ: zawilgocone urządzenie, uszkodzona grzałka, przewód',
              'odłączaj urządzenia po kolei, zacznij od tych z wodą',
            ],
            [
              'Nie działa część gniazd',
              'poluzowane połączenie w pierwszym z nich albo w puszce',
              'nie używaj obwodu, wezwij elektryka',
            ],
            [
              'Gniazdo działa tylko przy włączonym łączniku',
              'gniazdo załączane łącznikiem, dozwolone, na przykład do lampy stojącej',
              'to nie usterka: opisz gniazdo, a [taki układ](lesson:switchedSocket) możesz połączyć na próbę',
            ],
            [
              'Lampa działa tylko w niektórych położeniach łączników',
              'pomylony zacisk P w układzie schodowym',
              'sprawdź to w [zadaniu](lesson:twoWay), naprawę zleć',
            ],
            [
              'Zgaszona lampa LED lekko się żarzy',
              'mały prąd przez podświetlenie łącznika albo faza na lampie',
              'zleć sprawdzenie, co przerywa łącznik',
            ],
          ],
        },
      },
      { h: 'Kiedy wyłączyć od razu', id: 'now' },
      {
        list: [
          'Gniazdo lub wtyczka jest ciepła, zżółkła albo czuć spaleniznę.',
          'Słychać trzaski albo widać iskrzenie, którego wcześniej nie było.',
          'Mrowi, gdy dotykasz obudowy urządzenia lub kranu.',
          'Do instalacji dostała się woda.',
        ],
      },
      {
        note: 'safety',
        text: 'W takich przypadkach wyłącz obwód albo całe zasilanie w rozdzielnicy i nie włączaj go, dopóki ktoś z uprawnieniami nie znajdzie przyczyny.',
      },
      { h: 'Trzy błędy, które działają', id: 'hidden' },
      {
        p: 'Te usterki nie dają objawów. Znajdą je dopiero oględziny i pomiary.',
      },
      {
        list: [
          '**Łącznik w przewodzie N**: lampa gaśnie, ale oprawka jest pod napięciem.',
          '**Brak PE**: czajnik grzeje tak samo, ale przy uszkodzeniu nic nie wyłączy.',
          '**Za duży wyłącznik do cienkiego przewodu**: nic nie opada, a izolacja w ścianie się starzeje i kruszeje.',
        ],
      },
      { lesson: 'neutral' },
      { h: 'Czego nie robić', id: 'dont' },
      {
        list: [
          'Nie wymieniaj wyłącznika na większy, bo opada. On chroni przewód, a przewód się nie zmienił.',
          'Nie usuwaj wyłącznika różnicowoprądowego, bo przeszkadza. Szukaj upływu.',
          'Nie łącz PE z N w gnieździe instalacji trójprzewodowej (TN-S). Wyjątkiem jest stara instalacja z przewodem PEN: tam bolec i N muszą się łączyć, ale PEN wchodzi najpierw na zacisk ochronny, a N dostaje mostek. [^measuring]',
        ],
      },
    ],
  },
  tools: {
    lead: 'Dwubiegunowy wskaźnik napięcia, multimetr, ściągacz izolacji, praska i wkrętaki do 1000 V. Oraz trzy rzeczy, których w skrzynce ma nie być.',
    blocks: [
      { h: 'Sprawdzanie napięcia', id: 'voltage' },
      {
        list: [
          '**Dwubiegunowy wskaźnik napięcia**: dwie końcówki, pokazuje napięcie między dwoma punktami. To nim potwierdza się brak napięcia.',
          '**Próbnik neonowy** w śrubokręcie: świeci na fazie, ale nie świeci też wtedy, gdy stoisz na dobrej izolacji albo neonówka się zepsuła. Braku napięcia nim się nie potwierdza.',
          '**Wskaźnik bezdotykowy**: pomaga znaleźć trasę przewodu. Reaguje na pole, więc o tym, czy wolno dotknąć, nie rozstrzyga.',
        ],
      },
      {
        note: 'safety',
        text: 'Wskaźnik sprawdza się przed użyciem i po nim na punkcie, który na pewno jest pod napięciem. Brak wskazania zepsutego przyrządu wygląda tak samo jak brak napięcia.',
      },
      { h: 'Pomiary', id: 'meters' },
      {
        list: [
          '**Multimetr**: napięcie, rezystancja, ciągłość. Dobry do obwodów na baterię i do urządzeń odłączonych od sieci.',
          '**Miernik cęgowy**: mierzy prąd bez rozłączania przewodu, obejmując jedną żyłę.',
          '**Miernik instalacji**: pętla zwarcia, izolacja, wyłączniki różnicowoprądowe. Nim robi się protokół. Zobacz [pomiary](measurements).',
        ],
      },
      { h: 'Praca z przewodem', id: 'wire' },
      {
        list: [
          '**Ściągacz izolacji** zdejmuje izolację bez nacinania miedzi. Nacięty drut pęka przy pierwszym zgięciu.',
          '**Praska i tulejki** do linki: bez tulejki druciki rozchodzą się pod śrubą.',
          '**Złączki** dobrane do przekroju i rodzaju żyły, bo nie każda złączka przyjmuje i drut, i linkę.',
          '**Wkrętaki izolowane** aż po końcówkę, opisane przez producenta jako przeznaczone do prac pod napięciem do 1000 V. To rezerwa na pomyłkę, a nie zgoda na pracę pod napięciem.',
        ],
      },
      { h: 'Do nauki na stole', id: 'learning' },
      {
        p: 'Bateria 9 V, płytka stykowa, kilka diod, rezystory 330 i 470 Ω, przycisk i brzęczyk wystarczą, żeby połączyć na żywo pierwsze zadania. Wartości rezystorów odczytasz [z pasków](calculators#resistor).',
      },
      { lesson: 'parallel' },
      { h: 'Czego w zestawie nie potrzebujesz', id: 'not' },
      {
        list: [
          'Taśmy izolacyjnej jako sposobu łączenia przewodów.',
          'Drutu do naprawiania wkładek bezpiecznikowych.',
          'Lampki kontrolnej zrobionej z oprawki i dwóch kabli.',
        ],
      },
    ],
  },
};
