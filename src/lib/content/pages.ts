/*
 * The longer texts of the pages about the site itself: how the simulation
 * works and what it leaves out, and how the site can be used without a mouse.
 */
import { MODEL } from '../sim/engine.ts';
import type { Lang } from '../site.ts';
import type { Article } from './types.ts';

export const ABOUT: Record<Lang, Article> = {
  pl: {
    lead: 'Obwodnik nie porównuje Twojego obwodu z gotowym wzorem. Liczy napięcia i prądy w każdym przewodzie, a potem sprawdza, co zrobiłyby aparaty.',
    blocks: [
      { h: 'Co dzieje się po każdym przewodzie', id: 'steps' },
      {
        steps: [
          'Każda część zamienia się w rezystory i źródła, a każdy przewód w bardzo mały rezystor zależny od przekroju.',
          'Program układa równania z prawa Kirchhoffa i liczy napięcie na każdym zacisku.',
          'Aparaty reagują: wyłącznik na prąd, różnicowoprądowy na różnicę prądów, przekaźnik na napięcie cewki.',
          'Jeśli coś się zmieniło, obliczenie rusza od nowa, aż układ się uspokoi.',
          'Osobny moduł szuka błędów, które działają: brak PE, łącznik w N, zły kolor, za cienki przewód.',
        ],
      },
      { h: 'Przyjęte wartości', id: 'values' },
      {
        table: {
          caption: 'Założenia modelu, takie same dla każdego obwodu',
          head: ['Co', 'Wartość'],
          rows: [
            ['Napięcie zasilania', `${MODEL.volts} V, w trzech fazach co 120 stopni`],
            ['Rezystancja zasilania', '0,3 Ω w fazie i 0,1 Ω w powrocie'],
            ['Długość przewodu', `${MODEL.wireMetres} m miedzi, dopóki nie ustawisz innej`],
            [
              'Wyłącznik B i C przy zwarciu',
              'działa przy 5 i 10 razy In, czyli na górnej granicy pasma',
            ],
            [
              'Wyłącznik przy przeciążeniu',
              `powyżej 1,45 In wyłącza po ${MODEL.overloadSeconds} sekundach; prawdziwy może potrzebować godziny`,
            ],
            [
              'Wyłącznik silnikowy',
              `wyłącza od razu od ${MODEL.motorInstantFactor} razy nastawa; w modelu wyłącza po ${MODEL.overloadSeconds} sekundach już powyżej samej nastawy i przy zaniku fazy, a progi i czasy prawdziwego aparatu podaje jego karta katalogowa`,
            ],
            [
              'Wyłącznik różnicowoprądowy',
              'typy AC, A i B, wyłącza od 30 mA; typ AC nie reaguje na prąd stały i przy jego udziale może nie wyłączyć, typ A znosi gładki prąd stały do 6 mA bez utraty czułości na upływ przemienny, a typ B wyłącza w modelu także na gładki prąd stały od 30 mA (uproszczenie, bo źródła nie podają dokładnego progu dla prądu stałego) [^beama] [^hager]',
            ],
            ['Człowiek dotykający obudowy', '1000 Ω do ziemi'],
          ],
        },
      },
      { h: 'Czego symulacja nie pokaże', id: 'limits' },
      {
        list: [
          'Reaktancji, prądów rozruchowych, przepięć i zakłóceń. Silnik i transformator są tu zwykłymi odbiornikami.',
          'Czasu zadziałania w milisekundach i selektywności: pokazujemy tylko, który aparat ma największe przekroczenie.',
          'Sposobu ułożenia, temperatury i grupowania kabli. Ostrzeżenie o przekroju zakłada rurkę na ścianie.',
          'Pętli zwarcia prawdziwej instalacji, stanu uziemienia i jakości połączeń. To da się tylko zmierzyć.',
          'Prądów pulsujących, dokładnego progu wyłączenia typu B dla prądu stałego i typu F wyłączników różnicowoprądowych. Model rozróżnia tylko upływ przemienny i gładki stały.',
          'Miejsca w puszce, promieni gięcia, momentu dokręcenia i stopnia ochrony obudowy.',
          'Dokładnych opisów zacisków. Producenci oznaczają czujniki, automaty i łączniki krzyżowe po swojemu.',
        ],
      },
      {
        note: 'safety',
        text: 'Komunikat, że symulacja nie widzi błędów, dotyczy tylko rysunku. Nie jest odbiorem instalacji ani zgodą na jej włączenie.',
      },
      { h: 'Dane i prywatność', id: 'privacy' },
      {
        p: 'Obwody, postęp zadań i ustawienia zostają w Twojej przeglądarce. Link do obwodu niesie go w części adresu po znaku #, której przeglądarka nie wysyła na serwer. Strona nie ma statystyk, ciasteczek ani zewnętrznych skryptów.',
      },
    ],
  },
  en: {
    lead: 'Obwodnik does not compare your circuit with a model answer. It works out the voltage and current in every wire and then checks what the devices would do.',
    blocks: [
      { h: 'What happens after every wire', id: 'steps' },
      {
        steps: [
          'Every part turns into resistors and sources, and every wire into a very small resistor that depends on its size.',
          'The program sets up equations from Kirchhoff’s law and finds the voltage at each terminal.',
          'The devices react: a breaker to current, a residual-current device to a difference of currents, a relay to its coil voltage.',
          'If something changed, the calculation starts again until the circuit settles.',
          'A separate module looks for mistakes that work: missing PE, a switch in N, a wrong colour, a cable that is too thin.',
        ],
      },
      { h: 'Values used', id: 'values' },
      {
        table: {
          caption: 'Assumptions of the model, the same for every circuit',
          head: ['What', 'Value'],
          rows: [
            ['Supply voltage', `${MODEL.volts} V, in three phases 120 degrees apart`],
            ['Supply resistance', '0.3 Ω in the line and 0.1 Ω in the return'],
            ['Length of a wire', `${MODEL.wireMetres} m of copper until you set another`],
            [
              'B and C breakers on a short',
              'act at 5 and 10 times In, the upper limit of their band',
            ],
            [
              'A breaker on overload',
              `above 1.45 In it trips after ${MODEL.overloadSeconds} seconds; a real one may need an hour`,
            ],
            [
              'Motor protection switch',
              `trips at once from ${MODEL.motorInstantFactor} times the setting; in the model it trips after ${MODEL.overloadSeconds} seconds already above the setting itself and on phase loss, while the data sheet of a given device gives its real thresholds and times`,
            ],
            [
              'Residual-current device',
              'types AC, A and B, trips from 30 mA; type AC does not react to direct current and may not trip when any flows, type A tolerates smooth direct current up to 6 mA without losing sensitivity to alternating leaks, and type B also trips on smooth direct current from 30 mA in the model (a simplification, as the sources do not give the exact direct-current threshold) [^beama] [^hager]',
            ],
            ['A person touching a case', '1000 Ω to earth'],
          ],
        },
      },
      { h: 'What the simulation cannot show', id: 'limits' },
      {
        list: [
          'Reactance, starting currents, surges and interference. A motor and a transformer are plain loads here.',
          'Tripping times in milliseconds and selectivity: we only show which device is exceeded the most.',
          'The way cables are laid, temperature and grouping. The warning about size assumes a conduit on a wall.',
          'The fault loop of a real installation, the state of its earthing and the quality of its joints. Those can only be measured.',
          'Pulsating currents, the exact direct-current tripping threshold of type B, and type F residual-current devices. The model distinguishes only alternating and smooth direct leaks.',
          'Space in a box, bending radii, screw torque and the protection degree of a case.',
          'Exact terminal marks. Makers label sensors, timers and intermediate switches in their own ways.',
        ],
      },
      {
        note: 'safety',
        text: 'The message that the simulation sees no mistakes concerns the drawing only. It is not an acceptance of an installation or permission to switch it on.',
      },
      { h: 'Data and privacy', id: 'privacy' },
      {
        p: 'Circuits, task progress and settings stay in your browser. A link to a circuit carries it in the part of the address after the # sign, which a browser does not send to the server. The site has no statistics, cookies or outside scripts.',
      },
    ],
  },
};

