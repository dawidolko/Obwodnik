/*
 * The last module: the exam, the certificate and the work that follows.
 */
import { type Module, q } from './types.ts';

export const TRADE: Module[] = [
  {
    id: 'trade',
    stage: 'work',
    title: ['Jak zostać elektrykiem', 'Becoming an electrician'],
    lead: [
      'Egzamin zawodowy, świadectwo kwalifikacyjne i to, co wolno po każdym z nich.',
      'The vocational exam, the qualification certificate and what each of them allows.',
    ],
    cover: 'stripper',
    steps: [
      {
        id: 'two-papers',
        title: ['Dwa różne papiery', 'Two different papers'],
        text: [
          'Egzamin zawodowy potwierdza, że umiesz. Świadectwo kwalifikacyjne pozwala pracować przy instalacjach. Wydaje je komisja powołana przez Prezesa URE, a ważne jest pięć lat. [^energyLaw]',
          'The vocational exam confirms that you know how. The qualification certificate lets you work on installations. A commission appointed by the Polish energy regulator issues it, for five years. [^energyLaw]',
        ],
        show: { photo: 'stripper' },
        ask: q(
          [
            'Masz dyplom technika sprzed roku i nic więcej. Czy możesz sam montować instalację?',
            'You have a technician’s diploma from last year and nothing else. May you install on your own?',
          ],
          [
            'Nie, potrzebne jest świadectwo',
            'No, a certificate is needed',
            'Tak. Dyplom i świadectwo to dwie różne rzeczy.',
            'Right. A diploma and a certificate are two things.',
          ],
          [
            'Tak, dyplom wystarczy',
            'Yes, the diploma is enough',
            'Dyplom potwierdza wiedzę, a uprawnienie daje komisja.',
            'The diploma proves knowledge. The commission gives the right to work.',
          ],
          [
            'Tak, przez pięć lat',
            'Yes, for five years',
            'Pięć lat dotyczy świadectwa, nie dyplomu.',
            'Five years is for the certificate, not the diploma.',
          ],
        ),
      },
      {
        id: 'exam',
        title: ['Egzamin ELE.02', 'The ELE.02 exam'],
        text: [
          'Część pisemna trwa 60 minut i ma 40 pytań, wystarczy połowa punktów. W praktycznej trzeba zebrać 75%. [^examRules] Tu liczy się czysta, bezpieczna robota, a nie tylko świecąca lampa.',
          'The written part takes 60 minutes and has 40 questions, and half the points are enough. The practical one needs 75%. [^examRules] Clean and safe work counts there, not only a lamp that lights.',
        ],
        show: { photo: 'mcbAbb' },
        facts: [
          [
            ['50%', '50%'],
            ['część pisemna', 'written part'],
          ],
          [
            ['75%', '75%'],
            ['część praktyczna', 'practical part'],
          ],
        ],
        ask: q(
          [
            'Ile dobrych odpowiedzi wystarczy w części pisemnej?',
            'How many right answers are enough in the written part?',
          ],
          ['20', '20', 'Tak. To 50% z 40 pytań.', 'Yes. That is 50% of 40 questions.'],
          ['30', '30', '75% dotyczy części praktycznej.', '75% is for the practical part.'],
          [
            '40',
            '40',
            'Komplet nie jest potrzebny, choć zawsze cieszy.',
            'All of them are not needed, nice as it is.',
          ],
        ),
      },
      {
        id: 'e-and-d',
        title: ['E i D', 'E and D'],
        text: [
          'E pozwala wykonywać pracę: obsługę, montaż, naprawy i pomiary. D to dozór, czyli kierowanie pracą innych i odpowiedzialność za nią. Instalacje do 1 kV są w grupie 1, punkt 2. [^qualifications]',
          'E lets you do the work: operating, installing, repairing and measuring. D is supervision, so directing the work of others and answering for it. Installations up to 1 kV are group 1, item 2. [^qualifications]',
        ],
        show: { photo: 'clampMeter' },
        ask: q(
          [
            'Chcesz mierzyć instalacje w mieszkaniach. Od czego zaczynasz?',
            'You want to measure installations in flats. Where do you start?',
          ],
          [
            'Od E w grupie 1, z pomiarami',
            'With E in group 1, with measurements',
            'Tak. Zakres pomiarów wpisuje się do wniosku.',
            'Yes. Measurements go into the application.',
          ],
          [
            'Od D',
            'With D',
            'D to dozór, sama praca należy do E.',
            'D is supervision, the work itself belongs to E.',
          ],
          [
            'Od grupy 3',
            'With group 3',
            'Grupa 3 to urządzenia gazowe.',
            'Group 3 is gas equipment.',
          ],
        ),
      },
      {
        id: 'commission',
        title: ['Przed komisją', 'Before the commission'],
        text: [
          'Egzamin jest ustny, przed co najmniej trzema osobami, może być zdalny. Termin poznasz co najmniej 14 dni wcześniej. Opłata to 10% płacy minimalnej. [^qualifications] Od stycznia 2027 to 495 zł. [^wage]',
          'The exam is oral, before at least three people, and may be remote. You learn the date at least 14 days ahead. The fee is 10% of the minimum wage. [^qualifications] From January 2027 that is 495 zł. [^wage]',
        ],
        show: { photo: 'continuity' },
        facts: [
          [
            ['495 zł', '495 zł'],
            ['opłata od stycznia 2027', 'the fee from January 2027'],
          ],
          [
            ['5 lat', '5 years'],
            ['ważność świadectwa', 'the certificate is valid'],
          ],
        ],
        ask: q(
          ['O co komisja może pytać?', 'What may the commission ask about?'],
          [
            'O zakres wpisany w rozporządzeniu',
            'The scope written in the regulation',
            'Tak. Znajdziesz go w § 6, warto go przeczytać.',
            'Yes. It is in § 6 and worth reading.',
          ],
          [
            'Tylko o wzory',
            'Only formulas',
            'Pyta też o bezpieczeństwo, pierwszą pomoc i zasady pracy.',
            'It also asks about safety, first aid and ways of working.',
          ],
          [
            'O cokolwiek',
            'Anything at all',
            'Zakres jest zapisany, więc da się przygotować.',
            'The scope is written down, so you can prepare.',
          ],
        ),
      },
      {
        id: 'without',
        title: ['Co wolno bez papierów', 'What needs no papers'],
        text: [
          'Świadectwo nie jest potrzebne do samej obsługi urządzeń do 1 kV i do 20 kW, jeśli instrukcja mówi, jak ich używać. Montaż, naprawy i pomiary to już co innego. [^qualifications]',
          'No certificate is needed merely to operate devices up to 1 kV and up to 20 kW, if the manual says how. Installing, repairing and measuring are another matter. [^qualifications]',
        ],
        show: { photo: 'switchAbb' },
        ask: q(
          ['Które z tych zadań wymaga świadectwa?', 'Which of these needs a certificate?'],
          [
            'Wymiana gniazda w ścianie',
            'Replacing a wall socket',
            'Tak. To montaż przy instalacji.',
            'Yes. That is work on the installation.',
          ],
          [
            'Włączenie bojlera',
            'Switching on a water heater',
            'To zwykła obsługa według instrukcji.',
            'That is ordinary use as the manual says.',
          ],
          [
            'Naciśnięcie TEST na różnicówce',
            'Pressing TEST on an RCD',
            'Do tego producent zachęca każdego użytkownika.',
            'The maker asks every user to do that.',
          ],
        ),
      },
      {
        id: 'five-years',
        title: ['Klient, który wraca co pięć lat', 'The client who returns every five years'],
        text: [
          'Instalację w budynku sprawdza się co najmniej raz na pięć lat: połączenia, osprzęt, zabezpieczenia, izolację i uziemienia. Kończy się to protokołem: data, kto sprawdzał, co znalazł, co zaleca. [^buildingLaw]',
          'The installation of a building is checked at least every five years: joints, accessories, protection, insulation and earthing. It ends with a report: the date, who checked, what was found, what is advised. [^buildingLaw]',
        ],
        show: { photo: 'meterFloor' },
        ask: q(
          ['Co jest wynikiem przeglądu?', 'What is the outcome of a check?'],
          [
            'Protokół z ustaleniami i zaleceniami',
            'A report with findings and advice',
            'Tak. Bez niego nie wiadomo, co i kiedy sprawdzono.',
            'Yes. Without it nobody knows what was checked and when.',
          ],
          [
            'Naklejka na drzwiczkach',
            'A sticker on the door',
            'Naklejka może przypominać, ale nie jest dowodem.',
            'A sticker may remind, but it proves nothing.',
          ],
          [
            'Ustne zapewnienie',
            'A spoken assurance',
            'Ustaleń nie da się potem sprawdzić.',
            'Findings could not be checked later.',
          ],
        ),
      },
    ],
    tasks: ['examStairs', 'examTimer', 'examMotor'],
    tools: ['exam', 'documents', 'questions'],
    read: ['measurements', 'tools'],
  },
];
