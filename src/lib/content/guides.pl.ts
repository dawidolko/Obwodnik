/*
 * Guides that answer one question each, and the long text under the meter and
 * the exam. The same blocks, ids and sources as in the English file.
 */
import type { GuideTextId } from '../site.ts';
import type { Article } from './types.ts';

export const GUIDES_PL: Record<GuideTextId, Article> = {
  'socket-wiring': {
    lead: 'Do gniazdka dochodzą trzy żyły: brązowa L na lewy styk, niebieska N na prawy, żółto-zielona PE na bolec. Niżej jest schemat, który otworzysz i przećwiczysz.',
    blocks: [
      {
        views: 'socket',
        caption: 'Gniazdo na obwodzie B16: ten sam obwód z obrazkami i jako schemat.',
      },
      { open: 'socket' },
      { h: 'Który przewód na który zacisk', id: 'terminals' },
      {
        table: {
          caption: 'Zaciski gniazda, patrząc od przodu, bolec u góry',
          head: ['Zacisk', 'Przewód', 'Kolor żyły'],
          rows: [
            ['Bolec', 'ochronny PE', 'żółto-zielony [^zpe]'],
            ['Lewy styk', 'fazowy L [^measuring]', 'brązowy, czarny lub szary [^zpe]'],
            ['Prawy styk', 'neutralny N', 'niebieski [^zpe]'],
          ],
        },
      },
      {
        figure: 'socketFront',
        caption: 'Gniazdo od przodu: L po lewej, N po prawej, PE na bolcu.',
      },
      { h: 'Kolejność podłączania', id: 'steps' },
      {
        steps: [
          'Wyłącz obwód, zabezpiecz go przed włączeniem i sprawdź brak napięcia na każdej żyle.',
          'Odizoluj żyły na długość ze wzornika na mechanizmie gniazda.',
          'Podłącz najpierw PE, potem N, na końcu L. Pociągnij każdą żyłę.',
          'Ułóż żyły w puszce, przykręć mechanizm i załóż ramkę.',
          'Załącz obwód i zmierz go. Co i jak, ćwiczysz [miernikiem na tej stronie](meter).',
        ],
      },
      { h: 'Stara instalacja: dwie żyły i PEN', id: 'old' },
      {
        p: 'W układzie TN-C jeden przewód PEN jest zarazem ochronny i neutralny. Najpierw idzie na bolec, a dopiero mostek z bolca zasila styk N. [^measuring] Przy odwrotnej kolejności obluzowany mostek odcina ochronę, a urządzenie działa dalej, więc nikt tego nie zauważy.',
      },
      { figure: 'socketTnc', caption: 'PEN wchodzi na bolec, mostek idzie z bolca na styk N.' },
      { h: 'Kilka gniazd na jednym przewodzie', id: 'row' },
      {
        p: 'Gniazda łączy się równolegle: L z L, N z N, PE z PE. Każde dostaje pełne 230 V, a wspólny przewód niesie sumę prądów. Ile ich może być, liczy poradnik [ile gniazdek na obwód](sockets-per-circuit).',
      },
      { lesson: 'socketRow' },
      { h: 'Przewód i zabezpieczenie', id: 'protection' },
      {
        list: [
          'Zwykle YDYżo 3x2,5 i wyłącznik B16. Wyłącznik może przez godzinę znosić 1,45 swojego prądu, więc 1,5 mm² jest dla niego za cienkie. [^eti]',
          'Gniazda ogólnego użytku do 20 A chroni wyłącznik różnicowoprądowy 30 mA. [^rcdUse]',
          'W łazience gniazdo stoi poza strefami 0, 1 i 2. [^bathroom]',
        ],
      },
      {
        note: 'safety',
        text: 'Montaż gniazda wymaga kwalifikacji i wyłączonego obwodu. Ten schemat służy do nauki, a nie do pracy pod napięciem.',
      },
      {
        faq: [
          {
            q: 'Czy zamiana L i N w gniazdku jest groźna?',
            a: 'Urządzenie zwykle zadziała, ale jego wyłącznik może przerywać N zamiast fazy. W środku zostaje wtedy napięcie, choć urządzenie jest zgaszone.',
          },
          {
            q: 'Co zrobić, gdy z puszki wychodzą tylko dwie żyły?',
            a: 'To prawdopodobnie układ TN-C. Bolec dostaje PEN jako pierwszy, a wyłącznika różnicowoprądowego się tam nie stosuje. Najlepszym wyjściem jest nowy obwód z trzema żyłami.',
          },
          {
            q: 'Czy gniazdko można podłączyć przewodem 1,5 mm²?',
            a: 'Nie z wyłącznikiem B16. Przy 1,5 mm² zabezpieczenie musiałoby mieć najwyżej 10 A, a takie wyłączy przy czajniku i żelazku naraz.',
          },
        ],
      },
    ],
  },
  'two-way-switch-diagram': {
    lead: 'Dwa włączniki schodowe i dwie żyły między nimi pozwalają zapalić światło na dole, a zgasić na górze. Poniżej schemat, działająca plansza i trzy najczęstsze pomyłki.',
    blocks: [
      {
        views: 'twoWay',
        caption: 'Układ schodowy: faza na P jednego łącznika, lampa na P drugiego.',
      },
      { open: 'twoWay' },
      { h: 'Jak podłączyć włącznik schodowy', id: 'steps' },
      {
        steps: [
          'Fazę z wyłącznika B10 podaj na zacisk P pierwszego łącznika.',
          'Zaciski 1 i 2 obu łączników połącz dwiema żyłami: 1 z 1 i 2 z 2. Zamiana miejscami nic nie psuje.',
          'Z zacisku P drugiego łącznika poprowadź żyłę do L lampy.',
          'N i PE idą do lampy wprost, z pominięciem łączników.',
        ],
      },
      { h: 'Dlaczego to działa', id: 'why' },
      {
        table: {
          caption: 'Lampa świeci, gdy oba łączniki wskazują tę samą żyłę',
          head: ['Dolny łącznik', 'Górny łącznik', 'Lampa'],
          rows: [
            ['styk 1', 'styk 1', 'świeci'],
            ['styk 2', 'styk 1', 'zgaszona'],
            ['styk 2', 'styk 2', 'świeci'],
            ['styk 1', 'styk 2', 'zgaszona'],
          ],
        },
      },
      {
        p: 'Z każdego położenia jedno kliknięcie dowolnego łącznika prowadzi do przeciwnego wiersza tabeli. Dlatego położenie klawisza nic nie mówi o tym, czy światło się świeci.',
      },
      { h: 'Typowe pomyłki', id: 'mistakes' },
      {
        list: [
          '**Faza na zacisku 1 zamiast P.** Lampa działa tylko w jednym położeniu drugiego łącznika. Przećwicz [naprawę takiego światła](lesson:twoWayFault).',
          '**N przez łącznik.** Światło gaśnie, ale faza zostaje w oprawce.',
          '**Zwykły łącznik zamiast schodowego.** Ma dwa zaciski, a potrzebne są trzy.',
        ],
      },
      { h: 'Trzy miejsca i więcej', id: 'more' },
      {
        p: 'Między dwa łączniki schodowe wstawia się krzyżowy, po jednym na każde dodatkowe miejsce. Od trzech miejsc w górę często prostszy jest przekaźnik bistabilny z przyciskami: do każdego przycisku wystarczą dwie żyły.',
      },
      { views: 'impulse', caption: 'Światło z trzech miejsc na przekaźniku bistabilnym.' },
      { lesson: 'impulse' },
      { lesson: 'intermediate' },
      {
        note: 'safety',
        text: 'Przed odkręceniem łącznika obwód ma być wyłączony i sprawdzony. W starej puszce niebieska żyła bywa fazą.',
      },
      {
        faq: [
          {
            q: 'Ile żył potrzeba między włącznikami schodowymi?',
            a: 'Dwie sterujące. Do tego dochodzą żyły, które i tak przechodzą tą trasą: faza albo powrót do lampy, N i PE. Zależy to od tego, gdzie jest zasilanie.',
          },
          {
            q: 'Jakim przewodem zrobić układ schodowy?',
            a: 'Obwód oświetlenia ma zwykle 1,5 mm² i wyłącznik B10. Kolory żył sterujących mogą być czarne i szare, bo obie bywają pod napięciem.',
          },
          {
            q: 'Czy włącznik schodowy zadziała jako zwykły?',
            a: 'Tak. Użyj zacisku P i jednego z dwóch pozostałych, drugi zostaw wolny.',
          },
        ],
      },
    ],
  },
  'rcd-wiring': {
    lead: 'Przez wyłącznik różnicowoprądowy muszą przejść i L, i N tego samego obwodu, a za nim N nie może już spotkać innego N ani PE. Reszta to kolejność aparatów.',
    blocks: [
      {
        views: 'residual',
        caption: 'Różnicówka przed wyłącznikiem B16: L i N wchodzą na nią razem.',
      },
      { open: 'residual' },
      { h: 'Podłączenie krok po kroku', id: 'steps' },
      {
        steps: [
          'Z rozłącznika głównego doprowadź L i N na zaciski zasilania aparatu.',
          'L z wyjścia poprowadź na wyłączniki nadprądowe tej grupy obwodów.',
          'N z wyjścia poprowadź na osobną szynę N, tylko dla tej grupy.',
          'PE omija aparat i idzie wprost z szyny PE.',
          'Naciśnij TEST, a potem zmierz czas i prąd zadziałania.',
        ],
      },
      { h: 'Dlaczego wyłącza od razu', id: 'trips' },
      {
        table: {
          caption: 'Objaw, przyczyna i co zmierzyć',
          head: ['Kiedy wyłącza', 'Najczęstsza przyczyna', 'Jak to znaleźć'],
          rows: [
            [
              'Po włączeniu dowolnego odbiornika',
              'N obwodu wzięty sprzed aparatu',
              'ciągłość między N obwodu a szyną N przed aparatem',
            ],
            [
              'Gdy działa inna grupa obwodów',
              'N trafił na szynę N innej grupy',
              'odłącz N obwodu od szyny i zmierz ciągłość do sąsiedniej',
            ],
            [
              'Z jednym urządzeniem',
              'uszkodzona izolacja w urządzeniu',
              'izolacja L-PE i N-PE, ma być co najmniej 1 MΩ [^measuring]',
            ],
            [
              'Bez żadnego odbiornika',
              'połączenie N z PE za aparatem albo zawilgocona puszka',
              'izolacja N-PE przy odłączonych odbiornikach',
            ],
          ],
        },
      },
      { lesson: 'strayNeutral' },
      { h: 'Gdzie jest wymagana', id: 'where' },
      {
        list: [
          'Gniazda ogólnego użytku do 20 A: 30 mA. [^rcdUse]',
          'Wszystkie obwody łazienki, także oświetlenie. [^rcdUse]',
          'W układzie TN-C jej się nie stosuje, bo PEN jest zarazem N i PE. [^measuring]',
        ],
      },
      { h: 'Jaki typ i jaki prąd', id: 'type' },
      {
        p: 'Do ochrony ludzi służy 30 mA. [^zpe] Typ A widzi też prąd pulsujący z urządzeń z elektroniką i dlatego producenci zalecają go w domach. [^hager] Prąd znamionowy, na przykład 25 albo 40 A, mówi, ile aparat przewodzi, a nie kiedy wyłącza: przed przeciążeniem chronią go wyłączniki nadprądowe.',
      },
      { h: 'Jak ją sprawdzić', id: 'test' },
      {
        list: [
          'Przycisk TEST co pół roku, jeśli przepisy nie mówią inaczej. [^abb] Sprawdza mechanizm, a nie czas.',
          'Miernik: prąd zadziałania od 0,5 do 1 IΔn, czyli od 15 do 30 mA, i czas do 300 ms. Przy pięciokrotnym prądzie do 40 ms. [^rcdTimes]',
          'Oba pomiary wykonasz na sucho [miernikiem na tej stronie](meter), także na aparacie, który działa za wolno.',
        ],
      },
      {
        note: 'safety',
        text: 'Praca w rozdzielnicy wymaga kwalifikacji. Przed rozłącznikiem głównym napięcie jest zawsze.',
      },
      {
        faq: [
          {
            q: 'Czy różnicówka zastępuje wyłącznik nadprądowy?',
            a: 'Nie. Nie reaguje na przeciążenie ani na zwarcie L z N. Dlatego za nią stoją wyłączniki nadprądowe, po jednym na obwód. Aparat z członem nadprądowym łączy obie funkcje.',
          },
          {
            q: 'Czy różnicówka działa bez uziemienia?',
            a: 'Zadziała, gdy prąd popłynie do ziemi przez człowieka. Z przewodem PE wyłączy wcześniej, w chwili uszkodzenia, zanim ktoś dotknie obudowy.',
          },
          {
            q: 'Ile obwodów podłączyć pod jedną różnicówkę?',
            a: 'Tyle, żeby jedna usterka nie zgasiła całego domu. Dziel gniazda i światło na co najmniej dwie grupy i sprawdź, czy suma prądów mieści się w prądzie aparatu.',
          },
        ],
      },
    ],
  },
  'consumer-unit-diagram': {
    lead: 'Od zasilania: rozłącznik, ogranicznik przepięć, wyłączniki różnicowoprądowe, wyłączniki nadprądowe i szyny N oraz PE. Każdy z tych schematów da się tu otworzyć i przerobić.',
    blocks: [
      { views: 'smallBoard', caption: 'Rozdzielnica jednofazowa z obwodem światła i gniazda.' },
      { open: 'smallBoard' },
      { h: 'Kolejność aparatów', id: 'order' },
      {
        steps: [
          '**Rozłącznik główny** odcina L i N.',
          '**Ogranicznik przepięć** tuż za nim, przed wyłącznikami różnicowoprądowymi. [^rst]',
          '**Wyłączniki różnicowoprądowe**, po jednym na grupę obwodów, każdy z własną szyną N.',
          '**Wyłączniki nadprądowe**, po jednym na obwód.',
          '**Szyny N i PE** na dole albo z boku, z opisem obwodów.',
        ],
      },
      { views: 'spdBoard', caption: 'Ogranicznik przepięć za rozłącznikiem, PE przewodem 6 mm².' },
      { h: 'Przykład: mieszkanie dwupokojowe', id: 'example' },
      {
        table: {
          caption: 'Podział na obwody, który narzędzie projektu proponuje dla takiego mieszkania',
          head: ['Obwód', 'Wyłącznik', 'Przewód'],
          rows: [
            ['Oświetlenie', 'B10', '3x1,5'],
            ['Gniazda w pokojach', 'B16', '3x2,5'],
            ['Gniazda w kuchni', 'B16', '3x2,5'],
            ['Gniazda w łazience', 'B16', '3x2,5'],
            ['Pralka, piekarnik, zmywarka', 'B16, każde osobno', '3x2,5'],
            ['Płyta trójfazowa', 'B16, trzy fazy', '5x2,5'],
          ],
        },
      },
      {
        p: 'Osobnych obwodów dla oświetlenia, gniazd, łazienki, kuchni i urządzeń z własnym zabezpieczeniem wymagają przepisy. [^building] Swój plan narysujesz w [projekcie mieszkania](project): narzędzie policzy obwody, doda wyłączniki różnicowoprądowe 30 mA, pokaże rozdzielnicę w 3D i wydrukuje opis na drzwiczki.',
      },
      { h: 'Ile modułów kupić', id: 'modules' },
      {
        p: 'Jeden moduł ma 18 mm. [^eti] Rozłącznik, ogranicznik i wyłącznik różnicowoprądowy zajmują po 2, wyłącznik nadprądowy 1. Dla dwóch wyłączników różnicowoprądowych i sześciu obwodów to 2 + 2 + 4 + 6 = 14 modułów. Z zapasem na kolejne obwody potrzebna jest obudowa na 24.',
      },
      { h: 'Rozdzielnica trójfazowa', id: 'three' },
      {
        views: 'threePhases',
        caption: 'Trzy gniazda, każde na innej fazie, za jednym wyłącznikiem 4P.',
      },
      {
        p: 'Obwody rozdziela się na L1, L2 i L3 tak, żeby fazy były obciążone podobnie. Wspólny N przenosi wtedy tylko różnicę prądów. Gdy się przerwie, napięcia na fazach się rozjeżdżają i psują urządzenia, więc jego zacisk dokręca się szczególnie starannie.',
      },
      { lesson: 'threePhases' },
      {
        note: 'safety',
        text: 'Osłon rozdzielnicy nie zdejmuje się bez uprawnień. Zaciski zasilania rozłącznika mają napięcie także wtedy, gdy w domu jest ciemno.',
      },
      {
        faq: [
          {
            q: 'Czy różnicówka stoi przed czy za wyłącznikami nadprądowymi?',
            a: 'Jeden aparat dla grupy stoi przed nimi. Za wyłącznikiem stoi tylko aparat, który chroni pojedynczy obwód.',
          },
          {
            q: 'Dlaczego potrzebne są osobne szyny N?',
            a: 'Aparat porównuje prąd wypływający i wracający. Gdy N wróci przez szynę innej grupy, różnica pojawi się w obu i oba wyłączą, choć izolacja jest dobra.',
          },
          {
            q: 'Co powinno być opisane w rozdzielnicy?',
            a: 'Każdy wyłącznik: numer obwodu, miejsce i przeznaczenie. Opis wydrukujesz z projektu mieszkania.',
          },
        ],
      },
    ],
  },
  'sockets-per-circuit': {
    lead: 'Do dziesięciu gniazd ogólnego użytku na jeden obwód, tak podaje norma SEP. O tym, czy wyłącznik wytrzyma, decyduje jednak moc urządzeń, a nie liczba gniazd.',
    blocks: [
      { h: 'Ile dokładnie', id: 'number' },
      {
        table: {
          caption: 'Zalecenia N SEP-E-002 [^boardGuide]',
          head: ['Obwód', 'Najwięcej punktów', 'Zwykłe zabezpieczenie'],
          rows: [
            ['Gniazda ogólnego użytku', '10 gniazd', 'B16, przewód 2,5 mm²'],
            ['Oświetlenie', '20 punktów', 'B10, przewód 1,5 mm²'],
          ],
        },
      },
      {
        p: 'Przepisy nie podają liczby gniazd. Mówią, które obwody mają być osobne: oświetlenie, gniazda ogólne, gniazda w łazience, gniazda kuchenne i urządzenia z własnym zabezpieczeniem. [^building]',
      },
      { h: 'Policz moc, a nie gniazda', id: 'power' },
      {
        formula: '16 A · 230 V = 3680 W',
        where: 'Tyle można pobierać z całego obwodu B16 naraz, bez względu na to, ile ma gniazd.',
      },
      {
        table: {
          caption: 'Prąd kilku urządzeń przy 230 V, moc przykładowa z tabliczki',
          head: ['Urządzenie', 'Moc', 'Prąd'],
          rows: [
            ['Telewizor', '120 W', '0,5 A'],
            ['Laptop', '65 W', '0,3 A'],
            ['Odkurzacz', '800 W', '3,5 A'],
            ['Pralka', '2000 W', '8,7 A'],
            ['Czajnik', '2200 W', '9,6 A'],
            ['Piekarnik', '3000 W', '13 A'],
          ],
        },
      },
      {
        p: 'Czajnik i pralka razem to już 18,3 A. B16 tego od razu nie wyłączy, bo 1,13 In może znosić godzinę i dłużej. [^eti] Przewód w tym czasie się grzeje. Na stole zobaczysz, jak wygląda [obwód z dwoma czajnikami](lesson:overload).',
      },
      { views: 'socketRow', caption: 'Trzy gniazda w szeregu na jednym obwodzie B16.' },
      { open: 'socketRow' },
      { h: 'Gdzie dać osobny obwód', id: 'own' },
      {
        list: [
          'Płyta: zawsze własny.',
          'Pralka, zmywarka i piekarnik: najlepiej po jednym, bo każde bierze kilka amperów przez godzinę.',
          'Łazienka i kuchnia: osobno od pokoi. [^building]',
          'Lodówka: osobno, żeby usterka w innym gnieździe nie rozmroziła jedzenia.',
        ],
      },
      {
        p: 'Podział dla własnego mieszkania zrobi [narzędzie projektu](project). Ostrzeże też, gdy na obwodzie jest więcej niż 10 gniazd albo suma mocy przekracza wyłącznik.',
      },
      {
        note: 'limit',
        text: 'Podajemy zalecenie normy i rachunek mocy. Ostateczny podział określa projektant dla konkretnego budynku.',
      },
      {
        faq: [
          {
            q: 'Czy gniazdo podwójne zmienia rachunek?',
            a: 'Liczbę wtyczek tak, granicę mocy nie. Cały obwód B16 nadal ma do dyspozycji 3680 W, bez względu na to, z ilu gniazd ta moc płynie.',
          },
          {
            q: 'Czy można dać 20 gniazd na jeden obwód?',
            a: 'Prąd ograniczy wyłącznik, ale jedna usterka odłączy wtedy pół mieszkania i trudniej ją znaleźć. Norma SEP zaleca najwyżej 10.',
          },
          {
            q: 'Czy zamiast B16 można założyć B20?',
            a: 'Nie na przewodzie 2,5 mm² w ścianie z izolacją: jego obciążalność to 18,5 A, czyli mniej niż 20 A.',
          },
        ],
      },
    ],
  },
  'cable-size-calculator': {
    lead: 'Światło 1,5 mm², gniazda 2,5 mm², większe odbiorniki z rachunku. Podaj moc, długość i sposób ułożenia, a kalkulator dobierze przekrój i wyłącznik.',
    blocks: [
      { calc: 'section' },
      { h: 'Tabela obciążalności', id: 'table' },
      {
        table: {
          caption: 'Ile amperów wytrzyma miedź w PVC przy 30 °C, dwie obciążone żyły [^elpar]',
          head: ['Przekrój', 'W ścianie z izolacją', 'W rurce na ścianie', 'Kabel na ścianie'],
          rows: [
            ['1,5 mm²', '14 A', '16,5 A', '19,5 A'],
            ['2,5 mm²', '18,5 A', '23 A', '27 A'],
            ['4 mm²', '25 A', '30 A', '36 A'],
            ['6 mm²', '32 A', '38 A', '46 A'],
            ['10 mm²', '43 A', '52 A', '63 A'],
          ],
        },
      },
      { h: 'Trzy warunki', id: 'rules' },
      {
        formula: 'IB ≤ In ≤ Iz',
        where:
          'Prąd urządzeń IB nie większy od prądu wyłącznika In, a ten nie większy od obciążalności przewodu Iz. [^elpar]',
      },
      {
        list: [
          'Spadek napięcia do 3 % od licznika do odbiornika. [^elpar]',
          'Pętla zwarcia na tyle mała, żeby wyłącznik zadziałał od razu: dla B16 do 1,9 Ω. [^measuring]',
          'Najmniejszy przekrój w instalacji na stałe to 1,5 mm² miedzi. [^elpar]',
        ],
      },
      { h: 'Przykład: piekarnik 3 kW, 18 m od rozdzielnicy', id: 'example' },
      {
        steps: [
          'Prąd: 3000 / 230 = 13 A.',
          'Wyłącznik: najbliższy większy to 13 A albo 16 A, bierzemy B16.',
          'Obciążalność: 2,5 mm² w ścianie z izolacją ma 18,5 A, czyli więcej niż 16 A.',
          'Spadek: 200 · 3000 · 18 / (56 · 2,5 · 230²) = 1,5 %, mniej niż 3 %.',
          'Wynik: YDYżo 3x2,5 i B16.',
        ],
      },
      { lesson: 'overload' },
      {
        p: 'Dla całego mieszkania liczy to [projekt](project): długości bierze z planu, a przekrój sprawdza dla każdego obwodu osobno. Kolory i oznaczenia żył są w rozdziale [Przewody](conductors).',
      },
      {
        note: 'limit',
        text: 'Kalkulator pomija ułożenie w wiązce i grunt. Przy kilku kablach obok siebie obciążalność jest mniejsza.',
      },
      {
        faq: [
          {
            q: 'Jaki przewód do gniazdek, a jaki do światła?',
            a: 'Do gniazd 3x2,5 mm² z wyłącznikiem B16, do oświetlenia 3x1,5 mm² z B10. Dłuższe trasy sprawdza się jeszcze na spadek napięcia.',
          },
          {
            q: 'Jaki przewód do płyty indukcyjnej?',
            a: 'Zależy od mocy i podłączenia. Płyta 7,2 kW na dwóch fazach bierze około 16 A z każdej, na jednej fazie ponad 31 A. Dane są na tabliczce i w instrukcji płyty.',
          },
          {
            q: 'Czy grubszy przewód może zaszkodzić?',
            a: 'Elektrycznie nie. Trudniej go ułożyć w puszce, a zacisk gniazda musi go przyjąć: największy przekrój jest wybity na mechanizmie.',
          },
        ],
      },
    ],
  },
  meter: {
    lead: 'Pięć pomiarów, które robi się przed oddaniem instalacji, na obwodzie z ukrytą usterką albo bez niej. Mierzysz, wpisujesz do protokołu, oceniasz.',
    blocks: [
      { h: 'Co znaczy dobry wynik', id: 'limits' },
      {
        table: {
          caption: 'Wymagania użyte w protokole na tej stronie',
          head: ['Pomiar', 'Dobry wynik', 'Skąd ta liczba'],
          rows: [
            ['Napięcie L-N', '207 do 253 V', '230 V z odchyleniem ±10 % [^grid]'],
            [
              'Ciągłość PE',
              'do 1 Ω',
              'próg przyjęty na tej stronie, bo kilka metrów miedzi ma setne części oma',
            ],
            ['Izolacja', 'co najmniej 1 MΩ', 'przy napięciu próby 500 V [^measuring]'],
            [
              'Pętla zwarcia',
              'do 1,9 Ω dla B16, do 3,06 Ω dla B10',
              '2/3 · 230 V podzielone przez pięć prądów wyłącznika [^measuring]',
            ],
            [
              'Wyłącznik różnicowoprądowy',
              '15 do 30 mA i do 300 ms',
              'od 0,5 do 1 IΔn przy aparacie 30 mA [^rcdTimes]',
            ],
          ],
        },
      },
      { h: 'Kolejność pomiarów', id: 'order' },
      {
        steps: [
          'Oględziny: kolory żył, dokręcone zaciski, całe osłony.',
          'Ciągłość przewodów ochronnych, bez napięcia.',
          'Rezystancja izolacji, bez napięcia i z odłączonymi odbiornikami.',
          'Pętla zwarcia, pod napięciem.',
          'Wyłącznik różnicowoprądowy: prąd i czas.',
          'Sprawdzenie działania i napięć w gniazdach.',
        ],
      },
      {
        p: 'Najpierw to, co bez napięcia. Pomiar pętli przy przerwanym PE podaje napięcie na obudowy, więc ciągłość sprawdza się wcześniej.',
      },
      { h: 'Czego symulacja nie pokaże', id: 'not' },
      {
        list: [
          'Rezystancji samych przewodów miernika i jej zerowania.',
          'Pojemności długich kabli, przez którą wynik izolacji ustala się po chwili.',
          'Wpływu temperatury i wilgoci na wynik.',
        ],
      },
      {
        note: 'safety',
        text: 'Prawdziwe pomiary robi osoba ze świadectwem kwalifikacyjnym i podpisuje protokół. Dobry wynik na tej stronie nie mówi nic o Twojej instalacji.',
      },
      {
        faq: [
          {
            q: 'Czy zwykły multimetr wystarczy do pomiarów odbiorczych?',
            a: 'Nie. Izolację mierzy się napięciem 500 V, pętlę i wyłącznik różnicowoprądowy osobnymi próbami. Robi to miernik instalacji.',
          },
          {
            q: 'Dlaczego lampa świeci, choć PE jest przerwany?',
            a: 'Lampa potrzebuje tylko L i N. Brak PE widać dopiero w pomiarze ciągłości albo wtedy, gdy obudowa znajdzie się pod napięciem.',
          },
          {
            q: 'Co wpisać, gdy wynik jest zły?',
            a: 'Zmierzoną wartość, wymaganie i ocenę negatywną. Instalacji nie oddaje się do użytku, dopóki usterka nie zostanie usunięta i zmierzona ponownie.',
          },
        ],
      },
    ],
  },
  exam: {
    lead: 'Trzy arkusze w układzie części praktycznej: dokumentacja, montaż na planszy, karta oceny instalacji i punkty za każde kryterium. Zadania są własne, nie z oficjalnych arkuszy.',
    blocks: [
      { h: 'Jak wygląda część praktyczna', id: 'shape' },
      {
        list: [
          'Na zadanie jest 180 minut, a przed startem 10 minut na przeczytanie arkusza. [^examSheet]',
          'Oceniane są cztery rezultaty: zamontowane elementy, połączenia elektryczne, działanie instalacji i karta oceny, a do tego przebieg pracy. [^examSheet]',
          'Karta ma pytania tak lub nie, między innymi o działanie przycisku TEST i brak zwarć, oraz miejsce na wyniki ciągłości PE z wnioskiem. [^examSheet]',
          'Dokładny opis egzaminu i przykładowe zadanie są w informatorze CKE. [^examGuide]',
        ],
      },
      { h: 'Jak liczymy punkty tutaj', id: 'points' },
      {
        table: {
          caption: 'Kryteria tej strony, razem 100 punktów',
          head: ['Rezultat', 'Punkty', 'Co się liczy'],
          rows: [
            ['Połączenia elektryczne', '40', 'każde sprawdzenie obwodu z arkusza po równo'],
            ['Bezpieczeństwo', '20', 'PE na obudowach i brak zagrożeń na planszy'],
            ['Karta oceny', '30', 'odpowiedzi zgodne z tym, co naprawdę połączyłeś'],
            ['Przebieg pracy', '10', 'układ gotowy w czasie, bez zwarcia po drodze'],
          ],
        },
      },
      {
        p: 'To nasz podział, a nie zasady oceniania komisji. Ma pokazać, czego brakuje, i nie przewiduje wyniku egzaminu.',
      },
      { h: 'Plan na 180 minut', id: 'plan' },
      {
        steps: [
          'Przeczytaj arkusz dwa razy i zaznacz przekroje oraz oznaczenia zabezpieczeń.',
          'Rozplanuj aparaty na płycie i dopiero wtedy przykręcaj.',
          'Połącz tory siłowe, potem sterowanie. Sprawdzaj po każdym obwodzie.',
          'Zmierz ciągłość PE i brak zwarć, zanim zgłosisz gotowość.',
          'Po załączeniu sprawdź działanie i wypełnij kartę. Zostaw na nią co najmniej 20 minut.',
        ],
      },
      { h: 'Co ćwiczyć wcześniej', id: 'practice' },
      {
        list: [
          'Układ schodowy i świecznikowy na [ścieżce oświetlenia](lessons#light).',
          'Stycznik z podtrzymaniem: [start i stop](lesson:selfHold), potem [praca lewo-prawo](lesson:reverse).',
          'Rozdzielnicę z wyłącznikiem różnicowoprądowym: [mała rozdzielnica](lesson:smallBoard).',
          'Pomiary i ich ocenę: [miernik](meter).',
        ],
      },
      {
        note: 'limit',
        text: 'Montaż na płycie, cięcie i zarabianie przewodów ćwiczy się tylko w warsztacie. Tu sprawdzisz schemat, kolejność i ocenę.',
      },
      {
        faq: [
          {
            q: 'Czy to są oficjalne zadania z egzaminu ELE.02?',
            a: 'Nie. Arkusze ułożyliśmy sami na wzór części praktycznej. Oficjalne arkusze publikują komisje egzaminacyjne, link jest w źródłach.',
          },
          {
            q: 'Czym różni się arkusz tutaj od zwykłego zadania?',
            a: 'Nie ma wskazówek ani listy sprawdzeń na bieżąco. Wynik i omówienie błędów dostajesz dopiero po oddaniu pracy.',
          },
          {
            q: 'Czy czas jest taki jak na egzaminie?',
            a: 'Krótszy: od 40 do 60 minut, bo odpada montaż mechaniczny. Zegar możesz wyłączyć.',
          },
        ],
      },
    ],
  },
};
