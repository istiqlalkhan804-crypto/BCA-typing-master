import { Course, TypingTestPassage } from '../types/typing';

export const COURSES: Course[] = [
  {
    id: 'fast-touch-typing',
    name: 'Fast Touch Typing Course',
    description: 'Complete 12-lesson touch typing curriculum from Home Row mastery to full keyboard fluency.',
    totalMinutes: 279, // 4:39 h matching screenshot
    lessons: [
      {
        number: 1,
        title: 'The Home Row',
        subLessons: [
          {
            id: 'ft-1-1',
            code: '1.1',
            title: 'Touch typing basics',
            durationLabel: '3 min.',
            defaultMinutes: 3,
            kind: 'info',
            slides: [
              {
                heading: 'Welcome to Touch Typing',
                body: 'Touch typing means typing smoothly using muscle memory without looking down at the keyboard. Every finger is responsible for its own set of keys.',
                highlights: [
                  'Rest your left fingers gently on A, S, D, F.',
                  'Rest your right fingers gently on J, K, L, ;.',
                  'Both thumbs hover lightly over the Spacebar.',
                  'Keep your wrists straight and elbows relaxed at your sides.'
                ],
                visualType: 'home-row',
              },
              {
                heading: 'Posture & Rhythm',
                body: 'Accuracy always comes before speed. Focus on hitting the correct key with the assigned finger, and return your finger to its home key after each stroke.',
                highlights: [
                  'Sit upright with your feet flat on the floor.',
                  'Keep your eyes on the screen, never on your hands.',
                  'Use the tactile bumps on F and J to find the home row without looking.'
                ],
                visualType: 'posture',
              },
            ],
          },
          {
            id: 'ft-1-2',
            code: '1.2',
            title: 'New keys: Home row',
            durationLabel: '3 - 5 min.',
            defaultMinutes: 5,
            kind: 'new-keys',
            targetKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'],
            sequenceGroups: [
              ['a', 'a', ' ', 's', 's', ' ', 'd', 'd', ' ', 'f', 'f', ' '],
              ['j', 'j', ' ', 'k', 'k', ' ', 'l', 'l', ' ', ';', ';', ' '],
              ['a', 's', ' ', 'd', 'f', ' ', 'j', 'k', ' ', 'l', ';', ' '],
              ['f', 'd', ' ', 's', 'a', ' ', 'j', 'k', ' ', 'l', ';', ' '],
              ['a', 's', 'd', 'f', ' ', 'j', 'k', 'l', ';', ' ', 'a', ' '],
            ],
          },
          {
            id: 'ft-1-3',
            code: '1.3',
            title: 'Understanding results',
            durationLabel: '3 min.',
            defaultMinutes: 3,
            kind: 'info',
            slides: [
              {
                heading: 'How Speed & Accuracy Are Measured',
                body: 'After every drill or test, BCA Typing Master evaluates your Gross Speed, Net Speed, and Accuracy percentage.',
                highlights: [
                  'Gross Speed (WPM): Total characters typed divided by 5, per minute.',
                  'Net Speed (WPM): Gross speed minus penalty for uncorrected errors.',
                  'Accuracy Target: Aim for 94%–98% accuracy before pushing for higher speed.',
                  'Problem Keys: Keys where you hesitate or mistype appear in Custom Review.'
                ],
                visualType: 'results-guide',
              },
            ],
          },
          {
            id: 'ft-1-4',
            code: '1.4',
            title: 'Key drill',
            durationLabel: '3 - 5 min.',
            defaultMinutes: 5,
            kind: 'key-drill',
            targetKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'],
            sequenceGroups: [
              ['a', 's', 'd', ' ', 'f', 'd', 's', ' ', 'j', 'k', 'l', ' '],
              ['a', 'a', ' ', 's', 's', ' ', 'd', 'd', ' ', 'f', 'f', ' '],
              ['f', 'j', ' ', 'd', 'k', ' ', 's', 'l', ' ', 'a', ';', ' '],
              ['j', 'k', 'l', ' ', 'k', 'j', 'f', ' ', 'd', 's', 'a', ' '],
              ['a', 'f', ' ', 's', 'd', ' ', 'j', ';', ' ', 'k', 'l', ' '],
            ],
          },
          {
            id: 'ft-1-5',
            code: '1.5',
            title: 'Tip: Typing tests (Online)',
            durationLabel: '',
            defaultMinutes: 2,
            kind: 'info',
            slides: [
              {
                heading: 'Getting the Most From Typing Tests',
                body: 'Use the Typing Test tab whenever you want to benchmark your real-world speed on continuous prose passages.',
                highlights: [
                  'Choose 1, 2, or 5 minute timed sessions.',
                  'Keep a steady rhythm—rushing causes clusters of mistakes.',
                  'Check your Statistics tab regularly to track weekly WPM gains.'
                ],
                visualType: 'test-tips',
              },
            ],
          },
          {
            id: 'ft-1-6',
            code: '1.6',
            title: 'Word drill',
            durationLabel: '3 - 5 min.',
            defaultMinutes: 5,
            kind: 'word-drill',
            targetKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'],
            words: [
              'as', 'sad', 'fad', 'lad', 'dad', 'ask', 'all', 'fall',
              'add', 'flask', 'salad', 'lass', 'alfalfa', 'jak', 'la', 'dash',
              'sad', 'lad', 'ask', 'all', 'dad', 'fall', 'flask', 'salad',
              'add', 'lass', 'fad', 'as', 'ask', 'all', 'sad', 'fall',
            ],
          },
          {
            id: 'ft-1-7',
            code: '1.7',
            title: 'Paragraph drill',
            durationLabel: '3 - 5 min.',
            defaultMinutes: 5,
            kind: 'paragraph-drill',
            targetKeys: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'],
            paragraph:
              'a sad lad asks dad; all fall; a lass adds a salad; ask a lad; dad falls; a flask; all lads ask dad; a sad lass falls; add a salad; ask dad; a lad falls; all salads;',
          },
        ],
      },
      {
        number: 2,
        title: 'Keys E and I',
        subLessons: [
          {
            id: 'ft-2-1',
            code: '2.1',
            title: 'New keys: E and I',
            durationLabel: '3 - 5 min.',
            defaultMinutes: 4,
            kind: 'new-keys',
            targetKeys: ['e', 'i'],
            sequenceGroups: [
              ['d', 'e', 'd', ' ', 'k', 'i', 'k', ' ', 'e', 'e', ' ', 'i', 'i', ' '],
              ['d', 'e', ' ', 'k', 'i', ' ', 's', 'e', ' ', 'l', 'i', ' '],
              ['f', 'e', ' ', 'j', 'i', ' ', 'e', 'i', ' ', 'i', 'e', ' '],
            ],
          },
          {
            id: 'ft-2-2',
            code: '2.2',
            title: 'Key drill',
            durationLabel: '3 - 5 min.',
            defaultMinutes: 4,
            kind: 'key-drill',
            sequenceGroups: [
              ['d', 'e', 'f', ' ', 'k', 'i', 'j', ' ', 's', 'e', 'a', ' '],
              ['l', 'i', 'k', ' ', 'e', 'd', 's', ' ', 'i', 'k', 'l', ' '],
              ['f', 'i', 'd', ' ', 'j', 'e', 'k', ' ', 'd', 'i', 'e', ' '],
            ],
          },
          {
            id: 'ft-2-3',
            code: '2.3',
            title: 'Word drill',
            durationLabel: '3 - 5 min.',
            defaultMinutes: 5,
            kind: 'word-drill',
            words: [
              'is', 'if', 'did', 'kid', 'lid', 'side', 'like', 'life',
              'desk', 'less', 'said', 'sail', 'fail', 'ideal', 'field', 'slide',
              'seek', 'feel', 'feed', 'file', 'isle', 'deli', 'laid', 'fled',
            ],
          },
          {
            id: 'ft-2-4',
            code: '2.4',
            title: 'Paragraph drill',
            durationLabel: '3 - 5 min.',
            defaultMinutes: 5,
            kind: 'paragraph-drill',
            paragraph:
              'a kid did like a desk; she said life is ideal; a sad lad feels safe inside a field; a sleek sled slides; did dad seek a file; like a leaf; all kids sail;',
          },
        ],
      },
      {
        number: 3,
        title: 'Keys R and U',
        subLessons: [
          {
            id: 'ft-3-1',
            code: '3.1',
            title: 'New keys: R and U',
            durationLabel: '3 - 5 min.',
            defaultMinutes: 4,
            kind: 'new-keys',
            targetKeys: ['r', 'u'],
            sequenceGroups: [
              ['f', 'r', 'f', ' ', 'j', 'u', 'j', ' ', 'r', 'r', ' ', 'u', 'u', ' '],
              ['f', 'r', ' ', 'j', 'u', ' ', 'r', 'u', ' ', 'u', 'r', ' '],
            ],
          },
          {
            id: 'ft-3-2',
            code: '3.2',
            title: 'Word drill',
            durationLabel: '3 - 5 min.',
            defaultMinutes: 5,
            kind: 'word-drill',
            words: [
              'red', 'fur', 'due', 'use', 'user', 'rule', 'read', 'fire',
              'sure', 'rural', 'fluid', 'ruler', 'raise', 'usual', 'radius', 'fair',
            ],
          },
          {
            id: 'ft-3-3',
            code: '3.3',
            title: 'Paragraph drill',
            durationLabel: '3 - 5 min.',
            defaultMinutes: 5,
            kind: 'paragraph-drill',
            paragraph:
              'our usual rule is fair; a red ruler laid near a dark desk; she reads a useful file; four kids run across a rural field; dark clouds rise far ahead;',
          },
        ],
      },
      {
        number: 4,
        title: 'Keys T and O',
        subLessons: [
          {
            id: 'ft-4-1',
            code: '4.1',
            title: 'New keys: T and O',
            durationLabel: '3 - 5 min.',
            defaultMinutes: 4,
            kind: 'new-keys',
            targetKeys: ['t', 'o'],
            sequenceGroups: [
              ['f', 't', 'f', ' ', 'l', 'o', 'l', ' ', 't', 't', ' ', 'o', 'o', ' '],
              ['t', 'o', ' ', 'o', 't', ' ', 'f', 't', ' ', 'l', 'o', ' '],
            ],
          },
          {
            id: 'ft-4-2',
            code: '4.2',
            title: 'Word drill',
            durationLabel: '3 - 5 min.',
            defaultMinutes: 5,
            kind: 'word-drill',
            words: [
              'to', 'it', 'of', 'for', 'out', 'tool', 'root', 'look',
              'took', 'fast', 'last', 'sort', 'told', 'float', 'store', 'forest',
            ],
          },
          {
            id: 'ft-4-3',
            code: '4.3',
            title: 'Paragraph drill',
            durationLabel: '3 - 5 min.',
            defaultMinutes: 5,
            kind: 'paragraph-drill',
            paragraph:
              'it is too late to look for a lost tool; our old oak tree stood tall outside; fast letters float to all floors; take a seat at our quiet desk;',
          },
        ],
      },
      {
        number: 5,
        title: 'Capital Letters & Period',
        subLessons: [
          {
            id: 'ft-5-1',
            code: '5.1',
            title: 'Using Shift keys & period',
            durationLabel: '3 - 5 min.',
            defaultMinutes: 4,
            kind: 'new-keys',
            targetKeys: ['A', 'S', 'D', 'J', 'K', '.'],
            sequenceGroups: [
              ['A', 's', ' ', 'D', 'f', ' ', 'J', 'k', ' ', 'L', '.', ' '],
              ['F', 'a', 's', 't', '.', ' ', 'T', 'o', 'o', 'l', '.', ' '],
            ],
          },
          {
            id: 'ft-5-2',
            code: '5.2',
            title: 'Sentence drill',
            durationLabel: '4 - 5 min.',
            defaultMinutes: 5,
            kind: 'paragraph-drill',
            paragraph:
              'Lisa took a fast train to Dallas. Fred likes to read old stories at dusk. Two seals slid off the flat rock. Do all tasks carefully.',
          },
        ],
      },
      {
        number: 6,
        title: 'Keys C and Comma',
        subLessons: [
          {
            id: 'ft-6-1',
            code: '6.1',
            title: 'New keys: C and ,',
            durationLabel: '3 - 5 min.',
            defaultMinutes: 4,
            kind: 'new-keys',
            targetKeys: ['c', ','],
            sequenceGroups: [
              ['d', 'c', 'd', ' ', 'k', ',', 'k', ' ', 'c', 'c', ' ', ',', ',', ' '],
              ['c', 'a', 't', ',', ' ', 'c', 'a', 'r', ',', ' ', 'c', 'o', 'd', ',', ' '],
            ],
          },
          {
            id: 'ft-6-2',
            code: '6.2',
            title: 'Word & sentence drill',
            durationLabel: '4 - 5 min.',
            defaultMinutes: 5,
            kind: 'paragraph-drill',
            paragraph:
              'Carl collected crisp apples, sweet pears, and fresh carrots. Local cooks slice cold lettuce, radishes, and celery for a classic salad.',
          },
        ],
      },
      {
        number: 7,
        title: 'Keys G, H and Apostrophe',
        subLessons: [
          {
            id: 'ft-7-1',
            code: '7.1',
            title: 'New keys: G, H and \'',
            durationLabel: '3 - 5 min.',
            defaultMinutes: 4,
            kind: 'new-keys',
            targetKeys: ['g', 'h', "'"],
            sequenceGroups: [
              ['f', 'g', 'f', ' ', 'j', 'h', 'j', ' ', ';', "'", ';', ' '],
              ['h', 'e', "'", 's', ' ', 'i', 't', "'", 's', ' ', 'g', 'o', ' '],
            ],
          },
          {
            id: 'ft-7-2',
            code: '7.2',
            title: 'Paragraph drill',
            durationLabel: '4 - 5 min.',
            defaultMinutes: 5,
            kind: 'paragraph-drill',
            paragraph:
              "Greg's flashlight glowed high through the dark hall. It's hard to catch a flight if the fog holds steady. Sarah's guitar hung near the hearth.",
          },
        ],
      },
      {
        number: 8,
        title: 'Keys V, N and Question Mark',
        subLessons: [
          {
            id: 'ft-8-1',
            code: '8.1',
            title: 'New keys: V, N and ?',
            durationLabel: '3 - 5 min.',
            defaultMinutes: 4,
            kind: 'new-keys',
            targetKeys: ['v', 'n', '?'],
            sequenceGroups: [
              ['f', 'v', 'f', ' ', 'j', 'n', 'j', ' ', ';', '?', ' '],
              ['v', 'a', 'n', '?', ' ', 'n', 'i', 'n', 'e', '?', ' '],
            ],
          },
          {
            id: 'ft-8-2',
            code: '8.2',
            title: 'Paragraph drill',
            durationLabel: '4 - 5 min.',
            defaultMinutes: 5,
            kind: 'paragraph-drill',
            paragraph:
              'Can Kevin drive seven vans over the narrow bridge? Never leave valuable notes unseen on a train. Have you visited the northern valley?',
          },
        ],
      },
      {
        number: 9,
        title: 'Keys W and M',
        subLessons: [
          {
            id: 'ft-9-1',
            code: '9.1',
            title: 'New keys: W and M',
            durationLabel: '3 - 5 min.',
            defaultMinutes: 4,
            kind: 'new-keys',
            targetKeys: ['w', 'm'],
            sequenceGroups: [
              ['s', 'w', 's', ' ', 'j', 'm', 'j', ' ', 'w', 'a', 'r', 'm', ' '],
            ],
          },
          {
            id: 'ft-9-2',
            code: '9.2',
            title: 'Paragraph drill',
            durationLabel: '4 - 5 min.',
            defaultMinutes: 5,
            kind: 'paragraph-drill',
            paragraph:
              'Warm summer winds moved swiftly across the calm meadow. William mailed twelve manual timers from the modern market on Monday morning.',
          },
        ],
      },
      {
        number: 10,
        title: 'Keys Q and P',
        subLessons: [
          {
            id: 'ft-10-1',
            code: '10.1',
            title: 'New keys: Q and P',
            durationLabel: '3 - 5 min.',
            defaultMinutes: 4,
            kind: 'new-keys',
            targetKeys: ['q', 'p'],
            sequenceGroups: [
              ['a', 'q', 'a', ' ', ';', 'p', ';', ' ', 'q', 'u', 'i', 'p', ' '],
            ],
          },
          {
            id: 'ft-10-2',
            code: '10.2',
            title: 'Paragraph drill',
            durationLabel: '4 - 5 min.',
            defaultMinutes: 5,
            kind: 'paragraph-drill',
            paragraph:
              'Quiet pupils quickly packed paper clips and purple pens. Please print a crisp copy of the quarterly report prior to noon.',
          },
        ],
      },
      {
        number: 11,
        title: 'Keys B and Y',
        subLessons: [
          {
            id: 'ft-11-1',
            code: '11.1',
            title: 'New keys: B and Y',
            durationLabel: '3 - 5 min.',
            defaultMinutes: 4,
            kind: 'new-keys',
            targetKeys: ['b', 'y'],
            sequenceGroups: [
              ['f', 'b', 'f', ' ', 'j', 'y', 'j', ' ', 'b', 'u', 'y', ' '],
            ],
          },
          {
            id: 'ft-11-2',
            code: '11.2',
            title: 'Paragraph drill',
            durationLabel: '4 - 5 min.',
            defaultMinutes: 5,
            kind: 'paragraph-drill',
            paragraph:
              'Bobby carefully balanced yellow berries beside a bright blue tray. Yesterday, joyful boys played near the shady bay by the bakery.',
          },
        ],
      },
      {
        number: 12,
        title: 'Keys Z, X and Final Review',
        subLessons: [
          {
            id: 'ft-12-1',
            code: '12.1',
            title: 'New keys: Z and X',
            durationLabel: '3 - 5 min.',
            defaultMinutes: 4,
            kind: 'new-keys',
            targetKeys: ['z', 'x'],
            sequenceGroups: [
              ['a', 'z', 'a', ' ', 's', 'x', 's', ' ', 'z', 'e', 'r', 'o', ' '],
            ],
          },
          {
            id: 'ft-12-2',
            code: '12.2',
            title: 'Full Alphabet Mastery',
            durationLabel: '5 min.',
            defaultMinutes: 5,
            kind: 'paragraph-drill',
            paragraph:
              'The quick brown fox jumps over a lazy dog near the quiet plaza. Six dozen jazz musicians examined complex bronze xylophones before zero hour.',
          },
        ],
      },
    ],
  },
  {
    id: 'speed-building',
    name: 'Speed Building Course',
    description: 'Targeted rhythm, bigrams, and common English word clusters to boost WPM from 30 to 80+.',
    totalMinutes: 120,
    lessons: [
      {
        number: 1,
        title: 'Common English Words',
        subLessons: [
          {
            id: 'sb-1-1',
            code: '1.1',
            title: 'Top 50 high-frequency words',
            durationLabel: '4 min.',
            defaultMinutes: 4,
            kind: 'word-drill',
            words: [
              'the', 'and', 'for', 'that', 'with', 'this', 'from', 'they',
              'have', 'which', 'would', 'there', 'their', 'about', 'could', 'other',
              'these', 'first', 'water', 'called', 'where', 'after', 'through', 'years',
            ],
          },
          {
            id: 'sb-1-2',
            code: '1.2',
            title: 'Rhythm paragraph sprint',
            durationLabel: '5 min.',
            defaultMinutes: 5,
            kind: 'paragraph-drill',
            paragraph:
              'Consistent daily practice builds smooth finger transitions between common letter pairs. Instead of rushing individual words, maintain a steady cadence across every sentence.',
          },
        ],
      },
      {
        number: 2,
        title: 'Left & Right Hand Alternation',
        subLessons: [
          {
            id: 'sb-2-1',
            code: '2.1',
            title: 'Alternating hand drills',
            durationLabel: '4 min.',
            defaultMinutes: 4,
            kind: 'word-drill',
            words: [
              'make', 'work', 'city', 'firm', 'form', 'hand', 'land', 'turn',
              'visual', 'social', 'island', 'signal', 'handle', 'formal', 'profit', 'ancient',
            ],
          },
        ],
      },
      {
        number: 3,
        title: 'Long Word Flow',
        subLessons: [
          {
            id: 'sb-3-1',
            code: '3.1',
            title: 'Multi-syllable fluency',
            durationLabel: '5 min.',
            defaultMinutes: 5,
            kind: 'paragraph-drill',
            paragraph:
              'Professional communication requires clear structure, accurate spelling, and effortless keyboard control. Mastering longer vocabulary eliminates hesitation during real-time writing.',
          },
        ],
      },
    ],
  },
  {
    id: 'numbers-symbols',
    name: 'Numbers & Special Marks',
    description: 'Master the top number row and essential punctuation symbols for coding, finance, and data entry.',
    totalMinutes: 90,
    lessons: [
      {
        number: 1,
        title: 'Top Row Digits 1–5',
        subLessons: [
          {
            id: 'ns-1-1',
            code: '1.1',
            title: 'New keys: 1, 2, 3, 4, 5',
            durationLabel: '4 min.',
            defaultMinutes: 4,
            kind: 'new-keys',
            targetKeys: ['1', '2', '3', '4', '5'],
            sequenceGroups: [
              ['1', '1', ' ', '2', '2', ' ', '3', '3', ' ', '4', '4', ' ', '5', '5', ' '],
              ['1', '2', '3', ' ', '4', '5', ' ', '2', '4', ' ', '1', '5', ' '],
            ],
          },
          {
            id: 'ns-1-2',
            code: '1.2',
            title: 'Mixed digit drill',
            durationLabel: '4 min.',
            defaultMinutes: 4,
            kind: 'paragraph-drill',
            paragraph:
              'Order 142 items on May 25, 2026. Check boxes 31, 45, and 52 before 3:15 PM.',
          },
        ],
      },
      {
        number: 2,
        title: 'Top Row Digits 6–0 & Symbols',
        subLessons: [
          {
            id: 'ns-2-1',
            code: '2.1',
            title: 'New keys: 6, 7, 8, 9, 0',
            durationLabel: '4 min.',
            defaultMinutes: 4,
            kind: 'new-keys',
            targetKeys: ['6', '7', '8', '9', '0'],
            sequenceGroups: [
              ['6', '6', ' ', '7', '7', ' ', '8', '8', ' ', '9', '9', ' ', '0', '0', ' '],
              ['6', '7', '8', ' ', '9', '0', ' ', '8', '0', ' ', '7', '9', ' '],
            ],
          },
          {
            id: 'ns-2-2',
            code: '2.2',
            title: 'Business & Code Marks',
            durationLabel: '5 min.',
            defaultMinutes: 5,
            kind: 'paragraph-drill',
            paragraph:
              'Invoice #4890 ($1,250.75) reflects a 15% discount. Email support@company.org or visit https://portal.net/id=89.',
          },
        ],
      },
    ],
  },
];

