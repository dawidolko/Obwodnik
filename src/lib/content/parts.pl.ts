/*
 * What each part is for, how it is wired and checked, the usual mistake and
 * how to recognise it, in Polish. The English file has the same parts and the
 * same extra blocks; a unit test compares the two.
 */
import type { PartType } from '../sim/types.ts';
import type { PartGuide } from './parts.ts';

export const PARTS_PL: Record<PartType, PartGuide> = {
  supply1: {
    uses: 'To linia, która przychodzi od licznika do rozdzielnicy. Trzy przewody: L, N i PE. Między L i N jest 230 V, między N i PE w zdrowej instalacji prawie nic.',
    wiring:
      'L na zacisk 1 rozłącznika głównego, N na zacisk 3, PE wprost na szynę PE. Przewodu ochronnego nie przerywa żaden aparat.',
    check:
      'Wskaźnikiem dwubiegunowym: L–N 230 V, L–PE 230 V, N–PE około zera. Jeśli L–N pokazuje 230 V, a L–PE nic, przewód PE jest przerwany.',
    mistake:
      'Odbiornik wpięty wprost w zasilanie, z pominięciem wyłącznika. Przy zwarciu działa dopiero zabezpieczenie przedlicznikowe i gaśnie całe mieszkanie.',
    look: 'Trzy żyły: brązowa, czarna lub szara to faza, niebieska to N, żółto-zielona to PE.',
    sources: ['zpe', 'grid'],
  },
  supply3: {
    uses: 'Zasila domy i mieszkania z płytą, pompą ciepła albo silnikiem. Obwody jednofazowe rozkłada się na trzy fazy, żeby żadna nie była dużo bardziej obciążona od innych.',
    wiring:
      'L1, L2 i L3 na zaciski 1, 3 i 5 aparatu trójbiegunowego, N na zacisk N, PE na szynę PE. Obwód na 230 V bierze jedną fazę i N.',
    check:
      'Trzy pomiary do N mają dać po 230 V, a trzy pomiary między fazami po 400 V. Kolejność faz sprawdza się osobno, miernikiem kolejności, bo decyduje o kierunku obrotów silnika.',
    mistake:
      'Odbiornik na 230 V włączony między dwie fazy. Dostaje 400 V i się pali. To samo dzieje się w całym mieszkaniu, gdy w sieci trójfazowej przerwie się przewód N.',
    look: 'Pięć żył: brązowa L1, czarna L2, szara L3, niebieska N i żółto-zielona PE.',
    sources: ['grid', 'zpe'],
  },
  meter: {
    uses: 'Liczy zużytą energię w kilowatogodzinach i na tej podstawie wystawia się rachunek. Licznik główny należy do operatora sieci. Taki sam aparat na szynę, już za licznikiem głównym, służy jako podlicznik garażu, pompy ciepła albo wynajmowanego pokoju.',
    wiring:
      'Faza z zabezpieczenia przedlicznikowego wchodzi na L i wychodzi z L′ do rozłącznika głównego. N przechodzi tak samo przez drugą parę zacisków. PE omija licznik. Numery zacisków są na schemacie pod pokrywą.',
    check:
      'Wyłącz wszystkie obwody w mieszkaniu: dioda impulsów ma przestać migać. Jeśli miga dalej, coś pobiera prąd przed wyłącznikami albo jeden obwód został załączony.',
    mistake:
      'Zerwanie plomby, żeby „tylko przełożyć przewód”. Do licznika głównego i zabezpieczenia przed nim ma prawo tylko operator, a prace, które wymagają zdjęcia plomby, trzeba z nim uzgodnić.',
    look: 'Wyświetlacz z napisem kWh, dioda opisana liczbą impulsów na kilowatogodzinę i plomba na pokrywie zacisków.',
    sources: ['building', 'stoen'],
  },
  isolator: {
    uses: 'Wyłącznik główny mieszkania, pierwszy aparat w rozdzielnicy. Jednym ruchem odcina L i N wszystkich obwodów: przed pracą w rozdzielnicy, przy zalaniu, przed dłuższym wyjazdem.',
    wiring:
      'L z licznika na 1, z 2 do dalszych aparatów. N na 3, z 4 na dalszą część toru N. PE omija rozłącznik.',
    check:
      'Po ustawieniu na 0 sprawdź brak napięcia na zaciskach 2 i 4, a nie na 1 i 3: strona zasilania zostaje pod napięciem zawsze.',
    mistake:
      'Uznanie go za zabezpieczenie. Rozłącznik nie ma wyzwalacza, więc przy zwarciu i przeciążeniu nie zrobi nic.',
    look: 'Szeroka dźwignia z pozycjami I i 0, sama liczba amperów bez litery B, C lub D i symbol styku z kółkiem i kreską.',
    sources: ['symbols'],
  },
  mcb: {
    uses: 'Chroni przewód jednego obwodu przed zwarciem i przeciążeniem. Światło dostaje zwykle B10 na przewodzie 1,5 mm², gniazda B16 na przewodzie 2,5 mm².',
    wiring:
      'Faza na zacisk 1, z zacisku 2 do obwodu. N i PE omijają aparat i idą na swoje szyny. Rząd wyłączników najlepiej zasilić szyną grzebieniową zamiast łańcuszkiem drutów.',
    check:
      'Opadła dźwignia: odłącz odbiorniki i załącz raz. Opada od razu, więc zwarcie jest w przewodzie. Trzyma i opada po kilkunastu minutach, więc obwód jest przeciążony.',
    mistake:
      'Zamiana B16 na B25, bo stary opada. Przewód 2,5 mm² w rurce na ścianie wytrzymuje długo 23 A, więc grzeje się, zanim B25 zadziała.',
    look: 'Szerokość 18 mm, jedna dźwignia i oznaczenie w rodzaju B16: litera to charakterystyka, liczba to prąd znamionowy.',
    sources: ['eti', 'elpar'],
  },
  mcb3: {
    uses: 'Zabezpiecza obwód trójfazowy: gniazdo siłowe, silnik, płytę. Zwarcie na jednej fazie wyłącza wszystkie trzy.',
    wiring:
      'L1, L2, L3 na 1, 3, 5, odbiornik na 2, 4, 6. Kolejność faz zachowaj na całej trasie, bo zamiana dwóch odwraca kierunek obrotów silnika.',
    check:
      'Po załączeniu zmierz 400 V między każdą parą wyjść: 2–4, 4–6 i 2–6. Brak na jednym biegunie to uszkodzony styk albo brak fazy na wejściu.',
    mistake:
      'Trzy osobne wyłączniki zamiast jednego trójbiegunowego. Gdy opadnie jeden, silnik zostaje na dwóch fazach, buczy i się grzeje.',
    look: 'Trzy moduły w jednej obudowie, 54 mm, dźwignie sprzęgnięte w jedną.',
    sources: ['eti'],
  },
  motorSwitch: {
    uses: 'Trójbiegunowy aparat sterowany ręcznie do bezpośredniego załączania, wyłączania i ochrony silników prądu przemiennego, trójfazowych i jednofazowych, przy napięciu międzyfazowym do 690 V. Ma nastawiany wyzwalacz przeciążeniowy i wyzwalacz zwarciowy, który nie działa poniżej 11-krotności nastawy, więc przepuszcza rozruch silnika klatkowego trwający 2 do 15 s przy prądzie 3 do 10 razy większym od nastawy. Otwiera obwód także przy zaniku jednej fazy.',
    wiring:
      'Trzy fazy z zasilania na górne zaciski, z dolnych do silnika albo do stycznika; dokładne oznaczenia zacisków podaje karta katalogowa konkretnego aparatu. Na pokrętle ustawia się prąd znamionowy silnika z tabliczki. W całej serii MS18 nastawy sięgają od 0,10 do 18 A, a model na stole daje kilka położeń w tym zakresie. W modelu prąd musi płynąć wszystkimi trzema biegunami, bo pusty biegun liczy się jako zanik fazy.',
    check:
      'Po nastawieniu prądu z tabliczki sprawdź napięcie na wszystkich trzech wyjściach po załączeniu i porównaj prądy w trzech fazach. Przy jakiej krotności nastawy i po jakim czasie zadziała wyzwalacz przeciążeniowy albo reagujący na zanik fazy, podaje karta katalogowa danego aparatu.',
    mistake:
      'Ustawienie pokrętła z zapasem „na rozruch” zamiast na prąd z tabliczki silnika. Wyzwalacz przeciążeniowy dobrany do prądu znamionowego i tak nie wyłączy przed końcem prawidłowego rozruchu, a zawyżona nastawa zostawia uzwojenia bez ochrony.',
    look: 'Aparat na szynę TH 35 z dwoma przyciskami oraz okrągłą tarczą ze skalą nastawy prądu w amperach.',
    sources: ['motorSwitch'],
  },
  fuse: {
    uses: 'W domu spotkasz go w złączu budynku, przed licznikiem i w starych tablicach z główkami. Topik we wkładce przepala się przy zwarciu i długim przeciążeniu.',
    wiring:
      'W gnieździe gwintowanym zasilanie przychodzi na styk dolny, a odpływ wychodzi z gwintu. Dzięki temu po wykręceniu główki gwint jest bez napięcia.',
    check:
      'Kolorowy wskaźnik odpadł od wkładki, więc topik jest przepalony. Pewność daje pomiar ciągłości wkładki wyjętej z gniazda.',
    mistake:
      'Drut nawinięty na przepaloną wkładkę. Nie przepali się przy tym prądzie co topik i obwód zostaje bez ochrony. Wymienia się ją na nową o tym samym prądzie i charakterystyce.',
    look: 'Porcelanowy walec z metalowymi końcami, napis gG albo starszy gL i prąd w amperach.',
    sources: ['measuring'],
  },
  rcd2: {
    uses: 'Chroni ludzi w obwodach jednofazowych. Porównuje prąd w L z prądem w N i wyłącza, gdy różnica dojdzie do 30 mA. Obowiązkowy dla gniazd do 20 A i dla łazienki. Typ AC wykrywa tylko prąd przemienny sinusoidalny, typ A także pulsujący prąd stały i znosi gładki prąd stały do 6 mA bez utraty czułości, a typ B reaguje również na gładki prąd stały oraz przemienny nałożony na stały.',
    wiring:
      'L na 1, z 2 do wyłączników nadprądowych. N na górny zacisk N, z dolnego na osobną szynę N tej grupy. PE omija aparat.',
    check:
      'Naciśnij TEST pod napięciem, aparat ma opaść. ABB zaleca próbę co pół roku. Sam prąd i czas zadziałania mierzy się miernikiem, przycisk tego nie sprawdza.',
    mistake:
      'Zamiana wyłącznika nadprądowego na różnicowoprądowy. Przy zwarciu L z N cały prąd wraca przez aparat, różnicy nie ma i nic nie wyłącza. Potrzebne są oba.',
    look: 'Dwa moduły, przycisk T lub TEST, napis 30 mA albo 0,03 A i symbol typu AC, A lub B.',
    sources: ['rcdUse', 'abb', 'hager', 'beama'],
  },
  rcd4: {
    uses: 'To samo dla trzech faz: suma prądów w L1, L2, L3 i N ma wynosić zero. Stoi przed grupą wyłączników albo przed jednym obwodem trójfazowym. Jak w wersji dwubiegunowej, typ AC widzi tylko prąd przemienny sinusoidalny, typ A także pulsujący przy gładkim prądzie stałym do 6 mA, a typ B również gładki prąd stały.',
    wiring:
      'Fazy na 1, 3, 5, wyjścia 2, 4, 6. N przechodzi przez własną parę zacisków i idzie na szynę N tylko tej grupy.',
    check:
      'Przycisk TEST jak w aparacie dwubiegunowym. Gdy wyłącza bez powodu, odłączaj obwody po jednym, razem z przewodem N, i szukaj tego, po którego odłączeniu aparat trzyma.',
    mistake:
      'N odbiornika wpięty w szynę innej grupy. Prąd wraca obok aparatu, różnica pojawia się przy pierwszym włączonym urządzeniu i aparat opada, choć izolacja jest dobra.',
    look: 'Cztery moduły, po cztery zaciski na górze i na dole, jedna dźwignia i przycisk TEST.',
    sources: ['zpe', 'hager', 'beama'],
  },
  spd: {
    uses: 'Odprowadza do ziemi krótkie skoki napięcia po wyładowaniach i łączeniach w sieci. Na co dzień nie przewodzi, a przy skoku na mikrosekundy zwiera L i N z PE. Przepisy wymagają go w instalacji budynku.',
    wiring:
      'Zaraz za rozłącznikiem głównym, przed wyłącznikami różnicowoprądowymi: L i N na górę, PE z dołu wprost do szyny PE. Oba odcinki razem mają mieć najwyżej 0,5 m.',
    check:
      'Obejrzyj okienko każdego wkładu, także po burzy. Zielone oznacza sprawny, czerwone wymianę wkładu na taki sam. Przy pomiarze izolacji wkłady się wyjmuje, bo zafałszują wynik.',
    mistake:
      'Długi przewód do szyny PE, zwinięty w pętlę. Szybko narastający prąd wywołuje na nim dodatkowe napięcie, które trafia do urządzeń mimo sprawnego ogranicznika.',
    look: 'Dwa lub cztery wyjmowane wkłady z okienkami stanu, napis T1, T2 albo T1+T2 i symbol prostokąta ze strzałką.',
    sources: ['building', 'rst', 'dehn'],
  },
  phaseLamps: {
    uses: 'Trzy lampki na szynie pokazują, czy w rozdzielnicy są wszystkie trzy fazy. Gdy pół domu nie działa, od razu widać, której fazy brakuje.',
    wiring:
      'L1, L2 i L3 zza rozłącznika głównego, przez osobne zabezpieczenie do 6 A, na trzy górne zaciski. Wspólny N na dolny. Bez N lampki nie pokażą napięć fazowych.',
    check:
      'Wszystkie trzy mają świecić równo. Jedna zgasła: najpierw sprawdź jej zabezpieczenie, potem zmierz napięcie tej fazy do N.',
    mistake:
      'Zgaszona lampka potraktowana jak dowód, że napięcia nie ma. Lampka mogła się zepsuć. Brak napięcia potwierdza się wskaźnikiem dwubiegunowym.',
    look: 'Jeden moduł z trzema diodami jedna nad drugą: czerwoną, żółtą i zieloną albo w jednym kolorze. Na stole narysowana szerzej, żeby zmieściły się zaciski.',
    sources: ['fif'],
  },
  busN: {
    uses: 'Zbiera przewody neutralne obwodów. Za każdym wyłącznikiem różnicowoprądowym potrzebna jest osobna szyna N.',
    wiring:
      'Jeden zacisk do N wychodzącego z wyłącznika różnicowoprądowego, reszta do obwodów tej grupy. Pod jedną śrubę jeden przewód, chyba że producent dopuszcza więcej.',
    check:
      'Przy wyłączonym zasilaniu i odłączonym N aparatu miernik nie może pokazać przejścia między szynami dwóch grup. Jeśli pokazuje, gdzieś w puszce połączono ich przewody N.',
    mistake:
      'Mostek między szyną za wyłącznikiem różnicowoprądowym a N sprzed niego. Część prądu omija aparat i ten wyłącza.',
    look: 'Mosiężna listwa ze śrubami w niebieskiej osłonie.',
  },
  busPE: {
    uses: 'Łączy przewody ochronne wszystkich obwodów z główną szyną uziemiającą budynku. Jedna szyna PE wystarcza dla wszystkich grup.',
    wiring:
      'PE z zasilania na jeden zacisk, na pozostałe PE każdego obwodu, także tego, w którym dziś wisi lampa bez zacisku ochronnego. W szeregu z PE nie wolno wstawić łącznika.',
    check:
      'Ciągłość od szyny do bolca każdego gniazda, prądem co najmniej 0,2 A. Poluzowana śruba na szynie zabiera ochronę całemu obwodowi, a wszystko nadal działa.',
    mistake:
      'Połączenie jej z szyną N za miejscem podziału PEN. Prąd roboczy płynie wtedy żółto-zielonym przewodem i przez obudowy.',
    look: 'Listwa jak dla N, ale w zielonej lub żółto-zielonej osłonie, ze znakiem uziemienia.',
    sources: ['networks', 'measuring'],
  },
  rail: {
    uses: 'Trzyma aparaty w rozdzielnicy. Miejsce liczy się w modułach po 18 mm: wyłącznik jednobiegunowy zajmuje jeden, różnicowoprądowy czterobiegunowy cztery.',
    wiring:
      'Nie łączy żadnych torów prądowych. Aparat zaczepia się od góry i dociska od dołu, a zdejmuje, odciągając zatrzask wkrętakiem.',
    check: 'Pociągnij aparat do siebie: ma siedzieć sztywno, bez luzu na boki.',
    mistake:
      'Rozdzielnica dobrana co do modułu. Kolejny obwód, ogranicznik przepięć albo lampki faz nie mają gdzie wejść, więc zostaw wolne miejsca.',
    look: 'Stalowa listwa o szerokości 35 mm z zagiętymi brzegami i podłużnymi otworami, oznaczana TH 35.',
    sources: ['eti'],
  },
  joint: {
    uses: 'Łączy w puszce przewody o tej samej roli: wszystkie N, wszystkie PE, stałą fazę albo fazę zza łącznika. Bierze się rozmiar równy liczbie żył, na przykład trzytorową, gdy jeden przewód się rozgałęzia na dwa.',
    wiring:
      'Podnieś dźwigienkę, odizoluj żyłę na długość z obudowy, włóż do oporu, zamknij. Wszystkie tory są połączone, więc kolejność jest dowolna.',
    check:
      'Pociągnij każdą żyłę z osobna. Przez przezroczystą obudowę widać, czy miedź doszła do końca i czy izolacja nie weszła pod zacisk.',
    mistake:
      'L i N w jednej złączce to zwarcie. Faza zza łącznika w złączce ze stałą fazą nie zwiera, ale lampa świeci bez przerwy.',
    look: 'Kostka z dwoma do ośmiu otworów w rzędzie, z dźwigienkami albo wciskana. Na boku zakres przekrojów i rodzaj żyły: drut, linka albo oba.',
    more: [
      {
        title: 'Drut czy linka',
        text: 'Złączki wciskane są do drutu. Do linki bierze się dźwigienkowe, które przyjmują oba rodzaje żył. O przekroju i liczbie torów decyduje opis na obudowie.',
      },
    ],
    sources: ['elbud'],
  },
  switch1: {
    uses: 'Jedna lampa, jedno miejsce sterowania: pokój, łazienka, schowek. Klawisz zamyka albo otwiera jeden styk.',
    wiring:
      'Stała faza na L, z zacisku ze strzałką przewód do lampy. N i PE łączy się w puszce i idą prosto do lampy, z pominięciem łącznika.',
    check:
      'Wyłącz światło i sprawdź wskaźnikiem oprawkę: między L lampy i PE ma być zero. Jeśli jest 230 V, łącznik przerywa N.',
    mistake:
      'Łącznik w przewodzie N. Lampa gaśnie, a oprawka zostaje pod napięciem i czeka na kogoś, kto wymienia żarówkę.',
    look: 'Jeden klawisz, z tyłu zacisk L i zacisk ze strzałką. Na planie kółko z kreską i jednym ząbkiem.',
    sources: ['measuring', 'symbols'],
  },
  switch2: {
    uses: 'Dwa klawisze w jednej puszce: dwie grupy żarówek żyrandola albo dwie lampy, na przykład sufitowa i nad lustrem.',
    wiring:
      'Stała faza na wspólny L. Z 1 i 2 dwa osobne przewody do L1 i L2 lampy, najlepiej czarny i szary. N i PE wspólne, poza łącznikiem.',
    check:
      'Każdy klawisz ma działać sam, niezależnie od drugiego. Jeśli prawy działa tylko przy włączonym lewym, faza jest na 1 zamiast na L.',
    mistake:
      'Zamiana L z wyjściem. Na części łączników L leży po innej stronie niż wyjścia, więc czyta się opis na mechanizmie, a nie zgaduje po układzie.',
    look: 'Dwa wąskie klawisze, z tyłu L i dwa wyjścia. W tablicach symboli nazywa się go łącznikiem szeregowym.',
    sources: ['symbols'],
  },
  switchTwoWay: {
    uses: 'Pracuje w parze: dół i góra schodów, dwa końce korytarza, drzwi i łóżko. Każdy z dwóch zmienia stan lampy, w dowolnej kolejności.',
    wiring:
      'Stała faza na P pierwszego łącznika. Zaciski 1 i 2 obu łączników połączone parą przewodów. Z P drugiego łącznika przewód do lampy.',
    check:
      'Przejdź wszystkie cztery kombinacje położeń. Każde przełączenie ma zapalić albo zgasić lampę.',
    mistake:
      'Przewód z P na zacisku 1 lub 2. Lampa działa tylko w niektórych położeniach. Przy wymianie najpierw oznacz przewód ze starego zacisku P.',
    look: 'Z przodu jak zwykły łącznik, z tyłu trzy zaciski. P bywa innego koloru albo leży osobno. Na planie kółko z dwiema kreskami w przeciwne strony.',
    sources: ['symbols'],
  },
  switchInter: {
    uses: 'Trzecie i każde następne miejsce sterowania jedną lampą. Stoi między dwoma schodowymi: długi korytarz, klatka z półpiętrem, sypialnia z dwoma łącznikami przy łóżku.',
    wiring:
      'Para przewodów z pierwszego schodowego na 1 i 2, para do ostatniego schodowego z 3 i 4. Ani fazy, ani lampy nie podłącza się do niego wprost.',
    check:
      'Miernikiem ciągłości: w jednym położeniu łączy 1–3 i 2–4, w drugim 1–4 i 2–3. Producenci numerują zaciski różnie, więc porównaj ze schematem z opakowania.',
    mistake:
      'Pomieszane pary, na przykład przewody z jednej strony na 1 i 3. W jednym położeniu lampa nie zapali się wcale.',
    look: 'Z przodu jeden klawisz, z tyłu cztery zaciski, zwykle z parą strzałek w dół i w górę. Na planie kółko z czterema kreskami.',
    sources: ['symbols'],
  },
  push: {
    uses: 'Styk zamknięty tylko pod palcem: dzwonek przy drzwiach, automat schodowy, przekaźnik impulsowy. W bloku przycisk dzwonka montuje się od 0,8 do 1,2 m nad posadzką.',
    wiring:
      'Wstawia się go w przerwę jednego przewodu. Przy dzwonku na 8 V po niskiej stronie transformatora, przy automacie schodowym między L i zaciskiem S. Zaciski 1 i 2 można zamienić.',
    check: 'Miernik ciągłości na 1 i 2: przejście tylko podczas naciskania.',
    mistake:
      'Zwykły łącznik w miejscu przycisku. Dzwonek dzwoni bez końca, a automat schodowy nie odmierza czasu.',
    look: 'Klawisz wraca sam, na nim symbol dzwonka, żarówki albo klucza. Na planie dwa kółka jedno w drugim.',
    sources: ['building', 'symbols'],
  },
  dimmer: {
    uses: 'Zastępuje łącznik w tej samej puszce i reguluje jasność. Nadaje się do źródeł, które producent opisał jako ściemnialne.',
    wiring:
      'Stała faza na L, zacisk ze strzałką do lampy. N wprost do lampy. Część ściemniaczy wymaga też N, wtedy mówi o tym schemat na obudowie.',
    check:
      'Zsumuj moc źródeł i porównaj z zakresem na mechanizmie: ma się zmieścić między najmniejszą i największą wartością.',
    mistake:
      'Zwykła żarówka LED na ściemniaczu. Miga, brzęczy albo świeci tylko na końcu skali. Potrzebne jest źródło ściemnialne i ściemniacz do LED.',
    look: 'Pokrętło lub przycisk, a na mechanizmie zakres mocy w watach i symbole obsługiwanych źródeł.',
    sources: ['symbols'],
  },
  motion: {
    uses: 'Zapala światło, gdy ktoś wejdzie w pole widzenia: wejście, garaż, przedpokój, klatka. Gasi je po nastawionym czasie.',
    wiring:
      "Stałe L i N zasilają elektronikę, a wyjście L' podaje fazę lampie. Lampa ma własne N i PE.",
    check:
      'Na czas prób ustaw najkrótszy czas i najwyższy próg jasności, żeby reagował także w dzień. Dopiero potem dobierz właściwe nastawy.',
    mistake:
      'Czujnik w miejscu zwykłego łącznika, w puszce bez przewodu N. Elektronika nie ma zasilania i światło nie zapali się nigdy.',
    look: 'Mleczna soczewka i małe pokrętła czasu (TIME) i jasności (LUX).',
  },
  socket: {
    uses: 'Zasila urządzenia z wtyczką. Obwody gniazd do 20 A chroni wyłącznik różnicowoprądowy 30 mA, a w mieszkaniu osobne obwody mają gniazda ogólne, kuchenne i łazienkowe.',
    wiring:
      'Patrząc od przodu, bolec u góry: faza na lewy styk, N na prawy, żółto-zielony na bolec. Zwykłe gniazdo dostaje stałą fazę z wyłącznika. Wolno też zasilić gniazdo przez łącznik, na przykład do lampy stojącej: łącznik przerywa wtedy tylko L, a N i PE idą wprost.',
    check:
      'L–N 230 V, L–PE 230 V, N–PE około zera. Potem ciągłość PE i pętla zwarcia miernikiem instalacji, a na końcu przycisk TEST wyłącznika różnicowoprądowego.',
    mistake:
      'Mostek między PE i N w instalacji trójprzewodowej (TN-S). Część prądu roboczego płynie wtedy przez PE, więc wyłącznik różnicowoprądowy wyłącza. Bez niego błąd nie daje żadnego objawu, aż ktoś zmierzy instalację.',
    look: 'Okrągłe zagłębienie z dwoma otworami i bolcem. Wersja Schuko ma zamiast bolca dwie blaszki po bokach.',
    more: [
      {
        title: 'Faza po lewej: zwyczaj czy przepis',
        text: 'To przyjęta w Polsce praktyka, a nie wymaganie, które udało nam się znaleźć w przepisach. Materiał SEP o pomiarach podaje przewód fazowy na lewym styku jako zalecany sposób i uzasadnia go łatwiejszymi pomiarami. Bezpieczeństwo nie może od tego zależeć, bo wtyczkę Schuko da się włożyć obiema stronami.',
      },
      {
        title: 'Stara instalacja z PEN',
        text: 'W układzie TN-C są dwa przewody: L i PEN. Połączenie bolca z N jest tam konieczne, ale w ustalonej kolejności: PEN na zacisk ochronny, a dopiero z niego mostek na N. Gdy mostek puści, urządzenie przestaje działać i ktoś to naprawi. Przy odwrotnej kolejności działa dalej, a jego obudowa traci ochronę. W układzie TN-C nie stosuje się wyłącznika różnicowoprądowego, a nowych obwodów tak się nie wykonuje.',
      },
      {
        title: 'Gniazdo z łącznikiem',
        text: 'Gniazdo załączane łącznikiem ściennym jest dopuszczalne i wygodne przy lampach stojących i oświetleniu świątecznym. Łącznik dobiera się do prądu gniazda, a gniazdo warto opisać, żeby nikt nie podłączył do niego lodówki. Na planie ma własny symbol: gniazdo z ukośną kreską łącznika.',
      },
    ],
    figures: [
      {
        id: 'socketFront',
        caption: 'Gniazdo od przodu, bolec u góry. Od tyłu, przy podłączaniu, strony są odwrócone.',
      },
      {
        id: 'socketTnc',
        caption: 'Kolejność zacisków w starej instalacji TN-C i trzy osobne żyły w TN-S.',
      },
    ],
    sources: ['measuring', 'rcdUse', 'networks', 'legrand'],
  },
  lamp: {
    uses: 'Oprawa oświetleniowa. Wszystkie w obwodzie są połączone równolegle, więc każda dostaje 230 V i awaria jednej nie gasi reszty.',
    wiring:
      'Na L przewód zza łącznika, na N niebieski, na PE żółto-zielony. W oprawce z gwintem faza idzie na środkowy styk, a N na gwint.',
    check:
      'Przy wyłączonym łączniku na zacisku L nie może być napięcia. Potem sprawdź ciągłość od metalowej obudowy do PE.',
    mistake:
      'Żółto-zielony zostawiony luzem, bo „lampa i tak świeci”. Przy przebiciu metalowa oprawa zostaje pod napięciem i nic nie wyłącza. Luzem wolno zostawić PE tylko przy oprawie II klasy, zabezpieczony złączką.',
    look: 'Kostka z zaciskami L, N i znakiem uziemienia. Oprawa II klasy ma symbol dwóch kwadratów i nie ma zacisku PE.',
    sources: ['measuring', 'symbols'],
  },
  chandelier: {
    uses: 'Lampa z dwiema grupami źródeł: raz świeci część, raz całość.',
    wiring:
      'L1 i L2 do dwóch wyjść łącznika świecznikowego, N wspólny, PE do metalowej konstrukcji. Od łącznika do sufitu idą więc dwie fazy, a cały przewód ma cztery żyły.',
    check: 'Lewy klawisz, prawy klawisz, oba: grupa pierwsza, grupa druga, całość.',
    mistake:
      'L1 i L2 w jednej złączce, bo do sufitu dochodzi tylko jedna żyła fazowa. Obie grupy świecą razem, a drugi klawisz jest bez funkcji.',
    look: 'Kilka opraw na jednej konstrukcji i kostka z dwoma przewodami fazowymi.',
  },
  heater: {
    uses: 'Odbiornik dużej mocy, który pracuje godzinami. Grzejnik 2000 W pobiera 8,7 A, czyli ponad połowę tego, co daje obwód B16.',
    wiring:
      'L, N i PE. PE łączy się z metalową obudową. Grzejnik zamontowany na stałe dostaje własny obwód.',
    check:
      'Ciągłość PE do obudowy, potem izolacja między L i N zwartymi razem a PE. Zawilgocona grzałka daje upływ i opada wyłącznik różnicowoprądowy.',
    mistake:
      'Dwa grzejniki w jednej listwie. Razem 4000 W, czyli 17,4 A: wyłącznik B16 znosi to długo, a wtyczka i listwa się topią.',
    look: 'Metalowa obudowa z kratką lub żebrami. Na tabliczce moc w watach i symbol klasy ochronności.',
    sources: ['elpar'],
  },
  motor: {
    uses: 'Napędza piłę, sprężarkę, pompę, wentylator. Rusza sam, bo trzy fazy tworzą wirujące pole.',
    wiring:
      'U, V, W do trzech faz przez wyłącznik i stycznik, PE do obudowy. N nie jest potrzebny. O połączeniu uzwojeń w gwiazdę albo trójkąt decydują napięcia z tabliczki.',
    check:
      'Krótko załącz i sprawdź kierunek obrotów. Zły zmienisz, zamieniając dowolne dwie fazy. Prąd w trzech przewodach ma być podobny.',
    mistake:
      'Sam wyłącznik nadprądowy bez zabezpieczenia silnikowego. Przy braku fazy silnik buczy i grzeje się, a wyłącznik może tego nie zauważyć.',
    look: 'Żebrowany korpus, puszka z sześcioma zaciskami i tabliczka: moc, napięcia, prąd, obroty, cos φ.',
  },
  motor6: {
    uses: 'Napędza maszyny, które łączy się zależnie od napięcia sieci albo uruchamia przełącznikiem gwiazda-trójkąt.',
    wiring:
      'Fazy na U1, V1, W1, PE do obudowy. W gwieździe blaszki łączą W2, U2 i V2. W trójkącie łączą U1 z W2, V1 z U2 i W1 z V2. Przy trzech stycznikach blaszki się zdejmuje.',
    check:
      'Porównaj tabliczkę z siecią. Na sieci 400 V silnik 230/400 V łączysz w gwiazdę, a 400/690 V w trójkąt. Prądy w trzech fazach mają być podobne.',
    mistake:
      'Silnik 230/400 V w trójkącie na sieci 400 V. Uzwojenia dostają 400 V zamiast 230 V i się palą.',
    look: 'Pod wiekiem puszki dwa rzędy śrub: W2, U2, V2 i U1, V1, W1, a na nich trzy blaszki.',
    sources: ['sew'],
  },
  relay: {
    uses: 'Mały sygnał przełącza osobny obwód: sterowanie bramą, piecem, światłem z centrali.',
    wiring:
      'Cewka na A1 i A2, na napięcie z obudowy. Styk przełączny: 11 wspólny, 14 zamyka się po zasileniu cewki, 12 otwiera.',
    check:
      'Bez napięcia miernik pokazuje przejście 11–12, po zasileniu cewki 11–14. Słychać też ciche kliknięcie.',
    mistake:
      'Odbiornik na 12 zamiast na 14. Układ działa odwrotnie: świeci, gdy cewka jest bez napięcia.',
    look: 'Moduł na szynę albo przezroczysta kostka w podstawce, ze schematem styków, napięciem cewki i prądem styków.',
  },
  stairTimer: {
    uses: 'Klatka schodowa, piwnica, garaż: jeden impuls z dowolnego przycisku zapala światło na nastawiony czas.',
    wiring:
      'Stałe L i N, przyciski równolegle między L i S, wyjście ze strzałką do lampy. Przycisków może być wiele, bo podają tylko sygnał.',
    check:
      'Naciśnij, zmierz czas do zgaśnięcia i porównaj z nastawą. Sprawdź każdy przycisk osobno.',
    mistake:
      'Zasilanie automatu przez przycisk. Światło gaśnie po puszczeniu, bo automat traci zasilanie.',
    look: 'Jeden moduł z pokrętłem czasu, czasem z przełącznikiem „światło stałe”. Zaciski każdy producent opisuje po swojemu.',
  },
  stepRelay: {
    uses: 'Światło z trzech i więcej miejsc: korytarz, schody, duży pokój. Każde naciśnięcie dowolnego przycisku zmienia stan lampy.',
    wiring:
      'Przyciski równolegle między fazą a A1, A2 do N. Faza z wyłącznika na 1, z zacisku 2 do lampy. Do przycisku wystarczą dwie żyły.',
    check:
      'Naciśnij każdy przycisk dwa razy: lampa ma się zapalić i zgasnąć. Po zaniku napięcia styk zostaje w ostatnim położeniu, więc światło może wrócić samo.',
    mistake:
      'Zwykły łącznik zamiast przycisku. Cewka zostaje pod napięciem, grzeje się, a z innych miejsc światła nie da się przełączyć.',
    look: 'Jeden moduł na szynę, często z dźwigienką do ręcznego przełączenia i oknem I/O. Bywa też mały przekaźnik do puszki.',
  },
  contactor: {
    uses: 'Załącza duże odbiorniki małym prądem: silnik, bojler, ogrzewanie, oświetlenie hali.',
    wiring:
      'Fazy na 1, 3, 5, odbiornik na 2, 4, 6. Cewka A1–A2 z obwodu sterowania z własnym wyłącznikiem. Styk 13–14 równolegle do przycisku START podtrzymuje cewkę po jego puszczeniu. Styk 21–22 jest zwarty w spoczynku i służy do blokady: gdy ten stycznik pracuje, drugi nie dostanie napięcia na cewkę.',
    check:
      'Napięcie cewki z obudowy porównaj z napięciem sterowania: 24 V i 230 V wyglądają z zewnątrz tak samo. Po załączeniu ma być wyraźny stuk, bez głośnego brzęczenia.',
    mistake:
      'Cały prąd silnika puszczony przez łącznik ścienny zamiast przez stycznik. Łuk na stykach wypala go po niewielu załączeniach.',
    look: 'Szerszy moduł z zaciskami A1 i A2 oraz trzema torami 1–2, 3–4, 5–6. Na obudowie kategoria użytkowania, na przykład AC-3 dla silników.',
    sources: ['symbols'],
  },
  bellTransformer: {
    uses: 'Zamienia 230 V na bezpieczne 8 V dla dzwonka i oddziela przycisk przy drzwiach od sieci.',
    wiring:
      'Uzwojenie 230 V na L zza wyłącznika i N. Obwód 8 V: zacisk, przycisk, dzwonek, drugi zacisk. Obwód 8 V prowadzi się osobnym przewodem.',
    check: 'Bez obciążenia na wyjściu jest nieco więcej niż 8 V, po naciśnięciu przycisku mniej.',
    mistake: 'Zamienione strony, czyli 230 V na zaciskach 8 V. Uzwojenie pali się natychmiast.',
    look: 'Moduł na szynę z napisem 230 V~ / 8 V~, mocą w VA i osobno opisanymi zaciskami obu stron.',
  },
  bell: {
    uses: 'Dzwonek przy drzwiach mieszkania. W budynku wielorodzinnym instalacja dzwonkowa jest wymagana.',
    wiring:
      'Jeden zacisk do przycisku, drugi do transformatora. Kierunek nie ma znaczenia, bo prąd jest przemienny.',
    check:
      'Nie dzwoni: zmierz napięcie na zaciskach przy wciśniętym przycisku. Jest 8 V, więc winny jest dzwonek. Nie ma, więc szukaj w przycisku lub transformatorze.',
    mistake: 'Dzwonek na 8 V podłączony do 230 V. Cewka się pali.',
    look: 'Metalowa czasza z młoteczkiem albo zamknięta obudowa. Napięcie jest na tabliczce, bo są też dzwonki na 230 V.',
    sources: ['building'],
  },
  battery: {
    uses: 'Bezpieczne źródło do pierwszych układów. Przy 9 V przez suchą skórę nie popłynie groźny prąd.',
    wiring:
      'Plus do początku obwodu, minus do końca. Prąd płynie w jedną stronę, więc biegunowość ma znaczenie dla diody i brzęczyka.',
    check:
      'Pod obciążeniem świeża bateria 9 V trzyma prawie 9 V. Gdy napięcie siada po włączeniu diody, jest zużyta.',
    mistake:
      'Plus zwarty z minusem. Bateria się grzeje i w kilka minut rozładowuje. Nie noś jej luzem w kieszeni z kluczami.',
    look: 'Prostokątna, z dwoma zatrzaskami na jednym końcu: mniejszy to plus, większy to minus.',
  },
  resistor: {
    uses: 'Ogranicza prąd diody. Przy baterii 9 V i diodzie na 2 V rezystor 470 Ω zostawia około 15 mA.',
    wiring: 'W szeregu z diodą, po dowolnej stronie. Kierunek nie ma znaczenia.',
    check: 'Odczytaj paski, a potem zmierz omomierzem część wyjętą z układu.',
    mistake: 'Rezystor równolegle do diody. Nie ogranicza wtedy niczego i dioda się pali.',
    look: 'Mały walec z czterema lub pięcioma paskami. Żółty, fioletowy, brązowy to 470 Ω.',
    sources: ['resistors'],
  },
  led: {
    uses: 'Wskaźnik i źródło światła w układach na baterię. Świeci tylko przy właściwej biegunowości.',
    wiring:
      'Dłuższa nóżka (anoda) od strony plusa, krótsza (katoda) do minusa, zawsze z rezystorem w szeregu.',
    check: 'Multimetr na teście diody: w jedną stronę lekko świeci, w drugą nic.',
    mistake:
      'Dioda wprost na 9 V. Napięcie na niej prawie nie rośnie, za to prąd bardzo: pali się w ułamku sekundy.',
    look: 'Kolorowa soczewka 5 mm, dwie nóżki, ścięcie kołnierza po stronie minusa.',
  },
  button: {
    uses: 'Przycisk do płytki stykowej: zwiera obwód małego napięcia, gdy go trzymasz.',
    wiring: 'W szeregu z odbiornikiem, po stronie plusa lub minusa. Zaciski 1 i 2 są równorzędne.',
    check:
      'Omomierzem: przejście tylko po naciśnięciu. W wersji z czterema nóżkami dwie pary są połączone na stałe.',
    mistake:
      'Nóżki czterostykowego przycisku wpięte w połączoną parę. Obwód jest wtedy zamknięty cały czas.',
    look: 'Kwadratowa kostka 6 × 6 mm z okrągłym trzpieniem i czterema nóżkami.',
  },
  buzzer: {
    uses: 'Sygnał dźwiękowy w układzie na baterię. Ma w środku generator, więc wystarczy mu prąd stały.',
    wiring:
      'Plus do plusa, minus do minusa. Rezystora nie potrzebuje, jeśli napięcie mieści się w zakresie z obudowy.',
    check: 'Cisza po włączeniu to najczęściej zamienione bieguny. Odwróć przewody.',
    mistake: 'Brzęczyk w szeregu z diodą. Dzielą się napięciem i żadne nie działa jak trzeba.',
    look: 'Czarny walec z otworem w środku i znakiem plus przy jednej nóżce.',
  },
};