export const ACCESSIBILITY: Record<Lang, Article> = {
  pl: {
    lead: 'Obwód da się tu połączyć myszą, palcem, klawiaturą albo z samej listy tekstowej. Każda z tych dróg daje ten sam wynik.',
    blocks: [
      { h: 'Klawiatura na planszy', id: 'keyboard' },
      {
        table: {
          caption: 'Skróty, gdy fokus jest na planszy',
          head: ['Klawisz', 'Co robi'],
          rows: [
            ['Strzałki w górę i w dół', 'poprzednia i następna część'],
            ['Strzałki w lewo i w prawo', 'zaciski wybranej części'],
            ['Enter lub spacja', 'na zacisku zaczyna i kończy przewód, na części ją przełącza'],
            ['Shift ze strzałką', 'przesuwa część'],
            ['Delete', 'usuwa zaznaczony przewód lub część'],
            ['Esc', 'anuluje zaczęty przewód'],
            ['Ctrl+Z, Ctrl+Shift+Z', 'cofa i ponawia'],
          ],
        },
      },
      { h: 'Bez patrzenia na rysunek', id: 'list' },
      {
        p: 'Zakładka Połączenia pokazuje obwód jako tekst: każdy przewód z końcami, kolorem i stanem, każdą część z przyciskami. Formularz na górze dodaje przewód z dwóch list. Zmiany są ogłaszane czytnikowi ekranu.',
      },
      { h: 'Nie tylko kolor', id: 'colour' },
      {
        list: [
          'Przewód pod napięciem ma obwódkę, a lista mówi o tym słowami.',
          'Lampa dostaje promienie, dźwignia zmienia położenie i literę, a ostrzeżenia mają różne kształty i nazwy.',
          'Ruch oznaczający przepływ prądu znika, gdy system prosi o mniej animacji.',
        ],
      },
      { h: 'Co zostało sprawdzone', id: 'tested' },
      {
        p: 'Celem jest poziom AA wytycznych WCAG 2.2. Strony przechodzą automatyczne testy axe w trybie dziennym i nocnym, na telefonie i na komputerze, a obsługę klawiaturą sprawdza osobny test w przeglądarce. Testy automatyczne nie wykrywają wszystkiego.',
      },
      { h: 'Czego jeszcze brakuje', id: 'missing' },
      {
        list: [
          'Strona nie była jeszcze badana z osobami, które na co dzień używają czytnika ekranu.',
          'Obrócenie części nie jest możliwe, więc przy dużych schematach przewody bywają długie.',
        ],
      },
      {
        p: 'Coś nie działa z Twoim czytnikiem, klawiaturą lub powiększeniem? Napisz w [zgłoszeniach na GitHubie](https://github.com/dawidolko/Obwodnik/issues).',
      },
    ],
  },
  en: {
    lead: 'A circuit can be wired here with a mouse, a finger, a keyboard or from the text list alone. Each way gives the same result.',
    blocks: [
      { h: 'Keyboard on the board', id: 'keyboard' },
      {
        table: {
          caption: 'Shortcuts while the board has focus',
          head: ['Key', 'What it does'],
          rows: [
            ['Up and down arrows', 'previous and next part'],
            ['Left and right arrows', 'terminals of the chosen part'],
            ['Enter or space', 'on a terminal starts and ends a wire, on a part switches it'],
            ['Shift with an arrow', 'moves the part'],
            ['Delete', 'removes the selected wire or part'],
            ['Esc', 'cancels a wire that was started'],
            ['Ctrl+Z, Ctrl+Shift+Z', 'undoes and redoes'],
          ],
        },
      },
      { h: 'Without looking at the drawing', id: 'list' },
      {
        p: 'The Connections tab shows the circuit as text: every wire with its ends, colour and state, every part with its buttons. A form at the top adds a wire from two lists. Changes are announced to a screen reader.',
      },
      { h: 'Not by colour alone', id: 'colour' },
      {
        list: [
          'A live wire has an outline, and the list says so in words.',
          'A lamp gets rays, a lever changes its position and letter, and warnings have different shapes and names.',
          'The movement that marks flowing current disappears when the system asks for less animation.',
        ],
      },
      { h: 'What has been tested', id: 'tested' },
      {
        p: 'The aim is level AA of WCAG 2.2. The pages pass automatic axe tests in the day and night themes, on a phone and on a computer, and a separate browser test checks keyboard use. Automatic tests do not find everything.',
      },
      { h: 'What is still missing', id: 'missing' },
      {
        list: [
          'The site has not yet been tested with people who use a screen reader every day.',
          'Parts cannot be rotated, so wires get long in large diagrams.',
        ],
      },
      {
        p: 'Something does not work with your screen reader, keyboard or magnifier? Write in the [issues on GitHub](https://github.com/dawidolko/Obwodnik/issues).',
      },
    ],
  },
};