export const TYPING_TEST_PASSAGES: TypingTestPassage[] = [
  {
    id: 'aesop-fox',
    title: 'The Fox and the Grapes',
    category: 'Classic Fable',
    text:
      'One hot summer day, a fox was strolling through an orchard till he came to a bunch of grapes just ripening on a vine which had been trained over a lofty branch. "Just the thing to quench my thirst," said he. Drawing back a few paces, he took a run and a jump, and just missed the bunch. Turning round again with a one, two, three, he jumped up, but with no greater success. Again and again he tried after the tempting morsel, but at last had to give it up, and walked away with his nose in the air, saying: "I am sure they are sour."',
  },
  {
    id: 'touch-typing-history',
    title: 'Evolution of the Keyboard',
    category: 'Technology',
    text:
      'The standard QWERTY keyboard layout was designed in the 1870s by Christopher Latham Sholes for mechanical typewriters. Common letter pairs were separated on opposite sides of the keyboard so that metal typebars would not jam when typists worked rapidly. More than a century later, even though mechanical levers have vanished, touch typing remains one of the fastest and most reliable ways to turn thoughts into digital text.',
  },
  {
    id: 'ocean-currents',
    title: 'Ocean Currents & Climate',
    category: 'Nature & Science',
    text:
      'Deep beneath the surface of every ocean, vast rivers of cold and warm water circulate continuously around the planet. Driven by wind patterns, solar heating, and subtle differences in salt density, this global conveyor belt regulates coastal weather and sustains marine ecosystems from polar ice shelves to tropical coral reefs.',
  },
  {
    id: 'business-memo',
    title: 'Quarterly Operations Update',
    category: 'Business',
    text:
      'Thank you all for your steady focus throughout the third quarter. Customer response times improved by 18 percent after we streamlined our support desk workflow, and total delivery accuracy reached 99.4 percent across all regional hubs. Next week, department leads will review resource allocations for the upcoming spring release.',
  },
];

export const GAME_WORD_POOL = [
  'fast', 'type', 'home', 'keys', 'flow', 'blue', 'desk', 'word', 'play', 'time',
  'skill', 'learn', 'speed', 'focus', 'space', 'shift', 'enter', 'light', 'spark',
  'cloud', 'river', 'stone', 'frame', 'train', 'smart', 'clear', 'vivid', 'pulse',
  'swift', 'craft', 'trail', 'notes', 'sound', 'piano', 'apple', 'grape', 'lemon',
  'peach', 'ocean', 'forest', 'island', 'valley', 'planet', 'garden', 'bridge',
  'silver', 'golden', 'bright', 'steady', 'rhythm', 'sprint', 'master', 'window',
];
