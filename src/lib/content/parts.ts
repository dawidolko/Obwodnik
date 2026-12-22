/*
 * A longer description of every part on the bench: where it is met at home,
 * how it is wired, the usual mistake and how to recognise the real device.
 * Terminal marks are those of the catalogue. A mistake is either what the
 * simulation shows or what a source says; `source` is a key of SOURCES.
 */
import type { PartType } from '../sim/index.ts';
import type { Lang } from '../site.ts';
import type { SourceId } from './sources.ts';

export interface PartGuide {
  uses: string;
  wiring: string;
  mistake: string;
  look: string;
  source?: SourceId;
}

const PL: Record<PartType, PartGuide> = {
  supply1: {
    uses: 'W mieszkaniu to przewody, które przychodzą od licznika do rozdzielnicy. Od nich zaczyna się każdy obwód.',
    wiring:
      'L idzie na zacisk 1 rozłącznika, N na zacisk 3, a PE prosto na szynę PE, bez żadnego łącznika po drodze.',
    mistake:
      'Poprowadzenie L prosto do lampy lub gniazda. Przy zwarciu nie ma wtedy wyłącznika, który odetnie obwód, i działa dopiero bezpiecznik zasilania.',
    look: 'Trzy żyły: fazowa brązowa, czarna lub szara, neutralna niebieska i ochronna żółto-zielona.',
    source: 'zpe',
  },
  supply3: {
    uses: 'Zasila domy i mieszkania, w których pracuje silnik, mocna płyta albo dużo urządzeń naraz. Pozwala rozłożyć je na trzy fazy.',
    wiring:
      'L1, L2 i L3 idą osobno na zaciski 1, 3 i 5 aparatów trójbiegunowych, N na zacisk N, a PE na szynę PE. Obwód jednofazowy bierze jedną fazę i N.',
    mistake:
      'Podłączenie odbiornika na 230 V między dwie fazy zamiast między fazę i N. Dostaje wtedy 400 V i się psuje.',
    look: 'Pięć żył zamiast trzech, a w rozdzielnicy aparaty z trzema lub czterema torami obok siebie.',
    source: 'grid',
  },
  isolator: {
    uses: 'Stoi na początku rozdzielnicy jako wyłącznik główny. Jednym ruchem odcina całe mieszkanie, na przykład przed dłuższym wyjazdem.',
    wiring:
      'L z zasilania wchodzi na 1 i wychodzi z 2, N wchodzi na 3 i wychodzi z 4. PE go omija i idzie prosto na szynę.',
    mistake:
      'Traktowanie go jak zabezpieczenia. Rozłącznik nie reaguje na zwarcie ani przeciążenie, więc bez wyłącznika nadprądowego nic nie odetnie obwodu.',
    look: 'Szeroka dźwignia z pozycjami I oraz 0 i symbol rozłącznika na obudowie, a przed liczbą amperów nie ma litery B ani C.',
  },
  mcb: {
    uses: 'W rozdzielnicy jest po jednym na każdy obwód: osobny dla światła, osobny dla gniazd. Chroni przewód przed zwarciem i przeciążeniem.',
    wiring: 'Faza wchodzi na 1 i wychodzi z 2 do obwodu. N i PE go omijają i idą na swoje szyny.',
    mistake:
      'Wymiana na większy, bo stary opada. Przewód się nie zmienił, więc grzeje się, zanim wyłącznik cokolwiek zauważy.',
    look: 'Wąski aparat z jedną dźwignią, szeroki na 18 mm, z literą i liczbą na przodzie, na przykład B16.',
    source: 'eti',
  },
  mcb3: {
    uses: 'Zabezpiecza obwód trójfazowy: silnik w warsztacie, gniazdo siłowe albo mocną płytę kuchenną.',
    wiring:
      'L1, L2 i L3 wchodzą na 1, 3 i 5, a wychodzą z 2, 4 i 6. Kolejność faz trzeba zachować na całej trasie.',
    mistake:
      'Trzy osobne wyłączniki zamiast jednego trójbiegunowego. Gdy opadnie tylko jeden, silnik zostaje na dwóch fazach, buczy, nie rusza i się grzeje.',
    look: 'Trzy jednakowe aparaty w jednej obudowie, ze wspólną dźwignią i jednym oznaczeniem.',
  },
  fuse: {
    uses: 'Spotkasz go w starszych rozdzielnicach i przy złączu budynku. Chroni przewód przed zwarciem i przeciążeniem.',
    wiring: 'Faza wchodzi na 1 i wychodzi z 2, tak jak w wyłączniku. N przez niego nie przechodzi.',
    mistake:
      'Naprawienie spalonej wkładki drutem. Drut nie stopi się wtedy, kiedy trzeba, i obwód traci jedyne zabezpieczenie.',
    look: 'Porcelanowa wkładka z metalowymi końcami i kolorowym wskaźnikiem pod okienkiem gwintowanej główki, z napisem gG albo gL.',
  },
  rcd2: {
    uses: 'Chroni ludzi w obwodach jednofazowych, przede wszystkim w łazience i przy gniazdach. Wyłącza, gdy część prądu ucieka do ziemi.',
    wiring:
      'L wchodzi na 1 i wychodzi z 2, a N wchodzi na górny zacisk N i wychodzi z dolnego. Przewody L i N odbiorników muszą wychodzić zza aparatu.',
    mistake:
      'Użycie go zamiast wyłącznika nadprądowego. Przy zwarciu L z N i przy przeciążeniu prąd wraca w całości, różnicy nie ma i aparat stoi załączony.',
    look: 'Szerszy od zwykłego wyłącznika, z przyciskiem T lub TEST i napisem 30 mA albo 0,03 A.',
    source: 'zpe',
  },
  rcd4: {
    uses: 'To samo zadanie w instalacji trójfazowej: jeden aparat pilnuje trzech faz i N. Zwykle stoi przed grupą wyłączników nadprądowych.',
    wiring:
      'Fazy wchodzą na 1, 3 i 5, a wychodzą z 2, 4 i 6. N przechodzi przez własną parę zacisków N i dalej idzie na osobną szynę.',
    mistake:
      'Podłączenie N odbiornika do szyny sprzed aparatu albo z innej grupy. Prąd wraca wtedy bokiem i aparat wyłącza, choć nic nie jest uszkodzone.',
    look: 'Najszerszy aparat w małej rozdzielnicy: cztery zaciski na górze, cztery na dole, jedna dźwignia i przycisk TEST.',
  },
  busN: {
    uses: 'Leży w rozdzielnicy i zbiera przewody neutralne wszystkich obwodów. Każda grupa za własnym wyłącznikiem różnicowoprądowym ma osobną szynę N.',
    wiring:
      'Jeden zacisk łączysz z N wychodzącym z wyłącznika różnicowoprądowego, a pozostałe z przewodami N obwodów. Kolejność zacisków nie ma znaczenia.',
    mistake:
      'Połączenie szyny za wyłącznikiem różnicowoprądowym z N sprzed niego. Część prądu omija aparat i ten wyłącza bez widocznego powodu.',
    look: 'Mosiężna listwa z rzędem śrub, zwykle w niebieskiej osłonie albo na niebieskich wspornikach.',
  },
  busPE: {
    uses: 'Leży w rozdzielnicy i łączy przewody ochronne wszystkich obwodów z uziemieniem budynku.',
    wiring:
      'Jeden zacisk łączysz z PE zasilania, a pozostałe z PE gniazd, lamp i grzejników. Między szyną i odbiornikiem nie ma żadnego łącznika.',
    mistake:
      'Połączenie jej z szyną N. Za miejscem rozdziału PEN te przewody nie mogą się już spotkać, bo prąd roboczy popłynąłby przewodem ochronnym.',
    look: 'Taka sama listwa ze śrubami jak N, ale z żółto-zielonymi przewodami i osłoną w tych kolorach albo znakiem uziemienia.',
    source: 'networks',
  },
  rail: {
    uses: 'Jest w każdej rozdzielnicy. Trzyma wyłączniki, przekaźniki i inne aparaty w równym rzędzie i pozwala wymienić jeden bez ruszania reszty.',
    wiring:
      'Nie ma zacisków i niczego nie łączy. Aparaty tylko się na niej zatrzaskują, a przewody prowadzi się osobno.',
    mistake:
      'Założenie, że aparaty na jednej szynie są już połączone. W symulacji i w rzeczywistości prąd płynie dopiero przez przewody w ich zaciskach.',
    look: 'Metalowa listwa z odgiętymi brzegami i podłużnymi otworami, opisana jako TH 35.',
    source: 'eti',
  },
  joint3: {
    uses: 'Siedzi w puszce i rozgałęzia przewód: jeden przychodzi, dwa idą dalej, na przykład N do dwóch lamp.',
    wiring:
      'Zaciski 1, 2 i 3 są połączone w środku, więc kolejność jest dowolna. Do jednej złączki trafiają tylko przewody o tej samej roli.',
    mistake:
      'Włożenie L i N do jednej złączki. To zwarcie: wyłącznik opada natychmiast po załączeniu.',
    look: 'Mała kostka z trzema otworami, przezroczysta lub szara, często z dźwigienkami i opisem przekroju żyły.',
  },
  joint5: {
    uses: 'Przydaje się w puszce, w której spotyka się kilka kabli, na przykład dla PE kilku gniazd i lamp.',
    wiring:
      'Wszystkie zaciski od 1 do 5 są połączone. Na każdy przewód używasz osobnej złączki: jednej dla N, drugiej dla PE, kolejnej dla stałej fazy.',
    mistake:
      'Włożenie przewodu od łącznika do lampy razem ze stałą fazą. Lampa świeci wtedy cały czas, bo prąd omija łącznik.',
    look: 'Ta sama kostka co na trzy przewody, tylko szersza: pięć otworów w jednym rzędzie, z dźwigienkami albo bez.',
  },
  switch1: {
    uses: 'Zwykły włącznik przy drzwiach pokoju, łazienki lub schowka: jedna lampa, jedno miejsce sterowania.',
    wiring:
      'Stała faza idzie na L, a z zacisku ze strzałką przewód biegnie do lampy. N omija łącznik i idzie prosto do lampy.',
    mistake:
      'Wstawienie łącznika w przewód N zamiast w fazowy. Lampa gaśnie, ale jej oprawka dalej jest pod napięciem.',
    look: 'Jeden klawisz, a pod nim mechanizm z zaciskiem L i drugim oznaczonym strzałką.',
    source: 'measuring',
  },
  switch2: {
    uses: 'Steruje żyrandolem z dwiema grupami żarówek albo dwiema lampami w jednym pomieszczeniu, na przykład przy lustrze i na suficie.',
    wiring:
      'Stała faza idzie na wspólny zacisk L. Z 1 i 2 wychodzą osobne przewody do dwóch grup żarówek, a N idzie prosto do lampy.',
    mistake:
      'Faza podłączona do 1 zamiast do L. Druga grupa żarówek świeci wtedy tylko przy włączonym pierwszym klawiszu.',
    look: 'Dwa wąskie klawisze w jednej ramce, a z tyłu jeden zacisk L i dwa wyjścia.',
  },
  switchTwoWay: {
    uses: 'Montuje się go parami: na dole i na górze schodów albo na dwóch końcach korytarza. Każdy z dwóch łączników zmienia stan lampy.',
    wiring:
      'P pierwszego łącznika dostaje stałą fazę, a P drugiego idzie do lampy. Zaciski 1 i 2 obu łączników łączą dwa osobne przewody.',
    mistake:
      'Pomylenie P z 1 lub 2. W niektórych położeniach lampa przestaje wtedy reagować na jeden z łączników.',
    look: 'Z przodu jak zwykły łącznik, czasem z symbolem schodów, a z tyłu ma trzy zaciski zamiast dwóch.',
  },
  switchInter: {
    uses: 'Dodaje trzecie i kolejne miejsce sterowania jedną lampą: na półpiętrze albo w środku długiego korytarza.',
    wiring:
      'Stoi między dwoma łącznikami schodowymi. Para przewodów od pierwszego idzie na 1 i 2, a para do drugiego wychodzi z 3 i 4.',
    mistake:
      'Pomieszanie par, na przykład przewody pierwszego łącznika na 1 i 3. W jednym położeniu łącznika krzyżowego lampa nie zapali się wtedy wcale.',
    look: 'Z przodu jeden klawisz jak w zwykłym łączniku, a z tyłu cztery zaciski, często ze strzałkami lub symbolem krzyżowania.',
  },
  push: {
    uses: 'Uruchamia dzwonek przy drzwiach albo automat schodowy na klatce. W budynku wielorodzinnym montuje się go od 0,8 do 1,2 m nad posadzką.',
    wiring:
      'Wstawia się go w przerwę jednego przewodu: między transformator i dzwonek albo między L i zacisk S automatu schodowego. Zaciski 1 i 2 można zamienić.',
    mistake:
      'Zwykły łącznik w miejscu przycisku. Dzwonek dzwoni wtedy bez końca, a automat schodowy nie gasi światła, bo impuls na S wciąż trwa.',
    look: 'Klawisz, który sam wraca, z symbolem dzwonka lub żarówki.',
    source: 'building',
  },
  dimmer: {
    uses: 'Reguluje jasność lampy w salonie albo sypialni. Zastępuje zwykły łącznik w tej samej puszce.',
    wiring:
      'Stała faza idzie na L, a przewód do lampy wychodzi z zacisku ze strzałką. N biegnie prosto do lampy.',
    mistake:
      'Wpięcie go w przewód N. Światło przygasa tak samo, ale po wyłączeniu oprawka lampy dalej jest pod napięciem.',
    look: 'Pokrętło lub przycisk zamiast klawisza, a na mechanizmie zakres mocy w watach i rodzaje lamp, które obsługuje.',
  },
  motion: {
    uses: 'Zapala światło tam, gdzie ręce bywają zajęte: w przedpokoju, garażu, na schodach i przed wejściem.',
    wiring:
      "Stała faza idzie na L, neutralny na N, a z L' wychodzi przewód do lampy. Lampa ma własne połączenie z N i PE.",
    mistake:
      'Pominięcie N, bo zwykły łącznik go nie potrzebuje. Czujnik nie ma wtedy zasilania i nigdy nie zapali światła.',
    look: 'Biała, matowa soczewka w kształcie kopułki lub półwalca, a obok małe pokrętła czasu i progu jasności.',
  },
  socket: {
    uses: 'Zasila wszystko, co ma wtyczkę. Obwody gniazd ogólnego użytku do 20 A chroni wyłącznik różnicowoprądowy 30 mA.',
    wiring:
      'Faza idzie na L, neutralny na N, a żółto-zielony na PE, połączony z bolcem lub blaszkami. Faza przychodzi z wyłącznika bez łącznika po drodze.',
    mistake:
      'Połączenie PE z N w gnieździe, bo brakuje trzeciej żyły. Gdy N się przerwie, na metalowej obudowie urządzenia pojawia się pełne napięcie.',
    look: 'W Polsce zwykle okrągłe zagłębienie z dwoma otworami i bolcem ochronnym, a w wersji Schuko z dwiema blaszkami po bokach.',
    source: 'rcdUse',
  },
  lamp: {
    uses: 'Oprawa na suficie lub ścianie w każdym pomieszczeniu. Lampy w domu są połączone równolegle, więc każda dostaje pełne napięcie.',
    wiring:
      'Na L przychodzi przewód od łącznika, na N przewód neutralny wprost z puszki, a na PE żółto-zielony. Stałej fazy do samej lampy się nie podłącza.',
    mistake:
      'Zostawienie wolnego zacisku PE. Lampa świeci normalnie, ale przy uszkodzonej izolacji metalowa obudowa zostaje pod napięciem.',
    look: 'Pod osłoną przy suficie jest mała kostka z zaciskami L, N i znakiem uziemienia.',
  },
  chandelier: {
    uses: 'Wisi w salonie lub jadalni, gdzie raz wystarczy część światła, a raz potrzebne jest całe.',
    wiring:
      'L1 i L2 dostają osobne przewody z zacisków 1 i 2 łącznika świecznikowego. N jest wspólny dla obu grup, a PE łączy się z metalową konstrukcją.',
    mistake:
      'Połączenie L1 z L2. Obie grupy świecą wtedy razem, niezależnie od tego, który klawisz został włączony.',
    look: 'Kilka opraw na jednej konstrukcji, a przy suficie kostka z dwoma przewodami fazowymi zamiast jednego.',
  },
  heater: {
    uses: 'Dogrzewa łazienkę, garaż albo pokój. Pobiera dużo prądu przez wiele godzin, więc dobrze, gdy ma własny obwód.',
    wiring:
      'Faza idzie na L, neutralny na N, a żółto-zielony na PE połączony z metalową obudową. Przenośny grzejnik łączy się tak samo przez wtyczkę.',
    mistake:
      'Włączenie go razem z czajnikiem lub drugim grzejnikiem na jednym obwodzie. Prądy się dodają i razem przekraczają prąd wyłącznika: przewód się grzeje, a wyłącznik wcześniej czy później opada.',
    look: 'Metalowa obudowa z kratką lub żebrami, a na tabliczce moc w watach i napięcie 230 V.',
  },
  motor: {
    uses: 'Napędza maszyny w warsztacie: piłę, tokarkę, sprężarkę albo pompę. W mieszkaniu spotyka się go rzadko.',
    wiring:
      'Na U, V i W przychodzą trzy różne fazy, zwykle przez wyłącznik trójbiegunowy i stycznik. PE łączy się z obudową, a N nie jest potrzebny.',
    mistake: 'Praca bez jednej fazy. Silnik buczy, nie rusza i się grzeje.',
    look: 'Żebrowany metalowy korpus z puszką zacisków na boku lub na górze i tabliczką z mocą, napięciem i obrotami.',
  },
  relay: {
    uses: 'Pozwala małemu sygnałowi włączyć osobny obwód, na przykład w automatyce bramy, ogrzewania lub oświetlenia.',
    wiring:
      'Na A1 przychodzi sygnał sterujący, a na A2 przewód N. Styk 11 dostaje fazę: 14 oddaje ją, gdy cewka działa, a 12, gdy nie działa.',
    mistake:
      'Pomylenie 12 z 14. Układ działa wtedy na odwrót: lampa świeci, gdy cewka nie ma napięcia, i gaśnie po jej włączeniu.',
    look: 'Wąski moduł na szynę albo mała przezroczysta kostka w podstawce, z narysowanym układem styków i napięciem cewki.',
  },
  stairTimer: {
    uses: 'Gasi światło na klatce schodowej lub w piwnicy po nastawionym czasie. Przycisków może być wiele, po jednym na każdym piętrze.',
    wiring:
      'L i N dostają stałe zasilanie, przyciski łączą L z zaciskiem S, a z zacisku ze strzałką wychodzi faza do lampy.',
    mistake:
      'Podłączenie L przez przycisk zamiast na stałe. Światło gaśnie, gdy tylko ktoś puści przycisk, bo automat traci zasilanie.',
    look: 'Wąski moduł na szynę z pokrętłem czasu i symbolem schodów lub zegara.',
  },
  contactor: {
    uses: 'Włącza duże odbiorniki małym prądem sterującym: silnik, ogrzewanie elektryczne albo bojler.',
    wiring:
      'Fazy wchodzą na 1, 3 i 5, a wychodzą z 2, 4 i 6. Cewkę zasila się na A1 i A2, a styk 13-14 podtrzymuje ją po puszczeniu przycisku.',
    mistake:
      'Traktowanie go jak zabezpieczenia. Stycznik nie reaguje na zwarcie, więc przed nim musi stać wyłącznik nadprądowy.',
    look: 'Masywny blok z trzema dużymi zaciskami na górze i na dole, z opisem A1, A2 i napięciem cewki.',
  },
  bellTransformer: {
    uses: 'Zasila dzwonek przy drzwiach bezpiecznym, małym napięciem. Zwykle stoi w rozdzielnicy obok wyłączników.',
    wiring:
      'Na L i N przychodzi 230 V zza wyłącznika. Z dwóch zacisków 8 V jeden przewód idzie prosto do dzwonka, a drugi przez przycisk.',
    mistake:
      'Zamiana stron, czyli 230 V na zaciskach 8 V. W symulacji płynie wtedy prąd jak przy zwarciu i wyłącznik opada.',
    look: 'Moduł na szynę z opisem 230 V po jednej stronie i 8 V po drugiej oraz symbolem dzwonka lub dwóch uzwojeń.',
  },
  bell: {
    uses: 'Wisi w przedpokoju i dzwoni, gdy ktoś naciśnie przycisk przy drzwiach. Mieszkanie w budynku wielorodzinnym ma mieć dzwonek.',
    wiring:
      'Zacisk 1 łączy się z jednym zaciskiem 8 V transformatora, a 2 z drugim przez przycisk. Przy prądzie przemiennym kolejność jest dowolna.',
    mistake: 'Podłączenie go wprost do L i N. Dzwonek na 8 V dostaje wtedy 230 V i się psuje.',
    look: 'Metalowa czasza albo mała plastikowa obudowa z napisem 8 V, czasem z zakresem napięć i znakiem prądu przemiennego.',
    source: 'building',
  },
  battery: {
    uses: 'Zasila zabawki, piloty i czujniki. Na stole do nauki daje małe napięcie, przy którym błąd kończy się najwyżej spaloną diodą.',
    wiring:
      'Prąd płynie od plusa przez rezystor i odbiornik do minusa. Przycisk wstawia się w dowolnym miejscu tej drogi.',
    mistake: 'Połączenie plusa z minusem bez odbiornika. Bateria się grzeje i szybko wyładowuje.',
    look: 'Bateria 9 V to prostopadłościan z dwoma zatrzaskami obok siebie: mniejszy to plus, większy to minus.',
  },
  resistor: {
    uses: 'Ogranicza prąd diody i jest w prawie każdym urządzeniu elektronicznym. W zestawie do nauki najczęściej stoi przed diodą LED.',
    wiring:
      'Wstawia się go w szereg z diodą, przed nią lub za nią. Zaciski 1 i 2 są równorzędne, więc kierunek nie ma znaczenia.',
    mistake:
      'Za mała wartość, na przykład 100 Ω przy baterii 9 V i jednej diodzie. W symulacji prąd rośnie wtedy za bardzo i dioda się spala.',
    look: 'Mały walec z dwoma drucikami i kolorowymi paskami, z których odczytuje się wartość i tolerancję.',
    source: 'resistors',
  },
  led: {
    uses: 'Świeci jako kontrolka w urządzeniach, a wiele takich diod razem tworzy żarówkę LED. Tu pracuje na małym napięciu z baterii.',
    wiring:
      'Plus diody łączy się przez rezystor z plusem baterii, a minus diody z minusem. Kierunek ma znaczenie.',
    mistake:
      'Podłączenie bez rezystora: prąd rośnie za bardzo i dioda się spala. Odwrócona dioda po prostu nie świeci.',
    look: 'Kolorowa lub przezroczysta kopułka z dwiema nóżkami: dłuższa to plus, a ścięty brzeg obudowy oznacza minus.',
  },
  button: {
    uses: 'Mały przycisk z płytek elektronicznych, pilotów i zestawów do nauki. Działa tylko przy małym napięciu.',
    wiring:
      'Wstawia się go w szereg, na przykład między plus baterii i rezystor. Zaciski 1 i 2 można zamienić.',
    mistake:
      'Wpięcie równolegle do diody zamiast w szereg. Dioda świeci wtedy bez naciskania i gaśnie po wciśnięciu, bo prąd ją omija.',
    look: 'Kwadratowa kostka z okrągłym przyciskiem na środku, zwykle z czterema nóżkami połączonymi w środku parami.',
  },
  buzzer: {
    uses: 'Daje sygnał dźwiękowy w budzikach, czujnikach dymu i sprzęcie AGD. Na stole pokazuje, że obwód się zamknął.',
    wiring:
      'Plus brzęczyka łączy się z plusem baterii, a minus z minusem. Przycisk wstawia się w jeden z tych przewodów.',
    mistake: 'Zamiana plusa z minusem. Brzęczyk milczy, choć obwód wygląda na zamknięty.',
    look: 'Czarny okrągły krążek z otworem na środku i znakiem plus przy jednej z nóżek.',
  },
};

