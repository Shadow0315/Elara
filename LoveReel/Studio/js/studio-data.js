    const MAX_MEMORIES = 5;
    const MAX_QUOTES = 5;
    const MAX_CUPID_PAIRS = 6;
    const DEFAULT_WF_WORDS = ['', '', ''];
    const DEFAULT_PARTNER_ONE = 'Partner 1';
    const DEFAULT_PARTNER_TWO = 'Partner 2';
    const DEFAULT_FRIEND_ONE = 'Friend 1';
    const DEFAULT_FRIEND_TWO = 'Friend 2';
    const DEFAULT_GROUP_NAME = 'The Squad';
    const COUPLE_THEME_KEYS = ['spotify', 'glass', 'polaroid', 'rosegold'];
    const FRIEND_THEME_KEYS = ['sunshine', 'poolside', 'goldenhour', 'meadow'];
    const GROUP_THEME_KEYS = ['confetti', 'bubblegum', 'arcade', 'lagoon'];
    const THEME_KEYS_BY_MODE = { couple: COUPLE_THEME_KEYS, friend: FRIEND_THEME_KEYS, group: GROUP_THEME_KEYS };
    const DEFAULT_THEME_BY_MODE = { couple: 'spotify', friend: 'sunshine', group: 'confetti' };
    const THEME_CROSS_MAP = {
        couple: {
            spotify: 'spotify', glass: 'glass', polaroid: 'polaroid', rosegold: 'rosegold',
            sunshine: 'polaroid', poolside: 'glass', goldenhour: 'rosegold', meadow: 'spotify',
            confetti: 'rosegold', bubblegum: 'glass', arcade: 'spotify', lagoon: 'polaroid'
        },
        friend: {
            spotify: 'meadow', glass: 'poolside', polaroid: 'sunshine', rosegold: 'goldenhour',
            sunshine: 'sunshine', poolside: 'poolside', goldenhour: 'goldenhour', meadow: 'meadow',
            confetti: 'sunshine', bubblegum: 'goldenhour', arcade: 'meadow', lagoon: 'poolside'
        },
        group: {
            spotify: 'arcade', glass: 'bubblegum', polaroid: 'lagoon', rosegold: 'confetti',
            sunshine: 'confetti', poolside: 'lagoon', goldenhour: 'bubblegum', meadow: 'arcade',
            confetti: 'confetti', bubblegum: 'bubblegum', arcade: 'arcade', lagoon: 'lagoon'
        }
    };
    const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
    const MAX_QR_URL_LENGTH = 360;
    const INTRO_QUOTE_IDEAS = [
        'In a sea of millions, my favorite place to be is right next to you.',
        'You are my favorite hello and my hardest goodbye.',
        'Every love story is beautiful, but ours is my favorite.',
        'I did not choose you — my heart did, and it never looked back.',
        'With you, ordinary days turn into my favorite memories.',
        'You are the poem I never knew how to write.',
        'My favorite place in the world is anywhere you are.',
        'Falling for you was the easiest thing I have ever done.',
        'You turned my forever into something I actually want.',
        'Of all the chapters in my life, you are my favorite one.',
        'Home is not a place — it is the sound of your laugh.',
        'You are my calm in a world that never slows down.',
        'Some people search forever for what we found in each other.',
        'Loving you feels like coming home to a place I have never been.',
        'You are my today, my tomorrow, and my always.',
        'My heart still skips a beat every time your name lights up my phone.',
        'If I could bottle a feeling, it would be every moment with you.',
        'You make my heart feel like it has always known you.'
    ];

    const SLIDESHOW_QUOTE_IDEAS = [
        { date: 'THE BEGINNING', quote: 'Some encounters change our lives forever...' },
        { date: 'OUR FIRST HELLO', quote: 'A simple hello that quietly rewrote my whole story.' },
        { date: 'FIRST DATE', quote: 'I still remember the way you laughed that night.' },
        { date: 'EVERY MONTH SINCE', quote: 'Every season feels brighter with you by my side.' },
        { date: 'TODAY & ALWAYS', quote: 'Still my favorite chapter, still my favorite person.' },
        { date: 'RAINY AFTERNOONS', quote: 'Even the grayest days turn warm whenever you are near.' },
        { date: 'LATE NIGHT TALKS', quote: 'We talked about everything and nothing — and it meant the world.' },
        { date: 'OUR SONG', quote: 'Every time it plays, I think of you and smile.' },
        { date: 'ROAD TRIPS', quote: 'Windows down, playlist loud, my favorite person beside me.' },
        { date: 'COFFEE DATES', quote: 'Two cups, endless stories, and time that always flies too fast.' },
        { date: 'FOREVER', quote: 'Still my favorite chapter, still my favorite person.' },
        { date: 'THE LITTLE THINGS', quote: 'It is the small moments with you that fill my heart the most.' },
        { date: 'LAUGHTER', quote: 'Nobody makes me laugh like you do.' },
        { date: 'HOME', quote: 'You are the place my heart always finds its way back to.' },
        { date: 'ADVENTURES', quote: 'With you, even getting lost feels like the right direction.' },
        { date: 'THROUGH IT ALL', quote: 'Side by side, through every high and every low.' },
        { date: 'SLOW DANCING', quote: 'Kitchen floor, no music — still the best dance of my life.' },
        { date: 'GOODNIGHTS', quote: 'Every goodnight is sweeter because it is you.' },
        { date: 'GOOD MORNINGS', quote: 'Waking up to you is my favorite kind of sunrise.' },
        { date: 'JUST BECAUSE', quote: 'No occasion needed — I simply love loving you.' },
        { date: 'SILLY MOMENTS', quote: 'Our inside jokes deserve their own chapter.' },
        { date: 'STILL FALLING', quote: 'Month after month, I keep falling for you.' },
        { date: 'ALWAYS', quote: 'Whatever comes next, I choose you — again and again.' },
        { date: 'DREAMS', quote: 'Every plan I make starts with you in it.' },
        { date: 'GRATITUDE', quote: 'Thank you for being my safe place and my greatest adventure.' }
    ];

    const CUPID_QUESTION_IDEAS = [
        { question: 'Where did we have our first date?', answer: 'COFFEE SHOP' },
        { question: 'What is my favorite nickname for you?', answer: 'LOVE' },
        { question: 'What do I always say at the end of the day?', answer: 'GOODNIGHT' },
        { question: 'What is our favorite food to share?', answer: 'PIZZA' },
        { question: 'What song reminds you of us?', answer: 'OUR SONG' },
        { question: 'Where did we first meet?', answer: 'SCHOOL' },
        { question: 'What is my go-to comfort food?', answer: 'ICE CREAM' },
        { question: 'What color do I wear the most?', answer: 'BLACK' },
        { question: 'What is my dream travel destination?', answer: 'PARIS' },
        { question: 'What is my favorite flower?', answer: 'ROSE' },
        { question: 'What is our favorite day of the week?', answer: 'SUNDAY' },
        { question: 'What is the first thing I say when I wake up?', answer: 'GOOD MORNING' },
        { question: 'What is our favorite dessert?', answer: 'CHOCOLATE' },
        { question: 'What do I always order at a cafe?', answer: 'LATTE' },
        { question: 'What is our favorite hangout place?', answer: 'MALL' },
        { question: 'What is the month of our anniversary?', answer: 'FEBRUARY' },
        { question: 'What is my favorite thing about you?', answer: 'YOUR SMILE' },
        { question: 'What is our favorite movie to watch together?', answer: 'TITANIC' },
        { question: 'What is the name of our favorite snack?', answer: 'CHICHIRYA' },
        { question: 'Where do we always go on a Sunday?', answer: 'CHURCH' }
    ];

    const MEMORY_IDEAS = [
        { imageTitle: 'Where It Started', title: 'The Day Everything Changed', caption: 'From our very first conversation, I knew there was something effortless and magical about being with you.' },
        { imageTitle: 'Favorite Dates', title: 'Late Night Laughs & Coffee Runs', caption: 'Even the simplest errands and quiet evenings turn into my favorite memories whenever you are right beside me.' },
        { imageTitle: 'Today & Always', title: 'Still Falling Harder Every Month', caption: 'Month after month, you remain my favorite notification, my biggest supporter, and my home.' },
        { imageTitle: 'The First Hello', title: 'A Hello That Changed Everything', caption: 'One simple hello, one nervous smile — and suddenly my whole world had a new favorite person.' },
        { imageTitle: 'Our First Date', title: 'Butterflies & Endless Conversations', caption: 'We talked until the hours disappeared, and I already knew I wanted a thousand more dates just like that one.' },
        { imageTitle: 'Road Trip', title: 'Windows Down, Music Up', caption: 'A full tank, a shared playlist, and the open road — with you, even traffic felt like an adventure.' },
        { imageTitle: 'Rainy Day', title: 'Cozy Blankets & Warm Cups', caption: 'The rain kept falling outside, but wrapped up together, it became one of my favorite afternoons.' },
        { imageTitle: 'Beach Day', title: 'Salt Air & Sandy Feet', caption: 'Watching the waves roll in beside you made me realize how lucky I am to call you mine.' },
        { imageTitle: 'Surprise Date', title: 'The Night You Planned Everything', caption: 'Every little detail was perfect, but the best part was seeing how much you cared.' },
        { imageTitle: 'Simple Sunday', title: 'Lazy Mornings & Slow Coffee', caption: 'No plans, no rush — just you, me, and the quiet joy of doing absolutely nothing together.' },
        { imageTitle: 'Celebration', title: 'Cheers to Us', caption: 'Every milestone feels bigger and sweeter when I get to celebrate it with you.' },
        { imageTitle: 'Just Because', title: 'An Ordinary Day Made Special', caption: 'You did not have to do anything extraordinary — you just had to be there, and that was enough.' }
    ];

    // "Chapter 01".."Chapter 05" is always derived from the photo's slot, never typed or shuffled in.
    function stripMemoryChapterPrefix(value) {
        return String(value || '').replace(/^\s*chapter\s*\d{1,2}\s*(?:[•\-–—:|]\s*|$)/i, '');
    }

    function normalizeMemoryImageTitle(value) {
        return stripMemoryChapterPrefix(value).replace(/\s+/g, ' ').trim();
    }

    function formatMemoryChapterNumber(index) {
        return `Chapter ${String(index + 1).padStart(2, '0')}`;
    }

    function formatMemoryChapterLabel(imageTitle, index) {
        const cleanTitle = normalizeMemoryImageTitle(imageTitle);
        const chapterNo = formatMemoryChapterNumber(index);
        return cleanTitle ? `${chapterNo} • ${cleanTitle}` : chapterNo;
    }

    const LOVE_NOTE_IDEAS = [
        'Happy Monthsary, my love! Every single day with you feels like my favorite song on repeat. Thank you for being my safe place, my best friend, and my greatest adventure. Choosing you, palagi.',
        'To my favorite person: thank you for every laugh, every late-night talk, and every quiet moment in between. You make my world softer, brighter, and so much sweeter. I love you, today and always.',
        'I never knew how much my heart could hold until I met you. Thank you for loving me on my best days and holding me on my hardest ones. You are my home, my calm, and my favorite hello.',
        'Every day with you is a gift I never want to take for granted. Thank you for your patience, your kindness, and the way you make even the most ordinary moments feel magical. I love you endlessly.',
        'My love, you are the best chapter of my story. Thank you for walking beside me through everything — for the laughter, the adventures, and the quiet comfort of simply being together. Forever yours.',
        'I fall for you a little more every single day — in the way you smile, the way you care, and the way you make me feel seen. Thank you for being mine. I love you more than words can say.',
        'You are my answered prayer and my favorite surprise. Thank you for filling my days with warmth and my heart with peace. No matter what comes next, I am so glad I get to face it with you.',
        'Here is to us: to our inside jokes, our long talks, our silly fights, and every quiet make-up. Thank you for being my person. I would choose you again in every lifetime.',
        'Thank you for being my safe place in a loud world. With you, I can be exactly who I am — and you love me anyway. I am so proud to call you mine. I love you, always.',
        'Every memory we have made is a little treasure I keep close to my heart. Thank you for being my favorite memory and my brightest tomorrow. Here is to many more chapters with you.',
        'You make my heart feel at home. Thank you for every hug that fixes a bad day, every laugh that lights up a room, and every moment you simply stay. I love you more than you will ever know.',
        'If I had to do it all again, I would still choose you — every laugh, every tear, every adventure, and every quiet Sunday. You are my greatest blessing and my favorite hello.',
        'To the one who knows me best and loves me anyway: thank you for your endless patience and your gentle heart. You make me want to be better and love harder every single day.',
        'No matter how many months or years pass, my favorite place will always be right beside you. Thank you for being my partner, my best friend, and my forever. I love you, palagi and always.',
        'You are the reason my ordinary days feel extraordinary. Thank you for your love, your laughter, and your unwavering support. I am so grateful for you — today, tomorrow, and every day after.',
        'My heart still skips a beat for you. Thank you for loving me so well and for making every day feel like a new adventure. Here is to us, and to forever.'
    ];

    const WF_WORD_IDEAS = [
        'LOVE', 'HUGS', 'KISS', 'FOREVER', 'ALWAYS', 'HEART', 'SMILE', 'SWEET',
        'HONEY', 'ANGEL', 'CARE', 'TRUST', 'WARMTH', 'BOND', 'DREAM', 'FAITH',
        'HOPE', 'JOY', 'LAUGH', 'MEMORY', 'PROMISE', 'ROMANCE', 'TOGETHER',
        'AFFECTION', 'BLISS', 'CHARM', 'DEVOTION', 'MOMENTS', 'DARLING',
        'BELOVED', 'TREASURE', 'KISSES'
    ];

    const FRIEND_INTRO_QUOTE_IDEAS = [
        'Some people feel like sunshine — you are that person for me.',
        'A true friend is the family we get to choose.',
        'Thank you for being my loudest cheerleader and my safest place.',
        'With you, every ordinary day turns into a favorite memory.',
        'You make life brighter just by showing up.',
        'Here is to the inside jokes, the long talks, and the years ahead.',
        'Good friends are like stars — you always find your way back to them.',
        'You knew me before I knew myself, and you stayed anyway.',
        'Life is so much better with a best friend like you in it.',
        'Some of my favorite memories all have you in them.',
        'You are my proof that the best things in life are the people we meet.',
        'Thank you for every laugh, every snack run, and every time you listened.',
        'Your friendship is one of the best gifts I have ever received.',
        'No matter the distance or the years, we always pick up right where we left off.',
        'You are my comfort zone, my hype squad, and my forever favorite person.',
        'If I could bottle a feeling, it would be laughing with you until it hurts.',
        'You make the good days better and the hard days lighter.',
        'Here is to a friendship that feels like home.'
    ];

    const FRIEND_SLIDESHOW_QUOTE_IDEAS = [
        { date: 'THE BEGINNING', quote: 'Who knew a simple hello would turn into a friendship this good?' },
        { date: 'FIRST HANGOUT', quote: 'We were supposed to hang out for an hour — we stayed all day.' },
        { date: 'COFFEE RUNS', quote: 'Two drinks, a shared order of fries, and stories that never ran out.' },
        { date: 'INSIDE JOKES', quote: 'One look is all it takes and we are already laughing.' },
        { date: 'ROAD TRIPS', quote: 'Windows down, playlist loud, and my favorite passenger beside me.' },
        { date: 'LATE NIGHT TALKS', quote: 'The deepest conversations always happen way too late at night.' },
        { date: 'LONG DISTANCE', quote: 'Miles apart, but our friendship never skips a beat.' },
        { date: 'SLEEPOVERS', quote: 'Pillow talks and snacks until the sun came up.' },
        { date: 'FOOD TRIPS', quote: 'We plan our whole day around what we are going to eat next.' },
        { date: 'MALL DAYS', quote: 'No strict plan — just window shopping, snacks, and endless chatter.' },
        { date: 'ADVENTURES', quote: 'With you, even getting lost is part of the fun.' },
        { date: 'SUNNY DAYS', quote: 'Good weather, good playlist, good company — the best kind of day.' },
        { date: 'STORMY DAYS', quote: 'You are the friend who shows up when the rain starts pouring.' },
        { date: 'CELEBRATIONS', quote: 'Every win feels sweeter when I get to celebrate it with you.' },
        { date: 'SILLY MOMENTS', quote: 'We laugh at things no one else understands — and that is the best part.' },
        { date: 'SNACK BREAKS', quote: 'Sharing food is our love language, and we are fluent.' },
        { date: 'PROMISES', quote: 'No matter what changes, we have got each other always.' },
        { date: 'THROUGH IT ALL', quote: 'Good days, hard days, everything in between — I am glad it is you.' },
        { date: 'STILL CLOSE', quote: 'Years later, and you are still my first call for everything.' },
        { date: 'GOOD VIBES', quote: 'Being around you feels like a deep breath of fresh air.' },
        { date: 'GRATITUDE', quote: 'Thank you for being my safe space, my hype squad, and my favorite person.' },
        { date: 'JUST BECAUSE', quote: 'No occasion needed — I am just really glad we are friends.' },
        { date: 'MEMORIES', quote: 'Our camera roll is a museum of the best days of my life.' },
        { date: 'MORE TO COME', quote: 'Here is to more laughs, more adventures, and more years of us.' },
        { date: 'ALWAYS', quote: 'Different paths, same heart — friends for life.' }
    ];

    const FRIEND_CUPID_QUESTION_IDEAS = [
        { question: 'Where did we first hang out together?', answer: 'MALL' },
        { question: 'What is my favorite nickname for you?', answer: 'BES' },
        { question: 'What is our favorite snack to share?', answer: 'FRIES' },
        { question: 'What is our favorite hangout place?', answer: 'COFFEE SHOP' },
        { question: 'What drink do I always order for us?', answer: 'MILK TEA' },
        { question: 'Where did we first meet?', answer: 'SCHOOL' },
        { question: 'What is our favorite food to order together?', answer: 'PIZZA' },
        { question: 'What game do we love playing together?', answer: 'UNO' },
        { question: 'What is my go-to comfort food?', answer: 'ICE CREAM' },
        { question: 'What is my dream travel destination?', answer: 'JAPAN' },
        { question: 'What do I always order at a cafe?', answer: 'LATTE' },
        { question: 'What is our favorite thing to do on weekends?', answer: 'HANG OUT' },
        { question: 'What is our favorite movie to watch together?', answer: 'HARRY POTTER' },
        { question: 'What color do I wear the most?', answer: 'BLACK' },
        { question: 'What is our favorite dessert?', answer: 'CHOCOLATE' },
        { question: 'What do I always say when we say goodbye?', answer: 'TEXT ME' },
        { question: 'What is our favorite day of the week?', answer: 'SATURDAY' },
        { question: 'What is my favorite thing about you?', answer: 'YOUR SMILE' },
        { question: 'What do we always take when we hang out?', answer: 'SELFIE' },
        { question: 'What is our favorite kind of trip?', answer: 'ROAD TRIP' }
    ];

    const FRIEND_MEMORY_IDEAS = [
        { imageTitle: 'Where It Started', title: 'The Day Our Friendship Began', caption: 'From our very first conversation, I knew you were going to be someone I would keep in my life for a long time.' },
        { imageTitle: 'Coffee Runs', title: 'Cups Full & Stories Endless', caption: 'Two drinks, one shared snack, and conversations that always made the hours disappear.' },
        { imageTitle: 'Road Trip', title: 'Windows Down, Playlist Loud', caption: 'A full tank, a shared playlist, and my favorite passenger — with you, even traffic was fun.' },
        { imageTitle: 'First Hangout', title: 'A Day That Flew By Too Fast', caption: 'We planned to hang out for an hour and ended up staying until the lights came on.' },
        { imageTitle: 'Late Night Talks', title: 'The Conversations That Stayed', caption: 'Somewhere between the jokes and the deep talks, I realized how lucky I am to have a friend like you.' },
        { imageTitle: 'Sleepover', title: 'Snacks, Stories & Zero Sleep', caption: 'Pillow talks, silly games, and laughing until our stomachs hurt — the best kind of night.' },
        { imageTitle: 'Beach Day', title: 'Salt Air & Bestie Selfies', caption: 'The waves kept rolling in while we collected memories and filled the camera roll.' },
        { imageTitle: 'Food Trip', title: 'Good Food, Better Company', caption: 'We came for the food and stayed for the laughs — every bite tasted better shared with you.' },
        { imageTitle: 'Mall Day', title: 'Window Shopping & Endless Chatter', caption: 'No strict plan, no rush — just snacks, silly photos, and the easiest company in the world.' },
        { imageTitle: 'Celebration', title: 'Cheers to You, Always', caption: 'Every milestone feels bigger and brighter when I get to celebrate it with my favorite people.' },
        { imageTitle: 'Rainy Day', title: 'Cozy Talks While It Poured', caption: 'The rain kept falling outside, but you made the whole day feel warm and unforgettable.' },
        { imageTitle: 'Just Because', title: 'An Ordinary Day Made Special', caption: 'You did not have to do anything extraordinary — you just had to show up, and that was enough.' }
    ];

    const FRIEND_LOVE_NOTE_IDEAS = [
        'Hey bestie! Thank you for being my safe space, my laugh on bad days, and my partner in every silly plan. Life would be so boring without you. Here is to more memories, snacks, and adventures — always.',
        'To my favorite person: thank you for every inside joke, every late-night talk, and every time you showed up without being asked. You make life brighter just by being in it. I am so grateful for you.',
        'I never knew how much I needed a friend like you until you came along. Thank you for listening, for hyping me up, and for staying through every version of me. You are a gift.',
        'Every day with you is a little brighter. Thank you for your patience, your humor, and the way you make even the most ordinary hangout feel special. Here is to us and all the years ahead.',
        'My favorite memories all have you in them somewhere. Thank you for the road trips, the food trips, the endless laughs, and the quiet talks that made everything better. Friends for life.',
        'You are my comfort zone and my loudest cheerleader. Thank you for believing in me on days I did not believe in myself. I am so glad the universe put you in my life.',
        'If I had to choose a best friend all over again, I would still pick you — every time. Thank you for being honest, loyal, and the easiest person to laugh with. Always in your corner.',
        'Here is to us: to our inside jokes, our silly arguments, our snack runs, and every plan we have ever made. Thank you for being my person. I would choose you again in every lifetime.',
        'Thank you for being my safe place in a loud world. With you, I can be exactly who I am — and you make me feel completely at home. I am so proud to call you my friend.',
        'No matter how busy life gets, you are always my first call for big news and random stories. Thank you for never letting the friendship fade. Here is to more chapters of us.',
        'You make the good days better and the hard days lighter. Thank you for your patience, your kindness, and your ridiculous sense of humor. I could not ask for a better friend.',
        'Some friendships are temporary; ours feels like forever. Thank you for growing with me, laughing with me, and staying by my side through every season. I appreciate you more than you know.',
        'To the friend who knows me best and loves me anyway: thank you for your endless support and your gentle heart. You make me want to be better and kinder every single day.',
        'Whether we are celebrating a win or surviving a rough week, you always make it easier. Thank you for being my partner in crime and my voice of reason. Here is to us, always.',
        'You are proof that the best things in life are the people we meet. Thank you for your warmth, your honesty, and your unwavering presence. I am so lucky to call you my friend.',
        'Every laugh we have shared is a little treasure I keep close to my heart. Thank you for being my favorite memory and my brightest tomorrow. Here is to many more adventures together.'
    ];

    const FRIEND_WF_WORD_IDEAS = [
        'FRIEND', 'BUDDY', 'BESTIE', 'TRUST', 'LAUGH', 'SHARE', 'CHEER', 'BOND',
        'TEAM', 'SMILE', 'CARE', 'WARMTH', 'HAPPY', 'SUNSHINE', 'ADVENTURE', 'TOGETHER',
        'PROMISE', 'LOYAL', 'HONEST', 'SNACKS', 'MEMORY', 'MEMORIES', 'PALS', 'SQUAD',
        'CONFIDANT', 'ROADTRIP', 'GOODVIBES', 'LAUGHTER', 'MOMENTS', 'TREASURE',
        'SUPPORT', 'KINDNESS', 'HONESTY', 'CHEERFUL', 'SUNNY', 'BRIGHT'
    ];

    const GROUP_INTRO_QUOTE_IDEAS = [
        'One text in the group chat and suddenly the whole day is better.',
        'Real friends show up, hype you up, and never let you eat alone.',
        'A squad is not just a group chat — it is a promise to always have each other\'s backs.',
        'We laugh louder, plan bigger, and love harder — together.',
        'You cannot choose your family, but the squad? Best decision ever.',
        'Here is to the inside jokes, the group photos, and the chaos we call friendship.',
        'A small group of chaotic people can make life a thousand times brighter.',
        'With this group, even the most ordinary hangout turns into a core memory.',
        'We came for the hangouts and stayed for the no-judgment, always-there kind of love.',
        'Best squad ever? Objectively yes — and we have the group photos to prove it.',
        'Find your people and then never let them go — that is the whole plan.',
        'Our group chat is 10% plans and 90% nonsense, and I love every bit of it.',
        'Loud, silly, a little dramatic — would not trade this squad for anything.',
        'Different personalities, same frequency — that is what makes this group special.',
        'Life is better with a crew that claps for you as loud as they laugh with you.',
        'Here is to the group that feels like home no matter where we are.',
        'We are not just friends — we are each other\'s hype squad, therapist, and partner in crime.',
        'Every great memory lately has the whole squad in it somewhere.'
    ];

    const GROUP_SLIDESHOW_QUOTE_IDEAS = [
        { date: 'THE BEGINNING', quote: 'Who knew a tiny group chat would turn into the best squad ever?' },
        { date: 'FIRST GROUP HANG', quote: 'We planned a quick hangout and stayed until they kicked us out.' },
        { date: 'GROUP CHAT', quote: 'Three hundred unread messages and nothing important — iconic.' },
        { date: 'FOOD TRIPS', quote: 'We plan the whole day around what the whole squad is craving.' },
        { date: 'ROAD TRIPS', quote: 'One car, one playlist, and the loudest sing-along in history.' },
        { date: 'SLEEPOVERS', quote: 'Snacks, games, and conversations that lasted until sunrise.' },
        { date: 'GAME NIGHTS', quote: 'Competitive, chaotic, and someone always accuses another of cheating.' },
        { date: 'CAFE RUNS', quote: 'One small table, five drinks, and a hundred inside jokes.' },
        { date: 'BEACH DAY', quote: 'Salt air, sunburn, and the best group selfies of our lives.' },
        { date: 'CELEBRATIONS', quote: 'Every win somehow turns into a whole-squad event.' },
        { date: 'BIRTHDAYS', quote: 'Surprise plans, loud greetings, and a cake that never survives the photo.' },
        { date: 'LATE NIGHT TALKS', quote: 'When the jokes quiet down, the real talks begin — and we stay for those too.' },
        { date: 'RANDOM ROAD TRIPS', quote: 'We did not need a destination — we just needed all seats filled.' },
        { date: 'MALL DAYS', quote: 'Half of us shop, half of us snack, and everyone is laughing.' },
        { date: 'SILLY MOMENTS', quote: 'We laugh at things no one else understands — and that is the whole point.' },
        { date: 'SQUAD PHOTOS', quote: 'It took forty tries, but we finally got one where nobody blinked.' },
        { date: 'THROUGH IT ALL', quote: 'Good days, rough days, everything in between — the group chat never went quiet.' },
        { date: 'SNACK BREAKS', quote: 'Sharing food with the squad is our love language, and we are fluent.' },
        { date: 'KARAOKE', quote: 'Nobody hits the notes, but together we sound like a concert.' },
        { date: 'PROMISES', quote: 'No matter where life takes us, the squad stays the squad.' },
        { date: 'GOOD VIBES', quote: 'Being around this group feels like a deep breath of fresh air.' },
        { date: 'GRATITUDE', quote: 'Thank you for the laughs, the rescue drives, and always having my back.' },
        { date: 'JUST BECAUSE', quote: 'No occasion needed — we just really like being together.' },
        { date: 'MEMORIES', quote: 'Our camera roll is a museum of the best days of our lives.' },
        { date: 'MORE TO COME', quote: 'Here is to more trips, more food, more chaos, and more years of the whole squad.' }
    ];

    const GROUP_CUPID_QUESTION_IDEAS = [
        { question: 'Where did the squad first hang out together?', answer: 'MALL' },
        { question: 'What is our squad\'s go-to snack order?', answer: 'FRIES' },
        { question: 'What drink does the group always order together?', answer: 'MILK TEA' },
        { question: 'Which game always starts a friendly argument?', answer: 'UNO' },
        { question: 'Where did the squad first meet?', answer: 'SCHOOL' },
        { question: 'What is our squad\'s favorite food to share?', answer: 'PIZZA' },
        { question: 'What do we always take before leaving a hangout?', answer: 'GROUP PHOTO' },
        { question: 'What is our favorite day to hang out?', answer: 'SATURDAY' },
        { question: 'What is our favorite kind of trip?', answer: 'ROAD TRIP' },
        { question: 'What is our favorite dessert to share?', answer: 'ICE CREAM' },
        { question: 'What do we love doing on weekends?', answer: 'HANG OUT' },
        { question: 'What is the squad\'s dream travel destination?', answer: 'JAPAN' },
        { question: 'What is our favorite movie night snack?', answer: 'POPCORN' },
        { question: 'What color does the squad always end up wearing?', answer: 'BLACK' },
        { question: 'Which meal do we always eat together?', answer: 'DINNER' },
        { question: 'What is our favorite singing activity?', answer: 'KARAOKE' },
        { question: 'What is the official squad photo pose?', answer: 'PEACE SIGN' },
        { question: 'What do we always do on someone\'s birthday?', answer: 'SURPRISE' },
        { question: 'What is the squad\'s favorite rainy-day plan?', answer: 'MOVIE MARATHON' },
        { question: 'What always keeps the squad together?', answer: 'GROUP CHAT' }
    ];

    const GROUP_MEMORY_IDEAS = [
        { imageTitle: 'Where It Started', title: 'The Day the Squad Was Born', caption: 'One hangout, a handful of laughs, and suddenly we knew this group was for keeps.' },
        { imageTitle: 'Group Chat', title: 'Chaos in the Best Way', caption: 'Hundreds of messages, zero context, and the loudest kind of love.' },
        { imageTitle: 'Food Trip', title: 'One Table, Endless Orders', caption: 'We came hungry and left laughing — every meal tastes better with the whole crew.' },
        { imageTitle: 'Road Trip', title: 'One Car, One Playlist', caption: 'Windows down, volume up, and the whole squad singing every single word.' },
        { imageTitle: 'Beach Day', title: 'Salt Air & Group Selfies', caption: 'Waves, sunburn, and forty takes to get everyone in the frame.' },
        { imageTitle: 'Game Night', title: 'Friendly Rivalry, Unfriendly Noise', caption: 'The scoreboard does not matter — the arguments and laughs are the real prize.' },
        { imageTitle: 'Mall Day', title: 'Window Shopping & Snacks', caption: 'No plan, no rush — just the whole squad drifting from store to snack stall.' },
        { imageTitle: 'Celebration', title: 'Cheers to the Whole Squad', caption: 'Every milestone feels bigger when the entire group is cheering in the background.' },
        { imageTitle: 'Birthday Surprise', title: 'Loud Greetings & A Messy Cake', caption: 'The surprise only lasted a second, but the memory is staying forever.' },
        { imageTitle: 'Sleepover', title: 'Snacks, Stories & Zero Sleep', caption: 'Blankets everywhere, snacks finished, and talks that lasted until sunrise.' },
        { imageTitle: 'Karaoke Night', title: 'Off-Key & On Top of the World', caption: 'Nobody remembers who sang what — we just remember laughing until we cried.' },
        { imageTitle: 'Just Because', title: 'An Ordinary Day With the Squad', caption: 'Nothing special on the plan — but being together made it a day worth keeping.' }
    ];

    const GROUP_LOVE_NOTE_IDEAS = [
        'To the best squad in the world: thank you for the group chats that never sleep, the plans that always change, and the kind of friendship that feels like family. Here is to more food trips, more chaos, and more years together!',
        'Hey squad! Thank you for always showing up, hyping each other up, and making even the most boring day an adventure. Life is louder and brighter with all of you in it. Always the squad!',
        'I never knew how much I needed a group like ours until we were all in the same room. Thank you for the inside jokes, the support, and the unconditional kind of friendship. Love you all!',
        'Every group photo, every group chat, every snack run — they are all little pieces of my favorite memories. Thank you for being the family I got to choose. Squad for life!',
        'To my favorite bunch of chaotic humans: thank you for the laughter that echoes, the drama that entertains, and the love that never wavers. We are not just friends — we are each other\'s people.',
        'No matter how busy life gets, the group chat always lights up and it feels like no time has passed. Thank you for keeping the squad strong. Here is to many more chapters.',
        'You are the group that makes me feel like I can be completely myself — loud, weird, and all. Thank you for never judging, always listening, and showing up. I appreciate every one of you.',
        'Here is to us: to our silly traditions, our trips that actually happen, and every unplanned night that turns out even better. Thank you for being my favorite people. Always.',
        'Some people have friends; I have a whole squad. Thank you for filling my calendar with plans and my heart with memories. You all make life so much brighter.',
        'To the people who laugh at my jokes, send the loudest greetings, and never let me eat alone: thank you. Life would be so quiet and boring without our chaos.',
        'Through good days and rough patches, the squad always found its way back together. Thank you for the loyalty, the honesty, and the love. Here is to more late nights and louder laughs.',
        'Every single one of you brings something different to the group, and together we make the weirdest, warmest, most magical team. Thank you for being exactly who you are.',
        'Thank you for the plans, the photos, the snack runs, and always having each other\'s backs. Our group chat is my favorite place to be, and the squad is my favorite people to spend my time with.',
        'From random hangouts to core memories, the squad has made life so much more fun. Thank you for the endless laughter, the support, and the friendship that feels like family.',
        'To the squad that makes every day brighter: thank you for your energy, your honesty, and your love. No matter where we go, we are one group, one story, one home. Squad forever!',
        'Our story is loud, a little messy, and full of love. Thank you for being part of it. Here is to more inside jokes, more food trips, and the whole squad winning in life.'
    ];

    const GROUP_WF_WORD_IDEAS = [
        'SQUAD', 'CREW', 'TRIBE', 'BARKADA', 'TEAM', 'FRIENDS', 'CHILL', 'VIBES',
        'LAUGH', 'PARTY', 'CONFETTI', 'SPARKLE', 'CHEERS', 'BUDDY', 'HAPPY', 'TOGETHER',
        'HYPE', 'CIRCLE', 'PALS', 'BUNCH', 'TROUPE', 'GATHER', 'MEMORY', 'MOMENTS',
        'ADVENTURE', 'ROADTRIP', 'SLEEPOVER', 'KARAOKE', 'SELFIE', 'SNACKS', 'PIZZA', 'SHARE',
        'LOYAL', 'TRUST', 'SUPPORT', 'BRIGHT'
    ];
