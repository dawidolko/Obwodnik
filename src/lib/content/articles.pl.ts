/*
 * The eight chapters in Polish. The English file has the same chapters with
 * the same sequence of blocks; a unit test compares the two.
 */
import type { ArticleId } from '../site.ts';
import type { Article } from './types.ts';

export const ARTICLES_PL: Record<ArticleId, Article> = {
  basics: {
    lead: 'Cztery wielkości wystarczą, żeby zrozumieć każdy obwód w domu: napięcie, prąd, rezystancja i moc. Reszta to konsekwencje.',
    blocks: [
      { h: 'Obwód musi się zamknąć', id: 'circuit' },
      {
        p: 'Prąd płynie tylko wtedy, gdy ma całą drogę: od źródła, przez odbiornik i z powrotem. Przerwij ją w dowolnym miejscu, a przestaje płynąć wszędzie. Na tym polega łącznik światła.',
      },
      { lesson: 'led' },
      { h: 'Napięcie, prąd, rezystancja', id: 'ohm' },
      {
        list: [
          '**Napięcie U**, w woltach (V): różnica między dwoma punktami, która popycha prąd. Samo napięcie nic nie robi, dopóki obwód jest otwarty.',
          '**Prąd I**, w amperach (A): ile ładunku płynie w ciągu sekundy. To prąd grzeje przewody i pobudza wyłączniki.',
          '**Rezystancja R**, w omach (Ω): opór, który stawia odbiornik albo przewód.',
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
        p: 'Moc mówi, jak szybko urządzenie zużywa energię, a energia to moc pomnożona przez czas. Jedna kilowatogodzina to 1000 W przez godzinę. Koszt policzysz w [kalkulatorze](calculators#cost).',
      },
      { h: 'Prąd przemienny, 50 Hz', id: 'ac' },
      {
        p: 'W gniazdku kierunek prądu zmienia się sto razy na sekundę, bo pełnych okresów jest 50. Napięcie znamionowe to 230 V. Sieć może od niego odbiegać: przez 95 % tygodnia ma się mieścić w granicach ±10 %, a częstotliwość przez 99,5 % tygodnia w ±1 %. [^grid]',
      },
      {
        figure: 'waves',
        caption: 'Trzy fazy to trzy takie same przebiegi przesunięte o jedną trzecią okresu.',
      },
      { h: 'Jedna faza i trzy fazy', id: 'phases' },
      {
        p: 'Do domu dochodzi jeden przewód fazowy albo trzy. Między fazą i przewodem neutralnym jest 230 V, a między dwiema fazami 400 V. [^grid] Skąd ta liczba? 230 · √3 daje 398, zaokrąglane do 400.',
      },
      {
        p: 'Trzy fazy pozwalają rozłożyć obciążenie i zasilić silniki oraz mocne kuchenki. Gdy wszystkie trzy są obciążone tak samo, w neutralnym prąd prawie się znosi.',
      },
      { lesson: 'contactor' },
      { h: 'Szeregowo i równolegle', id: 'parallel' },
      {
        p: 'W szeregu odbiorniki dzielą się napięciem i jeden prąd płynie przez wszystkie. Równolegle każdy dostaje całe napięcie, a prądy się dodają. Lampy i gniazda w domu są połączone równolegle.',
      },
      { lesson: 'parallel' },
      {
        note: 'safety',
        text: 'Bateria 9 V na stole wybacza błędy, sieć 230 V nie. Wszystko, co dotyczy sieci, ćwicz tu na ekranie.',
      },
    ],
  },
  conductors: {
    lead: 'Kolor mówi, do czego służy przewód, a przekrój, ile prądu wytrzyma. Jedno i drugie musi się zgadzać na całej trasie.',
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
        text: 'W starszych budynkach kolory bywają inne albo przypadkowe. Kolor to wskazówka, a o tym, czy przewód jest bezpieczny, decyduje sprawdzenie braku napięcia.',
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
        p: 'Przewód się grzeje, a ciepło musi gdzieś uciec. Dlatego ta sama miedź wytrzymuje mniej w ścianie z wełną niż na wierzchu.',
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
        p: 'Przy 40 °C te wartości mnoży się przez 0,87, przy 50 °C przez 0,71. [^elpar] Kable ułożone obok siebie grzeją się nawzajem i wytrzymują jeszcze mniej.',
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
        p: 'Długi przewód zabiera część napięcia dla siebie. Norma SEP N SEP-E-002 zaleca najwyżej 3 % od licznika do odbiornika i 4 % łącznie od złącza. [^elpar] Swój przypadek policzysz w [kalkulatorze](calculators#drop).',
      },
      { h: 'Którędy idą przewody', id: 'routes' },
      {
        p: 'Trasę prowadzi się w liniach prostych, równolegle do krawędzi ścian i stropu. [^building] Dzięki temu wiadomo, gdzie nie wiercić: nad i pod każdym łącznikiem i gniazdem oraz na poziomie puszek. Nad przewodem ułożonym w tynku musi być co najmniej 5 mm tynku. [^building]',
      },
      { h: 'Łączenie przewodów', id: 'joining' },
      {
        p: 'Żyły łączy się w puszkach, oprawach i rozdzielnicy, złączkami do danego przekroju. Skręcenie drutów i owinięcie taśmą to nie jest połączenie: grzeje się i z czasem luzuje. Puszka ma zostać dostępna.',
      },
      { lesson: 'twoLamps' },
    ],
  },
  protection: {
    lead: 'Trzy zabezpieczenia pilnują trzech różnych rzeczy: przewodu, człowieka i sprzętu. Żadne nie zastąpi pozostałych.',
    blocks: [
      { figure: 'protection', caption: 'Każdy aparat patrzy na coś innego.' },
      { h: 'Wyłącznik nadprądowy', id: 'mcb' },
      {
        p: 'Ma w środku dwa mechanizmy. Elektromagnes reaguje na zwarcie w ułamku sekundy. Pasek bimetalu wygina się powoli od ciepła i reaguje na przeciążenie.',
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
        p: 'Przy małym przeciążeniu wyłącznik się nie spieszy. Prąd 1,13 In może znosić godzinę i dłużej, a przy 1,45 In ma wyłączyć w czasie krótszym niż godzina. [^eti] Dlatego przewód dobiera się z zapasem, a nie na styk.',
      },
      { lesson: 'lamp' },
      { h: 'Bezpiecznik topikowy', id: 'fuse' },
      {
        p: 'Starszy i prostszy: drucik topi się od za dużego prądu. Po zadziałaniu wymienia się wkładkę na taką samą. Naprawianie jej drutem usuwa jedyne zabezpieczenie obwodu.',
      },
      { h: 'Wyłącznik różnicowoprądowy', id: 'rcd' },
      {
        p: 'Porównuje prąd, który wypływa, z tym, który wraca. Jeśli różnica dojdzie do progu, część prądu płynie bokiem, na przykład przez człowieka albo zawilgocony grzejnik, i aparat wyłącza.',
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
        p: 'PE łączy metalowe obudowy z ziemią. Gdy faza dotknie obudowy, prąd płynie przez PE jak przy zwarciu i wyłącznik odcina obwód. Bez PE obudowa zostaje pod napięciem i czeka.',
      },
      {
        p: 'Liczy się czas. W obwodach odbiorczych do 32 A przy 230 V zasilanie ma zniknąć w 0,4 s w układzie TN i w 0,2 s w układzie TT. [^networks]',
      },
      { h: 'Układy sieci', id: 'earthing' },
      {
        figure: 'earthing',
        caption: 'Pierwsza litera mówi o uziemieniu źródła, druga o obudowach u odbiorcy.',
      },
      {
        list: [
          '**TN-C**: jeden przewód PEN pełni obie role. Spotkasz go w starych budynkach. Wyłącznika różnicowoprądowego nie da się w nim poprawnie użyć. [^networks]',
          '**TN-S**: N i PE osobno na całej długości.',
          '**TN-C-S**: PEN dochodzi do budynku i tam dzieli się na N i PE. Miejsce podziału się uziemia, a dalej te przewody nie mogą się już spotkać. [^networks]',
          '**TT**: odbiorca ma własny uziom, niezależny od uziemienia sieci.',
        ],
      },
      {
        p: 'Przewód PEN ma co najmniej 10 mm² miedzi albo 16 mm² aluminium i nie wolno wstawiać w niego łącznika. [^networks] W nowych obwodach N i PE są zawsze osobne. [^building]',
      },
      { h: 'Ochrona przeciwprzepięciowa', id: 'surge' },
      {
        p: 'Ogranicznik przepięć odprowadza do ziemi krótkie skoki napięcia, na przykład po wyładowaniu w linię. Przepisy wymagają go w instalacji budynku. [^building] Symulacja go nie ma.',
      },
    ],
  },
  'consumer-unit': {
    lead: 'Rozdzielnica wygląda groźnie, a czyta się ją jak spis treści: od góry całość, niżej kolejne obwody.',
    blocks: [
      { h: 'Kolejność aparatów', id: 'order' },
      {
        steps: [
          '**Rozłącznik główny** odcina całe mieszkanie jednym ruchem.',
          '**Ogranicznik przepięć** pilnuje skoków napięcia.',
          '**Wyłączniki różnicowoprądowe**, zwykle kilka, każdy dla grupy obwodów.',
          '**Wyłączniki nadprądowe**, po jednym na obwód.',
          '**Szyny N i PE** zbierają przewody powrotne i ochronne.',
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
        p: 'Kilka wyłączników różnicowoprądowych zamiast jednego to wygoda: upływ w pralce nie gasi światła i lodówki. Każda taka grupa ma wtedy własną szynę N. Pomieszanie przewodów N dwóch grup to częsta przyczyna wyłączeń bez widocznego powodu.',
      },
      { h: 'Selektywność', id: 'selectivity' },
      {
        p: 'Przy zwarciu ma zadziałać aparat najbliżej usterki, a nie główny. Przepisy wprost wymagają tej zasady. [^building] W praktyce dobiera się do siebie prądy i charakterystyki kolejnych zabezpieczeń.',
      },
      { h: 'Moduły i szyna', id: 'modules' },
      {
        p: 'Aparaty zatrzaskuje się na szynie TH 35. Jeden moduł ma 18 mm szerokości, tyle co jednobiegunowy wyłącznik. [^eti] Rozdzielnicę wybiera się z zapasem wolnych modułów na przyszłe obwody.',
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
        text: 'Na tym kończy się rola domownika. Osłon rozdzielnicy nie zdejmuje się bez uprawnień: przed rozłącznikiem głównym napięcie jest zawsze, nawet gdy w domu jest ciemno.',
      },
    ],
  },
  rooms: {
    lead: 'Każde pomieszczenie stawia instalacji inne pytanie: w kuchni o moc, w łazience o wodę, w pokoju dziecka o małe palce.',
    blocks: [
      {
        figure: 'plan',
        caption: 'Schematyczny plan: gniazda, łączniki i lampy zaznaczone symbolami.',
      },
      { h: 'Przedpokój', id: 'hall' },
      {
        list: [
          'Tu zwykle wisi rozdzielnica. Dostęp do niej ma być wolny, bez szafy na stałe przed drzwiczkami.',
          'Mieszkanie w budynku wielorodzinnym ma mieć dzwonek, a jego przycisk montuje się od 0,8 do 1,2 m nad posadzką. [^building]',
          'Długi korytarz to miejsce na [układ schodowy](lesson:twoWay) albo [czujnik ruchu](lesson:motion).',
        ],
      },
      { lesson: 'bell' },
      { h: 'Kuchnia', id: 'kitchen' },
      {
        list: [
          'Gniazda do urządzeń kuchennych mają osobny obwód. [^building] Czajnik, piekarnik i zmywarka razem łatwo przekraczają 16 A.',
          'Płyta indukcyjna i piekarnik dużej mocy dostają zwykle własne zabezpieczenie, często trójfazowe.',
          'Gniazda planuje się z dala od zlewu i palników, tak żeby kabel urządzenia nad nimi nie wisiał.',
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
          'Najwięcej gniazd w domu i najwięcej listew. Lepiej zaplanować dwa gniazda więcej niż zasilać wszystko z jednej listwy.',
          'Listwa nie zwiększa tego, co wytrzyma obwód. Dwa mocne grzejniki w jednej listwie to przepis na przegrzaną wtyczkę.',
          'Żyrandol z dwiema grupami żarówek obsłuży [łącznik świecznikowy](lesson:twoGang).',
        ],
      },
      { h: 'Pokój dziecka', id: 'child' },
      {
        list: [
          'Gniazda z przesłonami torów: otwierają się dopiero, gdy oba bolce wchodzą razem.',
          'Lampka nocna i ładowarka wymagają gniazda przy łóżku, żeby kabel nie leżał w poprzek podłogi.',
          'Wyłącznik różnicowoprądowy 30 mA dla tych gniazd to wymaganie, nie dodatek. [^rcdUse]',
        ],
      },
      {
        note: 'limit',
        text: 'To najważniejsze zasady, a nie projekt. Dokładne odległości i dobór osprzętu wynikają z norm serii PN-HD 60364 i z projektu instalacji.',
      },
    ],
  },
  measurements: {
    lead: 'Instalacja, która działa, nie musi być bezpieczna. Różnicę pokazują dopiero pomiary.',
    blocks: [
      { h: 'Zanim ktokolwiek dotknie przewodu', id: 'before' },
      {
        p: 'Przepisy podają kolejność czynności przed pracą przy wyłączonych urządzeniach. [^work] Pomijanie kroków to najkrótsza droga do wypadku.',
      },
      {
        steps: [
          'Wyłącz zasilanie i zabezpiecz je przed ponownym włączeniem.',
          'Oznacz miejsce wyłączenia, żeby nikt nie załączył go w dobrej wierze.',
          'Sprawdź, że napięcia nie ma, na każdym przewodzie.',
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
        text: 'Część pomiarów robi się pod napięciem. To zadanie dla osoby z uprawnieniami pomiarowymi i sprawdzonym miernikiem.',
      },
    ],
  },
  faults: {
    lead: 'Większość usterek zdradza się sama: tym, co wyłączyło, kiedy i co było wtedy podłączone.',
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
        p: 'Najgorsze usterki nie dają objawów, bo wszystko świeci. Pokażą je dopiero oględziny i pomiary.',
      },
      {
        list: [
          '**Łącznik w przewodzie N**: lampa gaśnie, ale oprawka jest pod napięciem.',
          '**Brak PE**: czajnik grzeje tak samo, ale przy uszkodzeniu nic nie wyłączy.',
          '**Za duży wyłącznik do cienkiego przewodu**: nic nie opada, za to grzeje się ściana.',
        ],
      },
      { lesson: 'neutral' },
      { h: 'Czego nie robić', id: 'dont' },
      {
        list: [
          'Nie wymieniaj wyłącznika na większy, bo opada. On chroni przewód, a przewód się nie zmienił.',
          'Nie usuwaj wyłącznika różnicowoprądowego, bo przeszkadza. Szukaj upływu.',
          'Nie łącz PE z N w gnieździe, bo brakuje przewodu. To przenosi napięcie na obudowy.',
        ],
      },
    ],
  },
  tools: {
    lead: 'Dobre narzędzie robi jedną rzecz pewnie. Te poniżej składają się na podstawowy zestaw i na to, czego ma w nim nie być.',
    blocks: [
      { h: 'Sprawdzanie napięcia', id: 'voltage' },
      {
        list: [
          '**Dwubiegunowy wskaźnik napięcia**: dwie końcówki, pokazuje napięcie między dwoma punktami. To nim potwierdza się brak napięcia.',
          '**Próbnik neonowy** w śrubokręcie: daje znać o fazie, ale milczy też z innych powodów, na przykład gdy stoisz na dobrej izolacji. Nie nadaje się do potwierdzania, że jest bezpiecznie.',
          '**Wskaźnik bezdotykowy**: przydaje się do szukania trasy, a nie do decyzji, czy wolno dotknąć.',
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