const EN: Record<PartType, PartGuide> = {
  supply1: {
    uses: 'In a flat these are the conductors that come from the meter to the consumer unit. Every circuit starts from them.',
    wiring:
      'L goes to terminal 1 of the switch-disconnector, N to terminal 3, and PE straight to the PE bar with no switch on the way.',
    mistake:
      'Taking L straight to a lamp or a socket. On a short circuit there is no breaker to cut the circuit off, and only the supply fuse reacts.',
    look: 'Three cores: a brown, black or grey line, a blue neutral and a green and yellow protective conductor.',
    source: 'zpe',
  },
  supply3: {
    uses: 'Feeds homes with a motor, a powerful hob or many appliances at once. It lets them be shared between three lines.',
    wiring:
      'L1, L2 and L3 go separately to terminals 1, 3 and 5 of three-pole devices, N to the N terminal and PE to the PE bar. A single-phase circuit takes one line and N.',
    mistake:
      'Connecting a 230 V load between two lines instead of a line and N. It then gets 400 V and fails.',
    look: 'Five cores instead of three, and devices with three or four poles side by side in the consumer unit.',
    source: 'grid',
  },
  isolator: {
    uses: 'Stands at the start of the consumer unit as the main switch. One movement cuts off the whole flat, for example before a long trip.',
    wiring:
      'L from the supply enters at 1 and leaves at 2, N enters at 3 and leaves at 4. PE goes around it, straight to its bar.',
    mistake:
      'Treating it as protection. It does not react to a short circuit or an overload, so without a circuit breaker nothing cuts the circuit off.',
    look: 'A wide lever with positions I and 0 and a disconnector symbol on the case, with no letter B or C in front of the amps.',
  },
  mcb: {
    uses: 'The consumer unit has one for each circuit: one for the lights, another for the sockets. It protects the cable from short circuits and overloads.',
    wiring:
      'The line enters at 1 and leaves at 2 towards the circuit. N and PE go around it to their own bars.',
    mistake:
      'Fitting a bigger one because the old one keeps tripping. The cable is still the same, so it overheats before the breaker notices anything.',
    look: 'A narrow device with one lever, 18 mm wide, with a letter and a number on the front, for example B16.',
    source: 'eti',
  },
  mcb3: {
    uses: 'Protects a three-phase circuit: a workshop motor, a three-phase socket or a powerful hob.',
    wiring:
      'L1, L2 and L3 enter at 1, 3 and 5 and leave at 2, 4 and 6. The order of the lines has to stay the same all the way.',
    mistake:
      'Three separate breakers instead of one three-pole device. When only one trips, the motor is left on two lines: it hums, does not start and heats up.',
    look: 'Three identical units in one case, with a joined lever and a single marking.',
  },
  fuse: {
    uses: 'Found in older consumer units and where the supply enters a building. It protects the cable from short circuits and overloads.',
    wiring: 'The line enters at 1 and leaves at 2, as in a breaker. N does not pass through it.',
    mistake:
      'Repairing a blown fuse link with a piece of wire. The wire will not melt when it should, and the circuit loses its only protection.',
    look: 'A porcelain link with metal ends and a coloured indicator behind the window of a screw cap, marked gG or gL.',
  },
  rcd2: {
    uses: 'Protects people on single-phase circuits, above all in the bathroom and at sockets. It switches off when some current escapes to earth.',
    wiring:
      'L enters at 1 and leaves at 2, N enters at the upper N terminal and leaves at the lower one. Both L and N of the loads have to come from behind the device.',
    mistake:
      'Using it in place of a circuit breaker. On an L to N short or an overload all the current returns, there is no difference and the device stays on.',
    look: 'Wider than an ordinary breaker, with a button marked T or TEST and the text 30 mA or 0.03 A.',
    source: 'zpe',
  },
  rcd4: {
    uses: 'Does the same job in a three-phase installation: one device watches three lines and N. It usually stands before a group of circuit breakers.',
    wiring:
      'The lines enter at 1, 3 and 5 and leave at 2, 4 and 6. N passes through its own pair of N terminals and goes on to a separate bar.',
    mistake:
      'Joining the N of a load to the bar before the device or to the bar of another group. Current then returns another way and the device trips although nothing is broken.',
    look: 'The widest device in a small consumer unit: four terminals at the top, four at the bottom, one lever and a TEST button.',
  },
  busN: {
    uses: 'Sits in the consumer unit and collects the neutral conductors of all circuits. Each group behind its own residual-current device has a separate N bar.',
    wiring:
      'Join one terminal to the N that leaves the residual-current device and the others to the N conductors of the circuits. The order of terminals does not matter.',
    mistake:
      'Joining the bar behind a residual-current device to the N before it. Part of the current goes around the device, which then trips for no visible reason.',
    look: 'A brass strip with a row of screws, usually in a blue cover or on blue supports.',
  },
  busPE: {
    uses: 'Sits in the consumer unit and joins the protective conductors of all circuits to the earthing of the building.',
    wiring:
      'Join one terminal to PE of the supply and the others to PE of the sockets, lamps and heaters. There is never a switch between the bar and a load.',
    mistake:
      'Joining it to the N bar. After the point where PEN is split these conductors must not meet again, because working current would flow in the protective conductor.',
    look: 'The same strip with screws as for N, but with green and yellow wires and a cover in those colours or an earth symbol.',
    source: 'networks',
  },
  rail: {
    uses: 'It is in every consumer unit. It holds breakers, relays and other devices in an even row and lets one be replaced without moving the rest.',
    wiring:
      'It has no terminals and connects nothing. Devices only clip onto it, and the wires are run separately.',
    mistake:
      'Assuming that devices on one rail are already connected. In the simulation and in real life current flows only through the wires in their terminals.',
    look: 'A metal strip with bent edges and long slots, described as TH 35.',
    source: 'eti',
  },
  joint3: {
    uses: 'Sits in a junction box and branches a conductor: one comes in, two go on, for example N to two lamps.',
    wiring:
      'Terminals 1, 2 and 3 are joined inside, so the order is free. Only conductors with the same role go into one connector.',
    mistake:
      'Putting L and N into one connector. That is a short circuit: the breaker trips the moment it is switched on.',
    look: 'A small block with three openings, clear or grey, often with levers and the wire size printed on it.',
  },
  joint5: {
    uses: 'Useful in a junction box where several cables meet, for example for the PE of a few sockets and lamps.',
    wiring:
      'All terminals from 1 to 5 are joined. Each conductor gets its own connector: one for N, another for PE, a third for the permanent line.',
    mistake:
      'Putting the wire from the switch to the lamp together with the permanent line. The lamp then shines all the time, because current goes around the switch.',
    look: 'The same block as for three wires, only wider: five openings in a row, with or without levers.',
  },
  switch1: {
    uses: 'The ordinary switch by the door of a room, a bathroom or a store cupboard: one lamp, one place to switch from.',
    wiring:
      'The permanent line goes to L, and a wire runs from the terminal with the arrow to the lamp. N goes around the switch, straight to the lamp.',
    mistake:
      'Putting the switch into N instead of the line. The lamp goes out, but its holder is still live.',
    look: 'One rocker, and under it a mechanism with an L terminal and another one marked with an arrow.',
    source: 'measuring',
  },
  switch2: {
    uses: 'Controls a ceiling light with two groups of bulbs, or two lamps in one room, for example by the mirror and on the ceiling.',
    wiring:
      'The permanent line goes to the common terminal L. Separate wires run from 1 and 2 to the two groups of bulbs, and N goes straight to the lamp.',
    mistake:
      'Connecting the line to 1 instead of L. The second group of bulbs then lights only while the first rocker is on.',
    look: 'Two narrow rockers in one frame, with one L terminal and two outputs at the back.',
  },
  switchTwoWay: {
    uses: 'Fitted in pairs: at the bottom and top of the stairs or at both ends of a corridor. Either switch changes the state of the lamp.',
    wiring:
      'P of the first switch gets the permanent line, and P of the second goes to the lamp. Two separate wires join terminals 1 and 2 of both switches.',
    mistake:
      'Mixing up P with 1 or 2. In some positions the lamp then stops reacting to one of the switches.',
    look: 'From the front like an ordinary switch, sometimes with a stairs symbol, but with three terminals at the back instead of two.',
  },
  switchInter: {
    uses: 'Adds a third and any further place to control one lamp: on a landing or in the middle of a long corridor.',
    wiring:
      'It stands between two two-way switches. The pair of wires from the first goes to 1 and 2, and the pair to the second leaves from 3 and 4.',
    mistake:
      'Mixing the pairs, for example the wires of the first switch on 1 and 3. In one position of the intermediate switch the lamp then does not light at all.',
    look: 'One rocker at the front like an ordinary switch, but four terminals at the back, often with arrows or a crossing symbol.',
  },
  push: {
    uses: 'Rings the doorbell or starts a stairwell timer. In Polish blocks of flats the bell push is fitted 0.8 to 1.2 m above the floor.',
    wiring:
      'It goes into a gap in one wire: between the transformer and the bell, or between L and terminal S of a stairwell timer. Terminals 1 and 2 can be swapped.',
    mistake:
      'An ordinary switch in place of the push. The bell then rings without end, and a stairwell timer never turns the light off because the pulse on S goes on.',
    look: 'A rocker that springs back by itself, with a bell or a lamp symbol.',
    source: 'building',
  },
  dimmer: {
    uses: 'Sets the brightness of a lamp in a living room or a bedroom. It replaces an ordinary switch in the same box.',
    wiring:
      'The permanent line goes to L, and the wire to the lamp leaves from the terminal with the arrow. N runs straight to the lamp.',
    mistake:
      'Putting it into N. The light dims just the same, but after switching off the lamp holder is still live.',
    look: 'A knob or a button instead of a rocker, with the power range in watts and the kinds of lamps it can handle on the mechanism.',
  },
  motion: {
    uses: 'Turns the light on where hands are often full: in the hall, the garage, on the stairs and by the front door.',
    wiring:
      "The permanent line goes to L, the neutral to N, and a wire runs from L' to the lamp. The lamp has its own connection to N and PE.",
    mistake:
      'Leaving out N because an ordinary switch does not need it. The sensor then has no supply and never turns the light on.',
    look: 'A white matt lens shaped like a dome or a half-cylinder, with small knobs for time and light level beside it.',
  },
  socket: {
    uses: 'Feeds everything that has a plug. Circuits of general-purpose sockets up to 20 A are protected by a 30 mA residual-current device.',
    wiring:
      'The line goes to L, the neutral to N, and the green and yellow wire to PE, which is joined to the pin or the side clips. The line comes from the breaker with no switch on the way.',
    mistake:
      'Joining PE to N in the socket because the third core is missing. If N breaks, the full voltage appears on the metal case of the appliance.',
    look: 'In Poland usually a round recess with two holes and an earth pin, and in the Schuko version two clips at the sides.',
    source: 'rcdUse',
  },
  lamp: {
    uses: 'A fitting on the ceiling or the wall in every room. Lamps at home are connected in parallel, so each gets the full voltage.',
    wiring:
      'L takes the wire from the switch, N the neutral straight from the junction box, and PE the green and yellow wire. The permanent line is not connected to the lamp itself.',
    mistake:
      'Leaving the PE terminal empty. The lamp shines as usual, but if the insulation fails the metal case stays live.',
    look: 'Under the cover at the ceiling there is a small terminal block with L, N and an earth symbol.',
  },
  chandelier: {
    uses: 'Hangs in a living room or a dining room, where sometimes part of the light is enough and sometimes all of it is needed.',
    wiring:
      'L1 and L2 get separate wires from terminals 1 and 2 of a two-gang switch. Both groups share N, and PE is joined to the metal frame.',
    mistake: 'Joining L1 to L2. Both groups then light together, whichever rocker is switched on.',
    look: 'Several lamp holders on one frame, and at the ceiling a terminal block with two line wires instead of one.',
  },
  heater: {
    uses: 'Warms a bathroom, a garage or a room. It draws a large current for hours, so a circuit of its own is a good idea.',
    wiring:
      'The line goes to L, the neutral to N, and the green and yellow wire to PE, joined to the metal case. A portable heater is connected the same way through its plug.',
    mistake:
      'Running it together with a kettle or a second heater on one circuit. The currents add up to more than the rating of the breaker: the cable heats up and sooner or later the breaker trips.',
    look: 'A metal case with a grille or fins, and a rating plate with the power in watts and 230 V.',
  },
  motor: {
    uses: 'Drives workshop machines: a saw, a lathe, a compressor or a pump. It is rare in a flat.',
    wiring:
      'U, V and W take three different lines, usually through a three-pole breaker and a contactor. PE is joined to the case, and N is not needed.',
    mistake: 'Running without one line. The motor hums, does not start and heats up.',
    look: 'A finned metal body with a terminal box on the side or on top and a plate with power, voltage and speed.',
  },
  relay: {
    uses: 'Lets a small signal switch a separate circuit, for example in the controls of a gate, heating or lighting.',
    wiring:
      'A1 takes the control signal and A2 the N conductor. Contact 11 gets the line: 14 passes it on while the coil is on, and 12 while it is off.',
    mistake:
      'Mixing up 12 and 14. The circuit then works the other way round: the lamp shines while the coil has no voltage and goes out when it is switched on.',
    look: 'A narrow rail module or a small clear cube in a base, with a drawing of the contacts and the coil voltage.',
  },
  stairTimer: {
    uses: 'Turns off the light in a stairwell or a cellar after the set time. There can be many pushes, one on each floor.',
    wiring:
      'L and N get a permanent supply, the pushes join L to terminal S, and the line to the lamp leaves from the terminal with the arrow.',
    mistake:
      'Feeding L through the push instead of permanently. The light goes out as soon as the push is released, because the timer loses its supply.',
    look: 'A narrow rail module with a time knob and a stairs or clock symbol.',
  },
  contactor: {
    uses: 'Switches large loads with a small control current: a motor, electric heating or a water heater.',
    wiring:
      'The lines enter at 1, 3 and 5 and leave at 2, 4 and 6. The coil is fed at A1 and A2, and contact 13-14 keeps it on after the push is released.',
    mistake:
      'Treating it as protection. A contactor does not react to a short circuit, so a circuit breaker has to stand before it.',
    look: 'A solid block with three large terminals at the top and at the bottom, marked A1, A2 and with the coil voltage.',
  },
  bellTransformer: {
    uses: 'Feeds the doorbell with a safe, low voltage. It usually stands in the consumer unit next to the breakers.',
    wiring:
      'L and N take 230 V from behind a breaker. From the two 8 V terminals one wire goes straight to the bell and the other through the push.',
    mistake:
      'Swapping the sides, so that 230 V reaches the 8 V terminals. In the simulation a current like in a short circuit flows and the breaker trips.',
    look: 'A rail module marked 230 V on one side and 8 V on the other, with a bell symbol or a symbol of two windings.',
  },
  bell: {
    uses: 'Hangs in the hall and rings when somebody presses the push by the door. In Poland a flat in a block has to have a doorbell.',
    wiring:
      'Terminal 1 is joined to one 8 V terminal of the transformer, and 2 to the other through the push. With alternating current the order does not matter.',
    mistake: 'Connecting it straight to L and N. An 8 V bell then gets 230 V and fails.',
    look: 'A metal gong or a small plastic case marked 8 V, sometimes with a voltage range and the symbol of alternating current.',
    source: 'building',
  },
  battery: {
    uses: 'Feeds toys, remote controls and sensors. On a learning bench it gives a low voltage at which a mistake costs a burnt LED at most.',
    wiring:
      'Current flows from plus through the resistor and the load to minus. A button can go anywhere along that way.',
    mistake: 'Joining plus to minus without a load. The battery heats up and drains quickly.',
    look: 'A 9 V battery is a small block with two snap contacts side by side: the smaller one is plus, the larger one minus.',
  },
  resistor: {
    uses: 'Limits the current of an LED and is found in almost every electronic device. In a learning kit it most often stands before an LED.',
    wiring:
      'It goes in series with the LED, before or after it. Terminals 1 and 2 are equal, so the direction does not matter.',
    mistake:
      'Too small a value, for example 100 Ω with a 9 V battery and a single LED. In the simulation the current then grows too much and the LED burns out.',
    look: 'A small cylinder with two wire leads and coloured bands that give its value and tolerance.',
    source: 'resistors',
  },
  led: {
    uses: 'Works as an indicator light in appliances, and many of them together make an LED bulb. Here it runs on the low voltage of a battery.',
    wiring:
      'The plus of the LED is joined through a resistor to the plus of the battery, and its minus to the minus. The direction matters.',
    mistake:
      'Connecting it without a resistor: the current grows too much and the LED burns out. A reversed LED simply does not shine.',
    look: 'A coloured or clear dome with two legs: the longer one is plus, and the flat edge of the case marks minus.',
  },
  button: {
    uses: 'A small button from circuit boards, remote controls and learning kits. It is meant only for low voltage.',
    wiring:
      'It goes in series, for example between the battery plus and the resistor. Terminals 1 and 2 can be swapped.',
    mistake:
      'Connecting it in parallel with the LED instead of in series. The LED then shines without pressing and goes out when pressed, because current goes around it.',
    look: 'A square block with a round button in the middle, usually with four legs joined in pairs inside.',
  },
  buzzer: {
    uses: 'Gives the sound signal in alarm clocks, smoke alarms and household appliances. On the bench it shows that the circuit has closed.',
    wiring:
      'The plus of the buzzer is joined to the plus of the battery and its minus to the minus. A button goes into one of these wires.',
    mistake: 'Swapping plus and minus. The buzzer stays silent although the circuit looks closed.',
    look: 'A round black case with a hole in the middle and a plus sign by one of the legs.',
  },
};

export const PART_GUIDES: Record<Lang, Record<PartType, PartGuide>> = { pl: PL, en: EN };
