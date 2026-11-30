/* ==========================================================================
   Curated Educational & Game Content for Ages 7–11 (Explorer 7–8 | Challenger 9–11)
   ========================================================================== */
(function () {
  const WORD_MYSTERIES = [
    // Christmas — Explorer (Ages 7–8)
    { season: 'christmas', tier: 'explorer', cat: 'North Pole Team', word: 'SLEIGH', clue: 'Santa glides across snowy rooftops in this wooden flyer.' },
    { season: 'christmas', tier: 'explorer', cat: 'Winter Clothing', word: 'MITTEN', clue: 'A cozy wool hand-warmer with one spot for your thumb and one for four fingers.' },
    { season: 'christmas', tier: 'explorer', cat: 'Sweet Treats', word: 'COOKIE', clue: 'A baked treat often shaped like a star or bell and left out on Christmas Eve.' },
    { season: 'christmas', tier: 'explorer', cat: 'Decorations', word: 'TINSEL', clue: 'Shiny silver or gold strands draped over holiday tree branches.' },
    { season: 'christmas', tier: 'explorer', cat: 'Winter Fun', word: 'ICICLE', clue: 'A pointy spike of frozen water hanging from the edge of a roof.' },
    { season: 'christmas', tier: 'explorer', cat: 'Holiday Sounds', word: 'JINGLE', clue: 'The cheerful ringing sound tiny brass sleigh bells make.' },
    { season: 'christmas', tier: 'explorer', cat: 'Cozy Home', word: 'CHIMNEY', clue: 'A brick tower on top of a house where fireplace smoke rises.' },
    { season: 'christmas', tier: 'explorer', cat: 'Tree Topper', word: 'RIBBON', clue: 'A silky strip tied into a big bow on top of a wrapped present.' },
    { season: 'christmas', tier: 'explorer', cat: 'Arctic Animals', word: 'PENGUIN', clue: 'A tuxedo-colored bird that waddles on ice and swims like a torpedo.' },
    { season: 'christmas', tier: 'explorer', cat: 'Warm Drinks', word: 'COCOA', clue: 'A steaming chocolate drink topped with fluffy mini marshmallows.' },
    { season: 'christmas', tier: 'explorer', cat: 'Decorations', word: 'WREATH', clue: 'A circle of pine branches and red berries hung on the front door.' },
    { season: 'christmas', tier: 'explorer', cat: 'North Pole', word: 'CAROL', clue: 'A joyful holiday song sung together with family and friends.' },

    // Christmas — Challenger (Ages 9–11)
    { season: 'christmas', tier: 'challenger', cat: 'Winter Weather', word: 'BLIZZARD', clue: 'A fierce snowstorm with howling winds and near-zero visibility.' },
    { season: 'christmas', tier: 'challenger', cat: 'Holiday Bakery', word: 'CINNAMON', clue: 'A warm, fragrant tree-bark spice rolled into holiday buns and cider.' },
    { season: 'christmas', tier: 'challenger', cat: 'Botanical', word: 'EVERGREEN', clue: 'A pine, fir, or spruce tree that keeps its needles all winter long.' },
    { season: 'christmas', tier: 'challenger', cat: 'Character Trait', word: 'GENEROUS', clue: 'Sharing gladly and giving thoughtfully without expecting anything back.' },
    { season: 'christmas', tier: 'challenger', cat: 'North Pole Herd', word: 'REINDEER', clue: 'Antlered tundra travelers famous for pulling a certain flying sleigh.' },
    { season: 'christmas', tier: 'challenger', cat: 'Decorations', word: 'ORNAMENT', clue: 'A delicate glass or wooden keepsake hung carefully on a holiday branch.' },
    { season: 'christmas', tier: 'challenger', cat: 'Classic Ballet', word: 'NUTCRACKER', clue: 'A painted wooden toy soldier designed to crack hard walnut shells.' },
    { season: 'christmas', tier: 'challenger', cat: 'Winter Science', word: 'HIBERNATE', clue: 'To sleep deeply inside a cozy den throughout the coldest winter months.' },
    { season: 'christmas', tier: 'challenger', cat: 'Mountain Snow', word: 'AVALANCHE', clue: 'A sudden, roaring rush of snow tumbling rapidly down a mountainside.' },
    { season: 'christmas', tier: 'challenger', cat: 'Sweet Workshop', word: 'PEPPERMINT', clue: 'The cool, refreshing flavor inside red-and-white striped candy canes.' },
    { season: 'christmas', tier: 'challenger', cat: 'Fireplace', word: 'STOCKING', clue: 'An oversized wool sock hung by the mantel for small surprises.' },
    { season: 'christmas', tier: 'challenger', cat: 'Snow Craft', word: 'TOBOGGAN', clue: 'A long wooden sled that curves upward at the front for zooming down hills.' },

    // New Year's — Explorer (Ages 7–8)
    { season: 'newyear', tier: 'explorer', cat: 'Sky Show', word: 'ROCKET', clue: 'It zooms high into the dark sky before bursting into bright colors.' },
    { season: 'newyear', tier: 'explorer', cat: 'Party Time', word: 'BALLOON', clue: 'A colorful floating sphere filled with air or helium for celebrations.' },
    { season: 'newyear', tier: 'explorer', cat: 'Big Moment', word: 'TWELVE', clue: 'Both clock hands point straight up to this number when the New Year begins!' },
    { season: 'newyear', tier: 'explorer', cat: 'Bright Lights', word: 'SPARKLE', clue: 'To shine with tiny, dancing flashes of golden light.' },
    { season: 'newyear', tier: 'explorer', cat: 'Celebration', word: 'PARADE', clue: 'Marching bands, floats, and dancers moving cheerfully down a street.' },
    { season: 'newyear', tier: 'explorer', cat: 'Fresh Start', word: 'FUTURE', clue: 'The exciting time ahead of us that has not happened yet.' },
    { season: 'newyear', tier: 'explorer', cat: 'Months', word: 'JANUARY', clue: 'The very first month on a brand-new calendar.' },
    { season: 'newyear', tier: 'explorer', cat: 'Party Gear', word: 'BANNER', clue: 'A long painted sign stretched across a room saying Happy New Year!' },
    { season: 'newyear', tier: 'explorer', cat: 'Night Sky', word: 'LANTERN', clue: 'A glowing lamp carried by hand or floated gently at dusk.' },
    { season: 'newyear', tier: 'explorer', cat: 'Music', word: 'CHEERS', clue: 'Happy shouts of hooray shared with friends when the clock strikes twelve.' },

    // New Year's — Challenger (Ages 9–11)
    { season: 'newyear', tier: 'challenger', cat: 'New Goals', word: 'RESOLUTION', clue: 'A personal promise to learn a skill or build a great habit in the new year.' },
    { season: 'newyear', tier: 'challenger', cat: 'Final Seconds', word: 'COUNTDOWN', clue: 'Chanting backward ten, nine, eight... right down to zero!' },
    { season: 'newyear', tier: 'challenger', cat: 'Party Shower', word: 'CONFETTI', clue: 'Thousands of tiny colorful paper bits tossed into the air during a celebration.' },
    { season: 'newyear', tier: 'challenger', cat: 'Clockwork', word: 'MIDNIGHT', clue: 'The exact instant one day ends at 12:00 AM and the next day begins.' },
    { season: 'newyear', tier: 'challenger', cat: 'Sky Spectacle', word: 'FIREWORKS', clue: 'Dazzling bursts of gold, teal, and coral light booming across the night sky.' },
    { season: 'newyear', tier: 'challenger', cat: 'Timekeeping', word: 'CALENDAR', clue: 'A chart of twelve months, weeks, and days tracking an entire year.' },
    { season: 'newyear', tier: 'challenger', cat: 'Joyful Mood', word: 'CELEBRATE', clue: 'To honor a special occasion with music, games, and laughter.' },
    { season: 'newyear', tier: 'challenger', cat: 'Character Trait', word: 'OPTIMISM', clue: 'Hopeful confidence that wonderful things lie ahead.' },
    { season: 'newyear', tier: 'challenger', cat: 'Milestones', word: 'TRADITION', clue: 'A special custom passed down and repeated by families year after year.' },
    { season: 'newyear', tier: 'challenger', cat: 'Adventure', word: 'DISCOVERY', clue: 'Finding or learning something brand-new for the very first time.' }
  ];

  const DETECTIVE_STORIES = [
    {
      id: 'xmas_1',
      season: 'christmas',
      tier: 'explorer',
      icon: '🍪',
      title: 'Case #1: The Vanishing Gingerbread Roof',
      story: [
        'Chief Baker Pippa set her prize gingerbread cottage on the cooling table at four o\'clock.',
        'When she returned ten minutes later, the entire frosted shingle roof had disappeared!',
        '{Three suspects were inside the warm kitchen}: Barnaby the Badger, Nutmeg the Squirrel, and Dash the Husky pup.',
        'Barnaby was busy sweeping flour near the pantry, and {his paws were completely dry and dusty white}.',
        'Dash was fast asleep in his basket, snoring softly beneath a plaid blanket.',
        'Meanwhile, Nutmeg sat perched on the top shelf, giggling while {sticky royal-blue icing clung to the tip of his bushy tail}—the exact shade Pippa piped onto the cottage roof!'
      ],
      questions: [
        {
          q: 'Who secretly nibbled the gingerbread roof?',
          options: ['Barnaby the Badger', 'Nutmeg the Squirrel', 'Dash the Husky pup'],
          answer: 1
        },
        {
          q: 'Which clue proved Barnaby did NOT touch the sticky roof?',
          options: ['He was snoring under a blanket', 'His paws were dry and dusty with white flour', 'He disliked sweet frosting'],
          answer: 1
        },
        {
          q: 'In the story, Nutmeg was "perched" on the top shelf. What does "perched" mean?',
          options: ['Resting or sitting high up on a narrow spot', 'Running around in circles', 'Hiding underneath a rug'],
          answer: 0
        }
      ]
    },
    {
      id: 'xmas_2',
      season: 'christmas',
      tier: 'explorer',
      icon: '🛷',
      title: 'Case #2: The Mixed-Up Sleigh Sack',
      story: [
        'Two identical red velvet sacks sat beside the loading ramp in Sector B.',
        'One sack held wooden train sets for Maple Street, while {the other held brass telescopes for Pine Ridge}.',
        'Before Elf Milo could tie the labels on, a gust of snowy wind blew both tags across the floor!',
        'Milo refused to rip open the gift wrap, so he {lifted each sack and listened carefully}.',
        'Sack Left felt light and made a rhythmic clack-clack of carved wooden wheels.',
        '{Sack Right felt noticeably heavier and gave a soft metallic clink} whenever Milo tilted it.'
      ],
      questions: [
        {
          q: 'Which label belongs on Sack Right?',
          options: ['Maple Street (Wooden Trains)', 'Pine Ridge (Brass Telescopes)', 'North Pole Kitchen'],
          answer: 1
        },
        {
          q: 'How did Milo solve the mix-up without unwrapping any gifts?',
          options: ['He x-rayed the velvet bags', 'He compared their weight and listened to the sounds inside', 'He asked the reindeer to sniff them'],
          answer: 1
        },
        {
          q: 'What does "identical" mean in the first sentence?',
          options: ['Looking completely alike', 'Covered in bright stripes', 'Torn at the corners'],
          answer: 0
        }
      ]
    },
    {
      id: 'xmas_3',
      season: 'christmas',
      tier: 'challenger',
      icon: '🧭',
      title: 'Case #3: Mystery of theSilent Sleigh Bell',
      story: [
        'Every December 23rd, Head Tuner Clara tests the Lead Harness Bell so its chime can echo through thick winter clouds.',
        'At dusk, Clara tapped the silver bell—but instead of a clear ring, {it produced a dull, muffled thud}!',
        'Apprentice Toby worried the silver had cracked in the freezing air, yet {Clara inspected the rim under a magnifying lens and found zero fractures}.',
        'Next, Clara noticed {tiny cedar wood shavings sprinkled directly beneath the harness rack} and a warm draft drifting from the rafters above.',
        'Peeking inside the upside-down bell cup, Clara smiled: a sleepy dormouse had tucked a cozy nest of cedar curls tight around the brass clapper!'
      ],
      questions: [
        {
          q: 'Why did the Lead Harness Bell make a dull thud instead of ringing?',
          options: ['The freezing air cracked the silver rim', 'Someone swapped it for a lead bell', 'A dormouse\'s cedar nest pressed against the clapper so it couldn\'t vibrate'],
          answer: 2
        },
        {
          q: 'Which detail gave Clara her biggest clue before looking inside the bell?',
          options: ['Cedar wood shavings right underneath the harness rack', 'Tracks in the outdoor snow', 'A missing hammer on her workbench'],
          answer: 0
        },
        {
          q: 'Clara found "zero fractures" on the bell. What is a "fracture"?',
          options: ['A layer of polish', 'A crack or break', 'A musical note'],
          answer: 1
        }
      ]
    },
    {
      id: 'xmas_4',
      season: 'christmas',
      tier: 'challenger',
      icon: '🦌',
      title: 'Case #4: The Northern Lights Shortcut',
      story: [
        'Navigator Astrid needed to fly emergency cocoa supplies to Frostberry Outpost before moonrise.',
        'Three canyon routes appeared on her star chart: Echo Gorge, Crystal Pass, and Whispering Pines.',
        'Weather beacons reported {forty-knot headwinds roaring straight through Echo Gorge}, which would slow the sled by an hour.',
        'Crystal Pass had calm air, {but yesterday\'s noon thaw had left slushy puddles across its low bridge}—unsafe for heavy runners.',
        'Whispering Pines was two miles longer than Crystal Pass, yet {its high ridge stayed crisp, frozen, and sheltered by tall spruces} with a gentle tailwind pushing north.'
      ],
      questions: [
        {
          q: 'Which route should Navigator Astrid choose to arrive safely on time?',
          options: ['Echo Gorge', 'Crystal Pass', 'Whispering Pines'],
          answer: 2
        },
        {
          q: 'Even though Whispering Pines is two miles longer, why will Astrid still make great time?',
          options: ['It goes steeply downhill the whole way', 'Tall spruces block crosswinds and a tailwind pushes her sled north', 'There are rocket boosters on the bridge'],
          answer: 1
        },
        {
          q: 'What is a "headwind" as described in Echo Gorge?',
          options: ['Wind blowing directly against the direction you are traveling', 'A warm breeze from behind', 'A spinning snow whirlpool'],
          answer: 0
        }
      ]
    },
    {
      id: 'ny_1',
      season: 'newyear',
      tier: 'explorer',
      icon: '🕰️',
      title: 'Case #5: Five Minutes Slow at Starlight Tower',
      story: [
        'Mayor Maple looked up at Starlight Tower at 11:40 PM and gasped—{the giant golden minute hand was running five minutes slow}!',
        'If Junior Engineer Maya didn\'t find the cause fast, the town would cheer five minutes after midnight.',
        'Maya climbed the spiral stairs with her flashlight and checked the brass pendulum first; {it swung smoothly with no dust in the gears}.',
        'Then she shone her beam outside through the clockface window.',
        '{Three plump snow pigeons were huddled together right on the tip of the heavy minute hand}, warming their toes next to the glowing twelve!'
      ],
      questions: [
        {
          q: 'What was slowing down the giant minute hand?',
          options: ['Rusty gears inside the tower', 'Three snow pigeons resting on the minute hand', 'The battery ran out of power'],
          answer: 1
        },
        {
          q: 'What did Maya check first when she climbed the tower?',
          options: ['The rooftop flagpole', 'The brass pendulum and gears', 'The mayor\'s pocket watch'],
          answer: 1
        },
        {
          q: 'The birds were "huddled" together. What does "huddled" mean?',
          options: ['Crowded closely together for warmth', 'Flying high in V-formation', 'Pecking loudly at glass'],
          answer: 0
        }
      ]
    },
    {
      id: 'ny_2',
      season: 'newyear',
      tier: 'explorer',
      icon: '🎊',
      title: 'Case #6: The Secret Resolution Envelope',
      story: [
        'Four cousins—Sam, Priya, Owen, and Tess—slipped unsigned New Year Resolution cards into a golden bowl.',
        'Leo drew a card reading: {"I will learn to juggle three oranges and bake sourdough bread!"}',
        'Leo played detective: Sam is allergic to citrus fruit, so {he never touches oranges}.',
        'Tess already won the school talent show last spring {by juggling four bowling pins blindfolded}!',
        'Owen whispered that his card was about swimming laps, while {Priya had been practicing flour measurements and tossing tennis balls all morning}.'
      ],
      questions: [
        {
          q: 'Who wrote the juggling-and-bread resolution card?',
          options: ['Sam', 'Tess', 'Priya'],
          answer: 2
        },
        {
          q: 'Why couldn\'t Tess be the author of "learn to juggle three oranges"?',
          options: ['She already knows how to juggle four pins blindfolded!', 'She dislikes sourdough bread', 'She wasn\'t at the party'],
          answer: 0
        },
        {
          q: 'What does an "unsigned" card mean?',
          options: ['Written in invisible ink', 'No name was written at the bottom', 'Folded into a paper airplane'],
          answer: 1
        }
      ]
    },
    {
      id: 'ny_3',
      season: 'newyear',
      tier: 'challenger',
      icon: '🎆',
      title: 'Case #7: The Teal Firework Switcheroo',
      story: [
        'Pyrotechnic Director Chen arranged four launch tubes in exact finale order: Gold Willow, Coral Ring, Starlight Teal, and Double Crown.',
        'At 11:50 PM, rain tarps were pulled off and Chen noticed {two crate lids had been swapped by mistake}!',
        'According to her safety log, {Gold Willow always sits in Tube 1 on the far west end}, and its seal was still untouched.',
        'Tube 4 on the far east must hold the heaviest shell—{weighing twelve pounds—and Tube 4\'s scale clearly read twelve pounds}.',
        'However, Tube 2\'s manifest called for crisp copper salts that burn coral-red, yet {its chemical tag read "Barium-Copper Teal Blend."}'
      ],
      questions: [
        {
          q: 'Which two tubes accidentally had their shells swapped?',
          options: ['Tube 1 and Tube 4', 'Tube 2 and Tube 3', 'Tube 3 and Tube 4'],
          answer: 1
        },
        {
          q: 'How did Director Chen confirm Tube 4 still held Double Crown?',
          options: ['Its scale read twelve pounds, matching the heaviest finale shell', 'It was painted bright gold', 'She launched a test spark'],
          answer: 0
        },
        {
          q: 'In the story, Chen checked the "manifest." What is a manifest?',
          options: ['A protective rain cover', 'An official list showing what cargo or items belong where', 'A long fuse wire'],
          answer: 1
        }
      ]
    },
    {
      id: 'ny_4',
      season: 'newyear',
      tier: 'challenger',
      icon: '🔭',
      title: 'Case #8: Comet Watch on New Year\'s Eve',
      story: [
        'Astronomy Club members Mia, Devon, and Eli hiked up Pinecrest Hill to photograph a rare green comet passing at 11:55 PM.',
        'Bright town streetlights glowed from the south valley, {washing out faint stars in the southern sky}.',
        'Tall evergreens blocked the western horizon below thirty degrees, while {a thin bank of lake fog drifted across the low eastern meadow}.',
        'Checking her star wheel, Mia grinned: {the comet would streak forty-five degrees high beside Polaris, the North Star}—where the air above the frozen ridge was crystal clear and pitch-dark!'
      ],
      questions: [
        {
          q: 'Which direction should the club point their telescope to photograph the comet clearly?',
          options: ['South toward the valley', 'North high above the frozen ridge', 'Low toward the eastern meadow'],
          answer: 1
        },
        {
          q: 'Why was the southern sky a poor place to spot faint stars?',
          options: ['Bright streetlights from the valley washed out dim starlight', 'Tall trees blocked the view', 'The moon was eclipsing the sun'],
          answer: 0
        },
        {
          q: 'What is the "horizon" mentioned in the passage?',
          options: ['The lens cap of a camera', 'The line where the earth or hills appear to meet the sky', 'A constellation shaped like a bear'],
          answer: 1
        }
      ]
    }
  ];

  // Pre-verified Number Alchemy Puzzles (Explorer: 7-8 | Challenger: 9-11)
  const ALCHEMY_PUZZLES = [
    // Explorer (Make 12, 15, 16, 18, 20)
    { tier: 'explorer', target: 12, nums: [3, 4, 2, 2], hint: 'Try 2 - 2 = 0, then 3 × 4 = 12!' },
    { tier: 'explorer', target: 12, nums: [5, 5, 4, 2], hint: 'Try 5 + 5 = 10, and 4 - 2 = 2!' },
    { tier: 'explorer', target: 12, nums: [6, 3, 2, 1], hint: 'Try 2 + 1 = 3, then 6 + 3 + 3 = 12!' },
    { tier: 'explorer', target: 15, nums: [6, 4, 3, 2], hint: 'Try 6 + 4 = 10, and 3 + 2 = 5!' },
    { tier: 'explorer', target: 15, nums: [5, 2, 2, 1], hint: 'Try 2 + 2 - 1 = 3, then 5 × 3 = 15!' },
    { tier: 'explorer', target: 16, nums: [4, 3, 2, 1], hint: 'Try 3 + 1 = 4, or 4 × (2 + 3 - 1)!' },
    { tier: 'explorer', target: 18, nums: [6, 5, 4, 3], hint: 'Try 6 + 5 + 4 + 3 = 18!' },
    { tier: 'explorer', target: 20, nums: [5, 3, 2, 1], hint: 'Try 3 + 2 - 1 = 4, then 5 × 4 = 20!' },
    { tier: 'explorer', target: 12, nums: [8, 6, 4, 2], hint: 'Try 8 + 6 = 14, and 4 - 2 = 2, then 14 - 2!' },
    { tier: 'explorer', target: 15, nums: [9, 4, 3, 1], hint: 'Try 9 + 4 + 3 - 1 = 15!' },
    { tier: 'explorer', target: 16, nums: [8, 5, 4, 1], hint: 'Try 5 - 4 + 1 = 2, then 8 × 2 = 16!' },
    { tier: 'explorer', target: 20, nums: [10, 6, 5, 1], hint: 'Try 6 - 5 + 1 = 2, then 10 × 2 = 20!' },

    // Challenger (Classic Make 24 & Make 36!)
    { tier: 'challenger', target: 24, nums: [6, 4, 3, 2], hint: 'First try 3 − 2 = 1, then multiply 6 × 4 × 1!' },
    { tier: 'challenger', target: 24, nums: [7, 5, 3, 1], hint: 'Try 7 + 5 = 12, and 3 − 1 = 2, then 12 × 2!' },
    { tier: 'challenger', target: 24, nums: [8, 6, 4, 2], hint: 'Try 8 × 4 = 32, then subtract 6 and 2!' },
    { tier: 'challenger', target: 24, nums: [5, 5, 4, 2], hint: 'Try 5 + 5 = 10, multiply by 2 to get 20, then + 4!' },
    { tier: 'challenger', target: 24, nums: [9, 8, 4, 1], hint: 'Try 8 × 4 = 32, then − 9 + 1 = 24!' },
    { tier: 'challenger', target: 24, nums: [6, 6, 5, 1], hint: 'Try 6 × 5 = 30, and 6 × 1 = 6, then 30 − 6!' },
    { tier: 'challenger', target: 24, nums: [10, 4, 3, 2], hint: 'Try 10 × 3 = 30, then subtract 4 and 2!' },
    { tier: 'challenger', target: 24, nums: [9, 6, 4, 2], hint: 'Try 9 − 6 = 3, then 3 × 4 × 2 = 24!' },
    { tier: 'challenger', target: 24, nums: [8, 7, 3, 1], hint: 'Try 7 − 3 − 1 = 3, then 8 × 3 = 24!' },
    { tier: 'challenger', target: 24, nums: [12, 6, 4, 2], hint: 'Try adding all four together: 12 + 6 + 4 + 2!' },
    { tier: 'challenger', target: 36, nums: [9, 6, 3, 2], hint: 'Try 6 ÷ 3 = 2, then 9 × 2 × 2 = 36!' },
    { tier: 'challenger', target: 36, nums: [8, 5, 4, 1], hint: 'Try 8 × 5 = 40, and 4 × 1 = 4, then 40 − 4 = 36!' }
  ];


  const WORD_HUNT_BOARDS = [
    { season: 'christmas', bonus: 'SNOWMAN', hint: 'Chilly friend made of three snowballs', grid: 'RWMATONNSNIUTPGS' },
    { season: 'christmas', bonus: 'GARLAND', hint: 'Pine branches draped over the mantel', grid: 'GRANALADAAOITDOT' },
    { season: 'christmas', bonus: 'SLEIGHS', hint: 'Runners gliding across snowy roofs', grid: 'HGIHSTEYUNLHTIOS' },
    { season: 'christmas', bonus: 'MITTENS', hint: 'Cozy wool warmers for cold hands', grid: 'BICCTEMONITOSUTP' },
    { season: 'christmas', bonus: 'PRESENT', hint: 'A wrapped gift waiting under the tree', grid: 'SIIPSLRREEIMUNTD' },
    { season: 'newyear', bonus: 'SPARKLE', hint: 'Golden lights shimmering at midnight', grid: 'RLDOAKEOPOSYSLHR' },
    { season: 'newyear', bonus: 'ROCKETS', hint: 'Zooming up to burst into fireworks', grid: 'SRIABOTSRECEBDKO' },
    { season: 'newyear', bonus: 'STARLIT', hint: 'A midnight sky glowing with bright stars', grid: 'STLRIIAGTUOWIROY' },
    { season: 'newyear', bonus: 'LANTERN', hint: 'A glowing paper lamp for good wishes', grid: 'UATELNRAENWIGSDI' },
    { season: 'newyear', bonus: 'FESTIVE', hint: 'Full of celebration and holiday joy', grid: 'OUTOVIUUESTWEFEA' }
  ];

  // Compact, comprehensive kid-safe English dictionary (common 3-8 letter words + board words)
  const RAW_WORDS = `
    ACE ACT ADD AGE AGO AID AIM AIR ALL AND ANT ANY APE APT ARC ARE ARK ARM ART ASH ASK ATE AWE AXE
    BAD BAG BAN BAR BAT BAY BED BEE BEG BET BID BIG BIN BIT BOW BOX BOY BUD BUG BUN BUS BUT BUY
    CAB CAD CAM CAN CAP CAR CAT COB COD COG COP COT COW COY CRY CUB CUP CUR CUT
    DAB DAD DAM DAY DEN DEW DID DIG DIM DIN DIP DOC DOE DOG DON DOT DRY DUB DUD DUE DUG DUN DUO DYE
    EAR EAT EEL EGG EGO ELM END ERA EVE EYE
    FAD FAN FAR FAT FED FEE FEN FEW FIG FIN FIR FIT FIX FLY FOB FOE FOG FOR FOX FRY FUN FUR
    GAB GAG GAL GAP GAS GEL GEM GET GIG GIN GOD GOT GUM GUN GUT GUY GYM
    HAD HAG HAM HAS HAT HAY HEM HEN HER HEW HID HIM HIP HIS HIT HOB HOG HOP HOT HOW HUB HUE HUG HUM HUT
    ICE ICY ILL IMP INK INN ION IRE IRK ITS IVY
    JAB JAG JAM JAR JAW JAY JET JIG JOB JOG JOT JOY JUG JUT
    KEG KEN KEY KID KIN KIT
    LAB LAD LAG LAP LAW LAY LEA LED LEG LET LID LIE LIP LIT LOG LOP LOT LOW LUG
    MAD MAN MAP MAR MAT MAW MAX MAY MEN MET MID MIX MOB MOD MOM MOP MOW MUD MUG MUM
    NAB NAG NAP NAY NET NEW NIB NIL NIP NIT NOD NOR NOT NOW NUN NUT
    OAK OAR OAT ODD ODE OFF OFT OIL OLD ONE OPT ORB ORE OUR OUT OWE OWL OWN
    PAD PAL PAN PAP PAR PAT PAW PAY PEA PEG PEN PEP PER PET PIE PIG PIN PIT PLY POD POI POP POT POW PRO PRY PUB PUG PUN PUP PUS PUT
    RAG RAM RAN RAP RAT RAW RAY RED REP RIB RID RIG RIM RIP ROB ROD ROE ROT ROW RUB RUG RUM RUN RUT RYE
    SAC SAD SAG SAP SAT SAW SAY SEA SEE SET SEW SHY SIN SIP SIR SIT SIX SKI SKY SLY SOB SOD SON SOP SOT SOW SOY SPA SPY STY SUB SUE SUM SUN SUP
    TAB TAD TAG TAN TAP TAR TAT TAX TEA TED TEE TEN THE THY TIC TIE TIN TIP TOE TON TOO TOP TOT TOW TOY TRY TUB TUG TUN TWO
    URN USE
    VAN VAT VET VEX VIA VIE VOW
    WAD WAG WAR WAS WAX WAY WEB WED WEE WET WHO WHY WIG WIN WIT WOE WOK WON WOO WOW WRY
    YAK YAM YAP YAW YEA YES YET YEW YIN YOU
    ZAP ZEN ZIG ZIP ZIT ZOO
    ABLE ACHE ACID ACRE AGED AIDE AIRY ALSO AMID ANEW ANTI ARCH AREA ARMY ARTS ASHY ATOM AUNT AUTO AWAY AWRY
    BABY BACK BAIT BAKE BALD BALE BALL BALM BAND BANE BANG BANK BARE BARK BARN BASE BASH BASK BATH BEAD BEAK BEAM BEAN BEAR BEAT BEDS BEEF BEEN BEEP BELL BELT BEND BENT BERG BEST BETA BIAS BIKE BILE BILL BIND BIRD BITE BLOW BLUE BLUR BOAR BOAT BODY BOIL BOLD BOLT BOMB BOND BONE BOOK BOOM BOON BOOT BORE BORN BOSS BOTH BOUT BOWL BRAG BRAN BRAT BRED BREW BRIM BROW BUCK BUDS BUFF BULB BULK BULL BUMP BUNK BURN BURP BURR BURY BUSH BUSY BUZZ
    CAFE CAGE CAKE CALF CALL CALM CAME CAMP CANE CAPE CARD CARE CARP CART CASE CASH CAST CAVE CELL CENT CHAT CHEF CHEW CHIN CHIP CHOP CHOW CITE CITY CLAD CLAM CLAN CLAP CLAW CLAY CLEF CLIP CLOD CLOG CLOP CLOT CLUB CLUE COAL COAT COAX CODE COIL COIN COLD COLE COLT COMA COMB COME CONE COOK COOL COOP COPE COPY CORD CORE CORK CORN COST COSY COTE COVE COWL CRAB CRAG CRAM CRAN CRAW CREW CRIB CROP CROW CRUD CUBE CUFF CULL CULT CURB CURD CURE CURL CURT CUTE
    DAME DAMP DARE DARK DARN DART DASH DATA DATE DAWN DAYS DAZE DEAD DEAF DEAL DEAN DEAR DEBT DECK DEED DEEM DEEP DEER DEFY DELI DENT DENY DESK DIAL DICE DIED DIET DIME DINE DING DINT DIRE DIRT DISC DISH DISK DIVE DOCK DOER DOES DOLL DOME DONE DOOM DOOR DOSE DOTE DOVE DOWN DOZE DRAB DRAG DRAM DRAW DREW DRIP DROP DRUM DUAL DUCK DUCT DUEL DUET DUKE DULL DULY DUMP DUNE DUNG DUNK DUSK DUST DUTY DYED
    EACH EARL EARN EARS EASE EAST EASY EATS ECHO EDGE EDGY EDIT EELS EGGS ELSE EMIT ENDS ENVY EPIC EVEN EVER EVIL EXAM EXIT EYES
    FACE FACT FADE FAIL FAIR FAKE FALL FAME FANG FARE FARM FAST FATE FAWN FEAR FEAT FEED FEEL FEES FEET FELL FELT FEND FERN FEST FEUD FILE FILL FILM FIND FINE FINK FIRE FIRM FISH FIST FIVE FIZZ FLAG FLAK FLAN FLAP FLAT FLAW FLAX FLAY FLEA FLED FLEE FLEW FLEX FLIP FLIT FLOE FLOG FLOP FLOW FLUE FLUX FOAL FOAM FOIL FOLD FOLK FOND FONT FOOD FOOL FOOT FORD FORE FORK FORM FORT FOUL FOUR FOWL FRAY FREE FRET FROG FROM FUEL FULL FUME FUND FUNK FURL FURY FUSE FUSS
    GAIN GAIT GALE GALL GAME GANG GAPE GARB GASH GASP GATE GAVE GAZE GEAR GELS GEMS GENE GENT GERM GIFT GILD GILL GILT GIRL GIST GIVE GLAD GLEE GLEN GLIB GLOB GLOM GLOP GLOW GLUE GLUM GLUT GNAT GNAW GOAD GOAL GOAT GODS GOES GOLD GOLF GONE GONG GOOD GOOF GORE GORY GOSH GOUT GOWN GRAB GRAD GRAM GRAY GREW GREY GRID GRIM GRIN GRIP GRIT GROW GRUB GULF GULL GULP GUMS GUNK GURU GUSH GUST GUYS
    HACK HAIL HAIR HALE HALF HALL HALO HALT HAND HANG HANK HARD HARE HARK HARM HARP HASH HASP HAST HATE HATH HAUL HAVE HAWK HAZE HAZY HEAD HEAL HEAP HEAR HEAT HEED HEEL HEFT HELD HELL HELM HELP HEMP HERB HERD HERE HERO HERS HIDE HIGH HIKE HILL HILT HIND HINT HIRE HISN HISS HIVE HOAX HOCK HOES HOGS HOLD HOLE HOLY HOME HONE HONK HOOD HOOF HOOK HOOP HOOT HOPE HORN HOSE HOST HOUR HOVE HOWL HUBS HUFF HUGE HULK HULL HUMS HUNG HUNK HUNT HURL HURT HUSH HUSK HYMN
    IBIS ICED IDEA IDLE IDOL IGLOO INCH INFO INKS INNS INTO IONS IRIS IRON ISLE ITCH ITEM
    JABS JACK JADE JAIL JAMS JARS JAWS JAYS JAZZ JEAN JEEP JEER JELL JERK JEST JETS JIBE JIGS JILT JINX JIVE JOBS JOCK JOGS JOIN JOKE JOLT JOTS JOWL JOYS JUDO JUGS JUMP JUNE JUNK JURY JUST JUTE
    KALE KEEL KEEN KEEP KELP KICK KIDS KILL KILN KILT KIND KING KINK KISS KITE KITS KNEE KNEW KNIT KNOB KNOT KNOW
    LACE LACK LADS LADY LAID LAIN LAIR LAKE LAMB LAME LAMP LAND LANE LANG LANK LAPS LARD LARK LASH LASS LAST LATE LATH LAUD LAVA LAWN LAWS LAYS LEAD LEAF LEAK LEAN LEAP LEER LEFT LEGS LEND LENS LENT LESS LEST LEVY LIAR LICE LICK LIDS LIED LIEN LIES LIFE LIFT LIKE LILT LILY LIMB LIME LIMP LINE LINK LINT LION LIPS LISP LIST LIVE LOAD LOAF LOAM LOAN LOBE LOCK LODE LOFT LOGE LOGS LOIN LONE LONG LOOK LOOM LOON LOOP LOOT LOPD LORD LORE LOSE LOSS LOST LOTS LOUD LOUT LOVE LOWS LUCK LUGE LULL LUMP LUNG LURE LURK LUSH LUST LUTE
    MACE MADE MAID MAIL MAIN MAKE MALE MALL MALT MANE MANY MAPS MARE MARK MARS MART MASH MASK MASS MAST MATE MATH MATS MAUL MAZE MEAD MEAL MEAN MEAT MEEK MEET MELD MELT MEMO MEND MENU MERE MESH MESS MICA MICE MILD MILE MILK MILL MIME MIND MINE MINT MIRE MISS MIST MITE MITT MOAN MOAT MOCK MODE MOLD MOLE MOLL MOLT MONK MOOD MOON MOOR MOOT MOPE MORE MORN MOSS MOST MOTH MOVE MUCH MUCK MUFF MULE MULL MURK MUSE MUSH MUSK MUST MUTE MUTT MYTH
    NAIL NAME NAPE NAPS NAVY NEAR NEAT NECK NEED NEON NEST NETS NEWS NEWT NEXT RIBS NICE NICK NIGH NINE NODE NODS NONE NOOK NOON NORM NOSE NOSY NOTE NOUN NOVA NOWT NUDE NUKE NULL NUMB NUNS NUTS
    OAKS OARS OATH OATS OBEY ODDS ODES ODOR OGRE OILS OILY OKAY OLDS OMEN OMIT ONCE ONLY ONTO OOZE OPAL OPEN OPTS ORAL ORBS ORCA ORES OUST OUTS OVAL OVEN OVER OWED OWES OWLS OWNS OXEN
    PACE PACK PACT PADS PAGE PAID PAIL PAIN PAIR PALE PALM PALS PANE PANG PANS PANT PAPA PARE PARK PART PASS PAST PATH PATS PAWN PAWS PAYS PEAK PEAL PEAR PEAS PEAT PECK PEEK PEEL PEER PEGS PELT PEND PENS PENT PEON PERK PERM PERT PEST PETS PEWS PICK PIED PIER PIES PIGS PIKE PILE PILL PINE PING PINK PINS PINT PIPE PIPS PITH PITS PITY PLAN PLAY PLEA PLED PLOD PLOP PLOT PLOW PLOY PLUG PLUM PLUS POCK PODS POEM POET POKE POKY POLE POLL POLO POMP POND PONE PONY POOL POOR POPE POPS PORE PORK PORT POSE POSH POST POUR POUT PRAM PRAY PREP PREY PRIG PRIM PROD PROM PROP PROW PUBS PUCK PUFF PUGS PUKE PULL PULP PUMP PUNK PUNS PUPA PUPS PURE PURL PURR PUSH PUTS PUTT
    QUAD QUAY QUIT QUIZ
    RACE RACK RAFT RAGE RAGS RAID RAIL RAIN RAKE RAMP RAMS RANG RANK RANT RAPS RARE RASH RASP RATE RATS RAVE RAYS READ REAL REAM REAP REAR REDO REED REEF REEK REEL REIN RELY REND RENT REST RICE RICH RIDE RIDS RIFE RIFT RIGS RILE RILL RIME RIMS RIND RING RINK RIOT RIPE RIPS RISE RISK RITE ROAD ROAM ROAR ROAST ROBE ROBS ROCK RODE RODS ROIL ROLE ROLL ROME ROMP ROOF ROOK ROOM ROOT ROPE ROPY ROSE ROSY ROTE ROTS ROUT ROVE ROWS RUBE RUBS RUBY RUCK RUDE RUED RUES RUFF RUGS RUIN RULE RUMP RUMS RUNG RUNS RUNT RUSE RUSH RUSK RUST RUTS
    SACK SAFE SAGA SAGE SAID SAIL SAKE SALE SALT SAME SAND SANE SANG SANK SAPS SASH SATE SAVE SAWN SAWS SAYS SCAB SCAD SCAM SCAN SCAR SCAT SEAL SEAM SEAR SEAS SEAT SECT SEED SEEK SEEM SEEN SEEP SEER SEES SELF SELL SEMI SEND SENT SEPT SERF SETS SEWN SEWS SHAD SHAG SHAM SHED SHIN SHIP SHOD SHOE SHOO SHOP SHOT SHOW SHUN SHUT SICK SIDE SIFT SIGH SIGN SILK SILL SILO SILT SINE SING SINK SINS SIPS SIRE SIRS SITE SITS SIZE SKEW SKID SKIM SKIN SKIP SKIS SKIT SLAB SLAG SLAM SLAP SLAT SLAW SLAY SLED SLEW SLID SLIM SLIP SLIT SLOB SLOE SLOG SLOP SLOT SLOW SLUE SLUG SLUM SLUR SMOG SMUG SMUT SNAG SNAP SNAW SNIP SNIT SNOB SNOG SNOT SNOW SNUB SNUG SOAK SOAP SOAR SOBS SOCK SODA SODS SOFA SOFT SOIL SOLD SOLE SOLO SOME SONG SONS SOON SOOT SOPH SOPS SORE SORT SOUL SOUP SOUR SOWN SOWS SPAN SPAR SPAS SPAT SPAY SPEC SPED SPIN SPIT SPOT SPRY SPUD SPUN SPUR STAB STAG STAR STAT STAY STEM STEP STEW STIR STOP STOW STUB STUD STUN SUBS SUCH SUCK SUDS SUED SUES SUET SUIT SULK SUMO SUMP SUMS SUNG SUNK SUNS SUPS SURE SURF SWAB SWAG SWAM SWAN SWAP SWAT SWAY SWIG SWIM SWOB SWOP SYNC
    TABS TACK TACT TADS TAGS TAIL TAKE TALE TALK TALL TAME TAMP TANG TANK TANS TAPS TARE TARN TARP TARS TART TASK TAUT TAXI TEAK TEAL TEAM TEAR TEAS TEAT TECH TEED TEEM TEEN TEES TELL TEMP TEND TENS TENT TERM TERN TEST TEXT THAN THAT THAW THEE THEM THEN THEY THIN THIS THUD THUG THUS TICK TIDE TIDY TIED TIER TIES TIFF TILE TILL TILT TIME TINE TING TINS TINT TINY TIPS TIRE TOAD TOED TOES TOFU TOGA TOIL TOLD TOLL TOMB TOME TONE TONG TONS TONY TOOK TOOL TOOT TOPS TORE TORN TORT TOSS TOTD TOTE TOTS TOUR TOUT TOWN TOWS TOYS TRAM TRAP TRAY TREE TREK TRIM TRIO TRIP TROD TROP TROT TROW TROY TRUE TSAR TUBS TUCK TUFT TUGS TUNA TUNE TURF TURN TUSK TUTU TWIG TWIN TWIT TYPE TYPO
    UGLY UNDO UNIT UNTO UPON URGE URNS USED USER USES
    VAIN VALE VANE VANS VARY VASE VAST VATS VEAL VEER VEIL VEIN VEND VENT VERB VERY VEST VETO VETS VIAL VICE VIED VIES VIEW VILE VINE VISA VISE VOID VOLT VOTE VOWS
    WADE WADS WAFT WAGE WAGS WAIL WAIT WAKE WALK WALL WAND WANE WANT WARD WARE WARM WARN WARP WARS WART WARY WASH WASP WAST WATT WAVE WAVY WAXY WAYS WEAK WEAL WEAN WEAR WEBS WEDS WEED WEEK WEEP WEFT WEIR WELD WELL WELT WEND WENT WERE WEST WETS WHAM WHAT WHEE WHEN WHET WHEY WHIG WHIM WHIP WHIR WHIT WHIZ WHOA WHOM WICK WIDE WIFE WIGS WILD WILE WILL WILT WILY WIMP WIND WINE WING WINK WINS WIPE WIRE WIRY WISE WISH WISP WITH WITS WOES WOKE WOLF WOMB TONE WOOD WOOF WOOL WOOS WORD WORE WORK WORM WORN WORT WOVE WRAP WREN WRIT
    YAKS YAMS YANG YANK YAPS YARD YARN YAWL YAWN YAWS YEAH YEAR YEAS YELL YELP YENS YEWS YOGA YOGI YOKE YOLK YORE YOUR YOWL YULE
    ZANY ZEAL ZERO ZEST ZINC ZINE ZING ZONE ZOOM ZOOS
    APPLE BERRY BREAD CANDY CHAIR CLOCK CLOUD COAST CORAL COUNT CROWN DANCE DREAM EARTH ELVES FAIRY FEAST FLAME FLASH FLOAT FLOUR FROST FRUIT FUNNY GIANT GLIDE GLOBE GLORY GLOVE GRACE GRAND GRAPE GREAT GREEN GROUP GUARD GUESS GUIDE HAPPY HEART HEAVY HONEY HORSE HOUSE HUMAN IMAGE JELLY JOLLY JUDGE JUICE KNIFE LAUGH LAYER LEARN LIGHT LEMON LUCKY LUNCH MAGIC MAPLE MARCH MERRY METAL MIGHT MONEY MONTH MOUSE MUSIC NIGHT NOBLE NORTH OCEAN OLIVE ORDER OTHER OUTER PAINT PAPER PARTY PEACE PEARL PHASE PHONE PHOTO PIANO PIECE PILOT PITCH PLACE PLAIN PLANE PLANT PLATE POINT POLAR POUND POWER PRESS PRIDE PRIME PRIZE PROOF PROUD QUEEN QUICK QUIET QUILT RADIO RAISE RANCH RANGE RAPID RATIO REACH REACT READY REALM REBEL REFER REIGN RELAX REPLY RIGHT RIVER ROAST ROBIN ROBOT ROCKY ROUND ROUTE ROYAL RULER SAINT SALAD SCALE SCENE SCOPE SCORE SENSE SERVE SEVEN SHADE SHAKE SHALL SHAME SHAPE SHARE SHARP SHEEP SHEET SHELF SHELL SHIFT SHINE SHIRT SHOCK SHOOT SHORT SHOUT SIGHT SINCE SIXTH SIXTY SKATE SKILL SLEEP SLICE SLIDE SMALL SMART SMILE SMOKE SNAKE SOLAR SOLID SOLVE SOUND SOUTH SPACE SPARE SPARK SPEAK SPEED SPELL SPEND SPICE SPIKE SPINE SPLIT SPOIL SPOKE SPOON SPORT STAFF STAGE STAIN STAKE STAND STARE START STATE STEAM STEEL STEEP STEER STICK STILL STOCK STONE STOOD STOOL STORE STORM STORY STOVE STRAP STRAW STRIP STUDY STUFF STYLE SUGAR SUITE SUNNY SUPER SWEET SWIFT SWING SWORD TABLE TASTE TEACH TEETH THANK THEME THERE THICK THING THINK THIRD THOSE THREE THROW TIGER TIGHT TIMES TIRED TITLE TODAY TOKEN TOPIC TOTAL TOUCH TOUGH TOWER TRACK TRADE TRAIL TRAIN TRAIT TREAT TREND TRIAL TRIBE TRICK TRIED TROOP TRUCK TRULY TRUNK TRUST TRUTH TWICE TWIST ULTRA UNCLE UNDER UNION UNITY UNTIL UPPER UPSET URBAN USAGE USUAL VALID VALUE VIDEO VIRUS VISIT VITAL VOICE VOWEL WAGON WAIST WATCH WATER WEARY WEAVE WEDGE WEIGH WHALE WHEAT WHEEL WHERE WHICH WHILE WHITE WHOLE WHOSE WIDER WOMAN WOMEN WORLD WORRY WORSE WORST WORTH WOULD WOUND WRIST WRITE WRONG WROTE YACHT YOUNG YOUTH ZEBRA
    SNOWMAN GARLAND SLEIGHS MITTENS PRESENT SPARKLE ROCKETS STARLIT LANTERN FESTIVE SLEIGH MITTEN HOLIDAY WINTER GARLANDS ROCKET LANTERNS SPARKLES PRESENTS
  `;

  const COMMON_WORDS = new Set(
    RAW_WORDS.trim().split(/\s+/).map(w => w.trim().toUpperCase()).filter(Boolean)
  );

  // 12 BFS-verified Ice Rink Slide Maze Levels (exact par + exact optimal move string!)
  const ICE_LEVELS = [
    { name: 'Warmup Rink', par: 3, sol: 'DLR', rows: ['.##S#.', '#*.*.G', '...###', '.#.#.#', '....##', '..#.#.'] },
    { name: 'Snowbank Bounce', par: 4, sol: 'RDLR', rows: ['#.#...', '.S*...', '......', '..*..G', '....##', '..###.'] },
    { name: 'Pine Corner', par: 4, sol: 'RDRD', rows: ['.##...', '.#.#..', '....#.', 'S.###.', '.*.*..', '.##.#G'] },
    { name: 'Peppermint Loop', par: 5, sol: 'URDLU', rows: ['...*#.', '......', '#..*..', '#.#...', 'G....#', '.S..#.'] },
    { name: 'Crystal Zigzag', par: 5, sol: 'RUDLU', rows: ['#.#..*', '#.#.#.', '..G.#*', '.#S...', '#..#.#', '..#...'] },
    { name: 'Glacier Gate', par: 6, sol: 'DLRULU', rows: ['G......', '.......', '.##..##', '.#...#.', '.......', '#...S.#', '#*...*#'] },
    { name: 'Starlight Slalom', par: 6, sol: 'RDLULU', rows: ['.#...#.', '...#.#.', '#..#...', 'G#.....', 'S...#..', '..#...#', '#**..#.'] },
    { name: 'Triple Star Drift', par: 7, sol: 'URLDRUL', rows: ['.#.#..*', '......#', '....S##', '...#.##', 'G.....*', '..#..#.', '......*'] },
    { name: 'Frostbite Harbor', par: 7, sol: 'RUDLULD', rows: ['###.*..', '##.....', '.#.#...', '..S..#.', '*.....#', 'G.#..#.', '###*...'] },
    { name: 'Northern Swirl', par: 8, sol: 'ULUDRULD', rows: ['*###..#', '.##....', '.......', '*.....*', '#S...#.', '#......', '.#.G...'] },
    { name: 'Midnight Ricochet', par: 8, sol: 'DULRDRDU', rows: ['*S....#', '#.#...G', '.*.###*', '.#.....', '..##...', '#......', '..#....'] },
    { name: 'Grandmaster Glacier', par: 9, sol: 'DLULDRURU', rows: ['.#..#.G', '###....', '**##.#.', '...#...', '..#...*', '..S.#..', '#.....#'] }
  ];

  window.ArcadeContent = {
    WORD_MYSTERIES,
    DETECTIVE_STORIES,
    ALCHEMY_PUZZLES,
    WORD_HUNT_BOARDS,
    COMMON_WORDS,
    ICE_LEVELS
  };
})();
