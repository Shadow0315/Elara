document.addEventListener('DOMContentLoaded', () => {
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
    const SESSION_KEY = 'loverel_current_session_v1';
    const ACCOUNTS_KEY = 'loverel_accounts_registry_v1';
    const ACCOUNT_DATA_PREFIX = 'loverel_user_data_v1_';
    const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
    const MAX_QR_URL_LENGTH = 360;
    const IDLE_LOGOUT_MS = 5 * 60 * 1000;
    const IDLE_ACTIVITY_EVENTS = [
        'pointerdown', 'pointermove', 'mousedown', 'mousemove',
        'touchstart', 'touchmove', 'keydown', 'wheel', 'scroll', 'input', 'click'
    ];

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

    const stepPanels = Array.from(document.querySelectorAll('.wizard-step'));
    const TOTAL_STEPS = stepPanels.length;
    let currentStep = 0;
    let isTransitioningStep = false;
    let isInCenteredWholeModal = false;
    let isGuestQrView = false;
    let quotaToastShown = false;
    let activeShareId = '';

    const authGateScreen = document.getElementById('authGateScreen');
    const mainAppWorkspace = document.getElementById('mainAppWorkspace');
    const modeLoginTabBtn = document.getElementById('modeLoginTabBtn');
    const modeRegisterTabBtn = document.getElementById('modeRegisterTabBtn');
    const authSubtitleText = document.getElementById('authSubtitleText');
    const authForm = document.getElementById('authForm');
    const authUsernameInput = document.getElementById('authUsernameInput');
    const authPasswordInput = document.getElementById('authPasswordInput');
    const authPasswordToggleBtn = document.getElementById('authPasswordToggleBtn');
    const authUsernameCount = document.getElementById('authUsernameCount');
    const authPasswordCount = document.getElementById('authPasswordCount');
    const authUsernameError = document.getElementById('authUsernameError');
    const authPasswordError = document.getElementById('authPasswordError');
    const authErrorText = document.getElementById('authErrorText');
    const authSubmitBtn = document.getElementById('authSubmitBtn');
    const logoutBtn = document.getElementById('logoutBtn');

    const stepCounterBadge = document.getElementById('stepCounterBadge');
    const wizardProgressFill = document.getElementById('wizardProgressFill');
    const wizardBackBtn = document.getElementById('wizardBackBtn');
    const wizardNextBtn = document.getElementById('wizardNextBtn');

    const startDateInput = document.getElementById('startDateInput');
    const startDateToggleBtn = document.getElementById('startDateToggleBtn');
    const startDateCalendar = document.getElementById('startDateCalendar');
    const zodiacSelect = document.getElementById('zodiacSelect');
    const partnerOneInput = document.getElementById('partnerOneInput');
    const partnerTwoInput = document.getElementById('partnerTwoInput');
    const pairFieldsRow = document.getElementById('pairFieldsRow');
    const groupNameField = document.getElementById('groupNameField');
    const groupNameInput = document.getElementById('groupNameInput');
    const couplePreviewChip = document.getElementById('couplePreviewChip');
    const introQuoteInput = document.getElementById('introQuoteInput');
    const slideshowQuotesEditorList = document.getElementById('slideshowQuotesEditorList');
    const totalQuotesBadge = document.getElementById('totalQuotesBadge');
    const songTitleInput = document.getElementById('songTitleInput');
    const artistNameInput = document.getElementById('artistNameInput');
    const youtubeMusicInput = document.getElementById('youtubeMusicInput');
    const openYouTubeTabBtn = document.getElementById('openYouTubeTabBtn');
    const youtubeStatusText = document.getElementById('youtubeStatusText');
    const cupidSingleQuestionEditor = document.getElementById('cupidSingleQuestionEditor');
    const prevCupidQuestionBtn = document.getElementById('prevCupidQuestionBtn');
    const nextCupidQuestionBtn = document.getElementById('nextCupidQuestionBtn');
    const totalCupidPairsBadge = document.getElementById('totalCupidPairsBadge');
    const loveNoteInput = document.getElementById('loveNoteInput');
    const loveNoteError = document.getElementById('loveNoteError');
    const wfWordsError = document.getElementById('wfWordsError');
    const charCounter = document.getElementById('charCounter');
    const wfWordInputs = [
        document.getElementById('wfWord1'),
        document.getElementById('wfWord2'),
        document.getElementById('wfWord3')
    ];
    const showZodiacToggle = document.getElementById('showZodiacToggle');
    const enableKenBurnsToggle = document.getElementById('enableKenBurnsToggle');
    const detectedZodiacEmoji = document.getElementById('detectedZodiacEmoji');
    const detectedZodiacName = document.getElementById('detectedZodiacName');
    const memorySlidesEditorList = document.getElementById('memorySlidesEditorList');
    const totalChaptersBadge = document.getElementById('totalChaptersBadge');
    const MEMORY_BOOK_FOLD_MS = 760;
    let memoryBookIndex = 0;
    let memoryBookTurning = false;
    let memoryBookTurnToken = 0;

    const inlineStageSlot = document.getElementById('inlineStageSlot');
    const wholeScreenCenterModal = document.getElementById('wholeScreenCenterModal');
    const wholeScreenStageSlot = document.getElementById('wholeScreenStageSlot');
    const wholeScreenModalBody = document.getElementById('wholeScreenModalBody');
    const closeWholeScreenModalBtn = document.getElementById('closeWholeScreenModalBtn');
    const livePreviewScrollFrame = document.getElementById('livePreviewScrollFrame');
    const previewStageInner = document.getElementById('previewStageInner');
    const playableRewindIframe = document.getElementById('playableRewindIframe');
    const replayPreviewBtn = document.getElementById('replayPreviewBtn');

    const modeSwitchBtn = document.getElementById('modeSwitchBtn');
    const modeSwitchIcon = document.getElementById('modeSwitchIcon');
    const modeSwitchLabel = document.getElementById('modeSwitchLabel');
    const modeChooserOverlay = document.getElementById('modeChooserOverlay');
    const modeChooserCloseBtn = document.getElementById('modeChooserCloseBtn');
    const modeChoiceCards = Array.from(document.querySelectorAll('.mode-choice-card'));

    const qrPassTitle = document.getElementById('qrPassTitle');
    const qrPassYear = document.getElementById('qrPassYear');
    const qrPassSubtitle = document.getElementById('qrPassSubtitle');
    const qrPassQuote = document.getElementById('qrPassQuote');
    const qrPassHeader = document.getElementById('qrPassHeader');
    const qrPassFooterLeft = document.getElementById('qrPassFooterLeft');
    const qrPassFooterRight = document.getElementById('qrPassFooterRight');
    const keepsakeQrCodeEl = document.getElementById('keepsakeQrCode');

    const introOverlay = document.getElementById('introOverlay');
    const introSlides = Array.from(document.querySelectorAll('.intro-slide'));
    const introDots = Array.from(document.querySelectorAll('.intro-dot'));
    const introStartBtn = document.getElementById('introStartBtn');
    const introSkipBtn = document.getElementById('introSkipBtn');
    const introPrevBtn = document.getElementById('introPrevBtn');
    const introNextBtn = document.getElementById('introNextBtn');

    let authMode = 'login';
    let currentUser = '';
    let qrRenderSeq = 0;
    let idleLogoutInterval = null;
    let lastIdleActivityAt = 0;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const INTRO_FADE_MS = prefersReducedMotion ? 0 : 240;
    let introActive = false;
    let introIndex = 0;
    let introFadeTimer = null;
    let introCloseTimer = null;
    let modeChooserMandatory = false;
    let pendingStyleChoice = false;
    let modeChooserCloseTimer = null;
    let accountHydratePending = false;
    let accountHydratePromise = null;
    let sessionLocalSavedAt = 0;

    function normalizeKeepsakeMode(value) {
        const raw = String(value || '').trim().toLowerCase();
        if (raw === 'friend' || raw === 'friendship' || raw === 'f') return 'friend';
        if (raw === 'group' || raw === 'squad' || raw === 'g' || raw === 'barkada' || raw === 'friendsgroup' || raw === 'groupoffriends') return 'group';
        if (raw === 'couple' || raw === 'partner' || raw === 'love' || raw === 'c') return 'couple';
        return '';
    }

    function isFriendMode() {
        return state?.keepsakeMode === 'friend';
    }

    function isGroupMode() {
        return state?.keepsakeMode === 'group';
    }

    function getKeepsakeMode() {
        const raw = normalizeKeepsakeMode(state?.keepsakeMode);
        return raw || 'couple';
    }

    function mapThemeForMode(theme, targetMode) {
        const target = normalizeKeepsakeMode(targetMode) || 'couple';
        const keys = THEME_KEYS_BY_MODE[target] || COUPLE_THEME_KEYS;
        if (keys.includes(theme)) return theme;
        return THEME_CROSS_MAP[target]?.[theme] || DEFAULT_THEME_BY_MODE[target] || keys[0];
    }

    const MODE_TEXT = {
        couple: {
            studioButton: 'Couple',
            studioIcon: '💞',
            pairPreview: 'Preview on your keepsake:',
            step1Title: 'Couple Names, Start Date & Zodiac',
            step1Desc: 'Tell the story of the two of you. Enter your names, the day you became official, and the vibe for your romantic keepsake.',
            partnerOneLabel: 'Your Name',
            partnerOnePlaceholder: 'e.g., Your name',
            partnerOneDefault: 'Partner 1',
            partnerOneHintTail: 'type your name or nickname.',
            partnerTwoLabel: "Partner's Name",
            partnerTwoPlaceholder: "e.g., Partner's name",
            partnerTwoDefault: 'Partner 2',
            partnerTwoHintTail: "type your partner's name.",
            zodiacDateWord: 'start date',
            startDateLabel: 'Official Start Date',
            startDatePlaceholder: 'Select your start date',
            startDateHint: 'The day you became official — required before you can continue.',
            zodiacHint: 'Keep Auto to detect the sign from your start date, or pick one manually.',
            step4Title: 'Cupid Hearts & Questions',
            step4Desc: "Write the questions your partner will answer when they open the keepsake. Tap 🎲 New Question on a card for a fresh idea — every question and answer must be filled in before you can continue.",
            step4Badge: 'Hearts & Questions',
            step5Title: 'Memory Book & Chapters (Up to 5)',
            step5Desc: "Upload up to five photos — each becomes a chapter (Chapter 01–05) on its own page of your memory book. Turn the pages with the arrows. No photo yet? An artistic placeholder is used automatically. Type a Title of the Image and its headline and caption are written automatically — edit them anytime, or tap 🎲 New Chapter for a fresh idea. The book's look follows the aesthetic you pick in Step 06.",
            step6Title: 'Love Letter Finale, Word Finder & Aesthetic',
            step6Desc: 'Close your keepsake with a personal note, three hidden words to find, and the visual theme that fits your vibe.',
            loveNoteLabel: 'Final Love Letter Message',
            loveNoteDiceHint: 'Click this to generate a random love message',
            loveNotePlaceholder: 'Write your closing love letter here...',
            loveNoteErrorText: 'Please write your final love letter message.',
            loveNoteHint: 'Tap 🎲 New Message for more ready-made letters — personalize it so it sounds like you.',
            aestheticLabel: 'Keepsake Aesthetic',
            aestheticHint: 'Each theme restyles your keepsake intro — glow, floating hearts, blossoms, cards & buttons all follow the palette you pick.',
            qrPassHeading: 'Downloadable QR Keepsake Pass',
            downloadQrLabel: '⬇ Download QR',
            qrPassDesc: 'Every keepsake gets a scannable QR pass. Download a full keepsake ticket image with the QR code and share it with someone special.',
            iframeTitle: 'Playable LoveReel Keepsake'
        },
        friend: {
            studioButton: 'Friendship',
            studioIcon: '🌻',
            pairPreview: 'Preview on your friendship card:',
            step1Title: 'Friend Names, Friendship Start & Zodiac',
            step1Desc: 'Celebrate your favorite friendship. Enter your names, the day you became friends, and the sunny vibe for your friendship card.',
            partnerOneLabel: 'Your Name',
            partnerOnePlaceholder: 'e.g., Your name',
            partnerOneDefault: 'Friend 1',
            partnerOneHintTail: 'type your name or nickname.',
            partnerTwoLabel: "Friend's Name",
            partnerTwoPlaceholder: "e.g., Friend's name",
            partnerTwoDefault: 'Friend 2',
            partnerTwoHintTail: "type your friend's name.",
            zodiacDateWord: 'friendship date',
            startDateLabel: 'Friendship Start Date',
            startDatePlaceholder: 'Select your friendship date',
            startDateHint: 'The day you became friends — required before you can continue.',
            zodiacHint: 'Keep Auto to detect the sign from your friendship date, or pick one manually.',
            step4Title: 'Friendship Stars & Questions',
            step4Desc: "Write the playful questions your friend will answer when they open the card. Tap 🎲 New Question on a card for a fresh idea — every question and answer must be filled in before you can continue.",
            step4Badge: 'Stars & Questions',
            step5Title: 'Friendship Book & Chapters (Up to 5)',
            step5Desc: "Upload up to five photos — each becomes a chapter (Chapter 01–05) on its own page of your friendship book. Turn the pages with the arrows. No photo yet? An artistic placeholder is used automatically. Type a Title of the Image and its headline and caption are written automatically — edit them anytime, or tap 🎲 New Chapter for a fresh idea. The book's look follows the sunny aesthetic you pick in Step 06.",
            step6Title: 'Friendship Message, Word Finder & Aesthetic',
            step6Desc: 'Close your friendship card with a warm personal message, three hidden words to find, and the sunny theme that fits your bond.',
            loveNoteLabel: 'Final Friendship Message',
            loveNoteDiceHint: 'Click this to generate a random friendship message',
            loveNotePlaceholder: 'Write your closing friendship message here...',
            loveNoteErrorText: 'Please write your final friendship message.',
            loveNoteHint: 'Tap 🎲 New Message for more ready-made notes — personalize it so it sounds like you.',
            aestheticLabel: 'Friendship Card Aesthetic',
            aestheticHint: 'Each theme restyles your friendship card — golden glow, floating stars, blossoms, cards & buttons all follow the sunny palette you pick.',
            qrPassHeading: 'Downloadable QR Friendship Pass',
            downloadQrLabel: '⬇ Download Friendship QR',
            qrPassDesc: 'Every friendship card gets a scannable QR pass. Download a full friendship ticket image with the QR code and share it with someone special.',
            iframeTitle: 'Playable Friendship Card Preview'
        },
        group: {
            studioButton: 'Squad',
            studioIcon: '🎉',
            pairPreview: 'Preview on your squad card:',
            step1Title: 'Squad Name, Start & Zodiac',
            step1Desc: 'Bring the whole barkada together. Enter your squad name, the day your squad started, and the vibrant look for your squad card.',
            groupNameLabel: 'Squad Name',
            groupNamePlaceholder: 'e.g., The Squad',
            groupNameDefault: 'The Squad',
            groupNameHint: 'shown as the big title of your squad card — e.g., "Barkada" or "The Chaos Crew".',
            zodiacDateWord: 'squad date',
            startDateLabel: 'Squad Start Date',
            startDatePlaceholder: 'Select your squad date',
            startDateHint: 'The day your squad began — required before you can continue.',
            zodiacHint: 'Keep Auto to detect the sign from your squad date, or pick one manually.',
            step4Title: 'Squad Challenges & Questions',
            step4Desc: "Write the playful questions your squad will answer when they open the card. Tap 🎲 New Question on a card for a fresh idea — every question and answer must be filled in before you can continue.",
            step4Badge: 'Confetti & Questions',
            step5Title: 'Squad Scrapbook & Chapters (Up to 5)',
            step5Desc: "Upload up to five photos — each becomes a chapter (Chapter 01–05) on its own page of your squad scrapbook. Turn the pages with the arrows. No photo yet? An artistic placeholder is used automatically. Type a Title of the Image and its headline and caption are written automatically — edit them anytime, or tap 🎲 New Chapter for a fresh idea. The scrapbook's look follows the vibe you pick in Step 06.",
            step6Title: 'Squad Message, Word Finder & Aesthetic',
            step6Desc: 'Close your squad card with a loud, happy group message, three hidden words to find, and the vibrant theme that fits your crew.',
            loveNoteLabel: 'Final Squad Message',
            loveNoteDiceHint: 'Click this to generate a random squad message',
            loveNotePlaceholder: 'Write your closing squad message here...',
            loveNoteErrorText: 'Please write your final squad message.',
            loveNoteHint: 'Tap 🎲 New Message for more ready-made squad messages — personalize it so it sounds like your crew.',
            aestheticLabel: 'Squad Card Aesthetic',
            aestheticHint: 'Each theme restyles your squad card — confetti glow, floating shapes, cards & buttons all follow the vibrant palette you pick.',
            qrPassHeading: 'Downloadable QR Squad Pass',
            downloadQrLabel: '⬇ Download Squad QR',
            qrPassDesc: 'Every squad card gets a scannable QR pass. Download a full squad ticket image with the QR code and share it with your whole crew.',
            iframeTitle: 'Playable Squad Card Preview'
        }
    };

    function getModeText() {
        return MODE_TEXT[getKeepsakeMode()];
    }

    function updateIntroDots(idx) {
        introDots.forEach((dot, i) => {
            dot.classList.toggle('is-active', i === idx);
            dot.classList.toggle('is-done', i < idx);
            dot.classList.remove('is-timed');
        });
    }

    function updateIntroNav() {
        if (introPrevBtn) introPrevBtn.disabled = introIndex <= 0;
        if (introNextBtn) introNextBtn.disabled = introIndex >= introSlides.length - 1;
    }

    function goToIntroSlide(nextIdx) {
        if (!introActive || nextIdx < 0 || nextIdx >= introSlides.length) return;
        if (nextIdx === introIndex) return;
        clearTimeout(introFadeTimer);
        introSlides.forEach((slide) => slide.classList.remove('is-active'));
        introIndex = nextIdx;
        updateIntroDots(introIndex);
        updateIntroNav();
        if (prefersReducedMotion) {
            introSlides[introIndex]?.classList.add('is-active');
            return;
        }
        introFadeTimer = setTimeout(() => {
            if (!introActive) return;
            introSlides[introIndex]?.classList.add('is-active');
        }, INTRO_FADE_MS);
    }

    function openIntro() {
        if (!introOverlay || !introSlides.length) return;
        clearTimeout(introFadeTimer);
        clearTimeout(introCloseTimer);
        introActive = true;
        introIndex = 0;
        introOverlay.classList.remove('hidden', 'is-leaving');
        introSlides.forEach((slide, i) => slide.classList.toggle('is-active', i === 0));
        updateIntroDots(0);
        updateIntroNav();
    }

    function finishIntro(instant = false) {
        if (!introOverlay) return;
        introActive = false;
        clearTimeout(introFadeTimer);
        clearTimeout(introCloseTimer);
        const hideNow = () => {
            introOverlay.classList.add('hidden');
            introOverlay.classList.remove('is-leaving');
            introSlides.forEach((slide) => slide.classList.remove('is-active'));
        };
        if (instant || prefersReducedMotion) {
            hideNow();
            return;
        }
        introOverlay.classList.add('is-leaving');
        introCloseTimer = setTimeout(hideNow, 420);
    }

    function openModeChooser({ mandatory = false } = {}) {
        if (!modeChooserOverlay) return;
        clearTimeout(modeChooserCloseTimer);
        const savedMode = normalizeKeepsakeMode(state?.keepsakeMode);
        modeChooserMandatory = Boolean(mandatory) || !savedMode;
        modeChooserOverlay.classList.remove('hidden', 'is-leaving');
        modeChooserOverlay.setAttribute('aria-hidden', 'false');
        if (modeChooserCloseBtn) modeChooserCloseBtn.classList.toggle('hidden', modeChooserMandatory);
        modeChoiceCards.forEach((card) => {
            card.classList.toggle('is-current', card.dataset.modeChoice === savedMode);
        });
    }

    function closeModeChooser(instant = false) {
        if (!modeChooserOverlay || modeChooserMandatory) return;
        clearTimeout(modeChooserCloseTimer);
        const hideNow = () => {
            modeChooserOverlay.classList.add('hidden');
            modeChooserOverlay.classList.remove('is-leaving');
            modeChooserOverlay.setAttribute('aria-hidden', 'true');
        };
        if (instant || prefersReducedMotion) {
            hideNow();
            return;
        }
        modeChooserOverlay.classList.add('is-leaving');
        modeChooserCloseTimer = setTimeout(hideNow, 220);
    }

    function needsModeChoice() {
        return !isGuestQrView && !normalizeKeepsakeMode(state?.keepsakeMode);
    }

    async function completeIntroDismissal(showWelcome = true) {
        finishIntro();
        const pendingHydrate = accountHydratePromise;
        if (pendingHydrate) {
            try { await pendingHydrate; } catch {}
            if (!currentUser || isGuestQrView) return;
        }
        if (pendingStyleChoice || needsModeChoice()) {
            openModeChooser({ mandatory: true });
            return;
        }
        if (showWelcome) {
            showToast(isGroupMode()
                ? 'Welcome back — your vibrant squad studio is ready! 🎉'
                : (isFriendMode()
                    ? 'Welcome back — your sunny friendship studio is ready!'
                    : 'Welcome back — let’s keep crafting your keepsake!'));
        }
    }

    introStartBtn?.addEventListener('click', () => completeIntroDismissal(true));
    introSkipBtn?.addEventListener('click', () => completeIntroDismissal(true));
    introPrevBtn?.addEventListener('click', () => goToIntroSlide(introIndex - 1));
    introNextBtn?.addEventListener('click', () => goToIntroSlide(introIndex + 1));
    introDots.forEach((dot, i) => {
        dot.addEventListener('click', () => goToIntroSlide(i));
    });
    modeChooserCloseBtn?.addEventListener('click', () => closeModeChooser());
    modeChooserOverlay?.addEventListener('click', (e) => {
        if (e.target === modeChooserOverlay) closeModeChooser();
    });
    modeChoiceCards.forEach((card) => {
        card.addEventListener('click', () => {
            const chosen = normalizeKeepsakeMode(card.dataset.modeChoice);
            if (chosen) applyModeChoice(chosen);
        });
    });
    modeSwitchBtn?.addEventListener('click', () => openModeChooser({ mandatory: false }));
    document.addEventListener('keydown', (e) => {
        if (modeChooserOverlay && !modeChooserOverlay.classList.contains('hidden')) {
            if (e.key === 'Escape' && !modeChooserMandatory) closeModeChooser();
            return;
        }
        if (!introActive) return;
        if (e.key === 'Escape') completeIntroDismissal(true);
        else if (e.key === 'ArrowRight') goToIntroSlide(introIndex + 1);
        else if (e.key === 'ArrowLeft') goToIntroSlide(introIndex - 1);
    });

    function splitCoupleNames(raw) {
        const text = String(raw || '').trim();
        if (!text) return ['', ''];
        const parts = text.split(/\s*(?:&|\+|♥|\band\b)\s*/i).map((s) => s.trim()).filter(Boolean);
        if (parts.length >= 2) return [parts[0], parts.slice(1).join(' ')];
        return [parts[0] || '', ''];
    }

    function composeCoupleNames() {
        const first = (partnerOneInput?.value || '').trim();
        const second = (partnerTwoInput?.value || '').trim();
        if (first && second) return `${first} & ${second}`;
        return first || second || '';
    }

    function updateCouplePreview() {
        if (!couplePreviewChip) return;
        if (isGroupMode()) {
            couplePreviewChip.textContent = String(state.groupName || '').trim() || 'Your squad';
            return;
        }
        couplePreviewChip.textContent = composeCoupleNames() || 'Your names';
    }

    function getShareEndpointTemplate() {
        if (typeof window.__LOVEREL_SHARE_ENDPOINT__ === 'string' && window.__LOVEREL_SHARE_ENDPOINT__.trim()) {
            return window.__LOVEREL_SHARE_ENDPOINT__.trim();
        }
        const meta = document.querySelector('meta[name="loverel-share-endpoint"]');
        return meta?.getAttribute('content')?.trim() || '';
    }

    function isConfiguredEndpoint(template) {
        return Boolean(template) && !template.includes('YOUR-ENDPOINT') && !template.includes('YOUR-WORKER');
    }

    function isValidShareId(id) {
        return /^[a-zA-Z0-9_-]{4,40}$/.test(String(id || '').trim());
    }

    function buildEndpointUrl(template, shareId) {
        const cleanId = encodeURIComponent(shareId);
        if (template.includes('{id}')) return template.replace('{id}', cleanId);
        return `${template.replace(/\/+$/, '')}/${cleanId}`;
    }

    async function hashPassword(password) {
        if (!window.crypto?.subtle) return password;
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
        return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }

    function getApiBase() {
        const template = getShareEndpointTemplate();
        if (!isConfiguredEndpoint(template)) return '';
        const base = template.replace(/\/keepsakes(?:\/.*)?$/i, '').replace(/\/+$/, '');
        return /^https?:\/\//i.test(base) ? base : '';
    }

    async function apiRequest(path, { method = 'GET', body, token, keepalive = false } = {}) {
        const base = getApiBase();
        if (!base) return { ok: false, network: true, status: 0, data: null };
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), 10000) : null;
        try {
            const res = await fetch(`${base}${path}`, {
                method,
                headers: {
                    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                },
                body: body !== undefined ? JSON.stringify(body) : undefined,
                cache: 'no-store',
                keepalive,
                ...(controller ? { signal: controller.signal } : {})
            });
            let data = null;
            try { data = await res.json(); } catch {}
            return { ok: res.ok, network: false, status: res.status, data };
        } catch {
            return { ok: false, network: true, status: 0, data: null };
        } finally {
            if (timer) clearTimeout(timer);
        }
    }

    function getRemoteSession(username) {
        const entry = getAccountsRegistry()[String(username || '').trim().toLowerCase()];
        if (!entry || !entry.remoteToken) return null;
        if (entry.remoteTokenExpiresAt && Date.now() >= Number(entry.remoteTokenExpiresAt)) return null;
        return { token: entry.remoteToken, expiresAt: Number(entry.remoteTokenExpiresAt) || 0 };
    }

    function updateRegistryRemoteSession(username, session) {
        const reg = getAccountsRegistry();
        const key = String(username || '').trim().toLowerCase();
        if (!key || !reg[key]) return;
        if (session) {
            reg[key] = { ...reg[key], remoteToken: session.token, remoteTokenExpiresAt: session.expiresAt || 0 };
        } else {
            const next = { ...reg[key] };
            delete next.remoteToken;
            delete next.remoteTokenExpiresAt;
            reg[key] = next;
        }
        saveAccountsRegistry(reg);
    }

    function cleanWfWord(val, fallback) {
        const cleaned = String(val || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 9);
        return cleaned || fallback || '';
    }

    function getThreeWfWords() {
        const current = Array.isArray(state?.wordFinderWords) ? state.wordFinderWords : [];
        return [
            cleanWfWord(wfWordInputs[0]?.value ?? current[0], DEFAULT_WF_WORDS[0]),
            cleanWfWord(wfWordInputs[1]?.value ?? current[1], DEFAULT_WF_WORDS[1]),
            cleanWfWord(wfWordInputs[2]?.value ?? current[2], DEFAULT_WF_WORDS[2])
        ];
    }

    function syncWfInputsFromState() {
        const words = [0, 1, 2].map((i) =>
            cleanWfWord(state.wordFinderWords?.[i], DEFAULT_WF_WORDS[i])
        );
        state.wordFinderWords = words;
        wfWordInputs.forEach((inp, i) => {
            if (inp) inp.value = words[i];
        });
    }

    function pickRandomIdea(pool, avoidKey) {
        if (!Array.isArray(pool) || !pool.length) return null;
        const keyOf = (item) => (typeof item === 'string' ? item : JSON.stringify(item));
        const candidates = pool.length > 1 ? pool.filter((item) => keyOf(item) !== keyOf(avoidKey)) : pool;
        const list = candidates.length ? candidates : pool;
        return list[Math.floor(Math.random() * list.length)];
    }

    function pickDistinctIdeas(pool, count) {
        const copy = [...(pool || [])];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        const out = [];
        for (let i = 0; i < count; i++) {
            if (copy.length) out.push(copy[i % copy.length]);
        }
        return out;
    }

    wfWordInputs.forEach((inp, idx) => {
        inp?.addEventListener('input', (e) => {
            const cleaned = String(e.target.value || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 9);
            e.target.value = cleaned;
            state.wordFinderWords = [0, 1, 2].map((i) =>
                i === idx
                    ? cleaned
                    : String(wfWordInputs[i]?.value || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 9)
            );
            e.target.classList.remove('!border-rose-500', 'ring-2', 'ring-rose-500/40');
            if (wfWordInputs.every((el) => !getWfWordIssue(cleanWfWord(el?.value, '')))) {
                wfWordsError?.classList.add('hidden');
            }
            syncAll();
        });
    });

    function stripEmailFromLeafNode(el) {
        if (!el || el.children.length > 0) return;
        const raw = (el.textContent || '').trim();
        if (!EMAIL_PATTERN.test(raw)) return;
        const cleaned = raw
            .replace(/[•|·\-–—]\s*[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '')
            .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\s*[•|·\-–—]?/gi, '')
            .trim();
        if (cleaned) {
            el.textContent = cleaned;
        } else {
            el.remove();
        }
    }

    (function cleanHeaderDisplay() {
        const header = document.querySelector('header');
        if (!header) return;
        const cleanNow = () => {
            header.querySelectorAll('[data-user-email], .user-email, .account-email, .header-email').forEach((n) => n.remove());
            header.querySelectorAll('span, div, a, p, button').forEach(stripEmailFromLeafNode);
        };
        cleanNow();
        new MutationObserver(cleanNow).observe(header, { childList: true, subtree: true, characterData: true });
    })();

    const ZODIAC_MAP = {
        aries: { name: 'Aries', icon: '♈' },
        taurus: { name: 'Taurus', icon: '♉' },
        gemini: { name: 'Gemini', icon: '♊' },
        cancer: { name: 'Cancer', icon: '♋' },
        leo: { name: 'Leo', icon: '♌' },
        virgo: { name: 'Virgo', icon: '♍' },
        libra: { name: 'Libra', icon: '♎' },
        scorpio: { name: 'Scorpio', icon: '♏' },
        sagittarius: { name: 'Sagittarius', icon: '♐' },
        capricorn: { name: 'Capricorn', icon: '♑' },
        aquarius: { name: 'Aquarius', icon: '♒' },
        pisces: { name: 'Pisces', icon: '♓' }
    };

    function extractYouTubeId(url) {
        if (!url) return '';
        const trimmed = url.trim();
        const patterns = [
            /(?:youtube\.com\/watch\?v=|youtube\.com\/watch\?.+&v=)([a-zA-Z0-9_-]{11})/,
            /youtu\.be\/([a-zA-Z0-9_-]{11})/,
            /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
            /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
            /music\.youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})/
        ];
        for (const re of patterns) {
            const match = trimmed.match(re);
            if (match && match[1]) return match[1];
        }
        return '';
    }

    function getPresetSVG(presetKey, index = 0) {
        const map = {
            c1: ['#1e1b4b', '#4c1d95', '#f472b6', formatMemoryChapterNumber(index), '✨'],
            c2: ['#3b0764', '#831843', '#fbbf24', formatMemoryChapterNumber(index), '☕'],
            c3: ['#064e3b', '#115e59', '#34d399', formatMemoryChapterNumber(index), '💖'],
            c4: ['#1e293b', '#334155', '#fb7185', formatMemoryChapterNumber(index), '🌹']
        };
        const [bg1, bg2, accent, titleText, emoji] = map[presetKey] || map.c1;
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1100" viewBox="0 0 900 1100">
            <defs>
                <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="${bg1}"/>
                    <stop offset="100%" stop-color="${bg2}"/>
                </linearGradient>
                <radialGradient id="glow" cx="50%" cy="45%" r="45%">
                    <stop offset="0%" stop-color="${accent}" stop-opacity="0.38"/>
                    <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
                </radialGradient>
            </defs>
            <rect width="900" height="1100" fill="url(#g)"/>
            <circle cx="450" cy="480" r="360" fill="url(#glow)"/>
            <circle cx="450" cy="480" r="185" fill="none" stroke="${accent}" stroke-opacity="0.28" stroke-width="2" stroke-dasharray="10 10"/>
            <text x="450" y="500" font-size="135" text-anchor="middle" dominant-baseline="middle">${emoji}</text>
            <text x="450" y="685" font-family="sans-serif" font-size="26" font-weight="700" fill="#ffffff" fill-opacity="0.72" text-anchor="middle" letter-spacing="6">${titleText.toUpperCase()}</text>
        </svg>`;
        return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
    }

    const now = new Date();
    const defaultStart = new Date(now.getFullYear(), now.getMonth() - 7, 14);
    const defaultStartStr = `${defaultStart.getFullYear()}-${String(defaultStart.getMonth() + 1).padStart(2, '0')}-${String(defaultStart.getDate()).padStart(2, '0')}`;

    function createDefaultState(mode = 'couple') {
        const normalizedMode = normalizeKeepsakeMode(mode) || 'couple';
        const isFriend = normalizedMode === 'friend';
        const isGroup = normalizedMode === 'group';
        const quoteSet = isGroup
            ? [GROUP_SLIDESHOW_QUOTE_IDEAS[0], GROUP_SLIDESHOW_QUOTE_IDEAS[3], GROUP_SLIDESHOW_QUOTE_IDEAS[24]]
            : (isFriend
                ? [FRIEND_SLIDESHOW_QUOTE_IDEAS[0], FRIEND_SLIDESHOW_QUOTE_IDEAS[2], FRIEND_SLIDESHOW_QUOTE_IDEAS[23]]
                : [SLIDESHOW_QUOTE_IDEAS[0], SLIDESHOW_QUOTE_IDEAS[3], SLIDESHOW_QUOTE_IDEAS[4]]);
        const cupidSet = isGroup
            ? GROUP_CUPID_QUESTION_IDEAS.slice(0, 3)
            : (isFriend ? FRIEND_CUPID_QUESTION_IDEAS.slice(0, 3) : CUPID_QUESTION_IDEAS.slice(0, 3));
        const memorySet = isGroup
            ? [GROUP_MEMORY_IDEAS[0], GROUP_MEMORY_IDEAS[1], GROUP_MEMORY_IDEAS[2]]
            : (isFriend ? [FRIEND_MEMORY_IDEAS[0], FRIEND_MEMORY_IDEAS[1], FRIEND_MEMORY_IDEAS[2]] : [
                {
                    imageTitle: 'Where It Started',
                    title: 'The Day Everything Changed',
                    caption: 'From our very first conversation, I knew there was something effortless and magical about being with you.'
                },
                {
                    imageTitle: 'Favorite Dates',
                    title: 'Late Night Laughs & Coffee Runs',
                    caption: 'Even the simplest errands and quiet evenings turn into my favorite memories whenever you are right beside me.'
                },
                {
                    imageTitle: 'Today & Always',
                    title: 'Still Falling Harder Every Month',
                    caption: 'Month after month, you remain my favorite notification, my biggest supporter, and my home.'
                }
            ]);
        return {
            keepsakeMode: isGroup ? 'group' : (isFriend ? 'friend' : 'couple'),
            groupName: isGroup ? DEFAULT_GROUP_NAME : '',
            theme: isGroup ? 'confetti' : (isFriend ? 'sunshine' : 'spotify'),
            enableKenBurns: true,
            coupleNames: isGroup
                ? ''
                : (isFriend ? `${DEFAULT_FRIEND_ONE} & ${DEFAULT_FRIEND_TWO}` : `${DEFAULT_PARTNER_ONE} & ${DEFAULT_PARTNER_TWO}`),
            introQuote: isGroup
                ? GROUP_INTRO_QUOTE_IDEAS[0]
                : (isFriend
                    ? FRIEND_INTRO_QUOTE_IDEAS[0]
                    : 'In a sea of millions, my favorite place to be is right next to you.'),
            slideshowQuotes: quoteSet.map((item, i) => ({ id: `q-${i + 1}`, date: item.date, quote: item.quote })),
            startDate: '',
            zodiacSign: 'auto',
            showZodiac: true,
            songTitle: '',
            artistName: '',
            youtubeUrl: '',
            videoSrc: '',
            cupidPairs: cupidSet.map((item, i) => ({ id: `cp-${i + 1}`, question: item.question, answer: item.answer })),
            wordFinderWords: [...DEFAULT_WF_WORDS],
            loveNote: isGroup
                ? GROUP_LOVE_NOTE_IDEAS[0]
                : (isFriend
                    ? FRIEND_LOVE_NOTE_IDEAS[0]
                    : 'Happy Monthsary, my love! Every single day with you feels like my favorite song on repeat. Thank you for being my safe place, my best friend, and my greatest adventure. Choosing you, palagi.'),
            memories: memorySet.map((item, i) => ({
                id: `mem-${i + 1}`,
                dateLabel: item.imageTitle,
                title: item.title,
                caption: item.caption,
                preset: `c${i + 1}`,
                image: ''
            }))
        };
    }

    let state = createDefaultState('couple');
    state.keepsakeMode = '';
    let activeCupidEditIdx = 0;
    let cupidEditorError = null;
    let lastLoadedIframeUrl = '';
    let lastFetchedYtId = '';

    function isLegacyDefaultStartDate(value) {
        const v = String(value || '').trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
        const today = new Date();
        for (let i = 0; i <= 13; i++) {
            const d = new Date(today.getFullYear(), today.getMonth() - i - 7, 14);
            const s = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            if (s === v) return true;
        }
        return false;
    }

    let calViewYear = now.getFullYear();
    let calViewMonth = now.getMonth();

    function parseIsoDate(iso) {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || '').trim());
        if (!m) return null;
        const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
        return Number.isNaN(d.getTime()) ? null : d;
    }

    function toIsoDate(dateObj) {
        return `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`;
    }

    function formatStartDateDisplay(iso) {
        const d = parseIsoDate(iso);
        if (!d) return '';
        return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    }

    function syncStartDateField() {
        if (!startDateInput) return;
        startDateInput.value = formatStartDateDisplay(state.startDate);
    }

    function positionStartDateCalendar() {
        if (!startDateCalendar || !startDateInput || startDateCalendar.classList.contains('hidden')) return;
        const rect = startDateInput.getBoundingClientRect();
        const panelW = startDateCalendar.offsetWidth || 300;
        const panelH = startDateCalendar.offsetHeight || 340;
        const margin = 12;
        let left = rect.left;
        if (left + panelW > window.innerWidth - margin) left = window.innerWidth - panelW - margin;
        left = Math.max(margin, left);
        let top = rect.bottom + 8;
        if (top + panelH > window.innerHeight - margin && rect.top - panelH - 8 > margin) {
            top = rect.top - panelH - 8;
        }
        top = Math.max(margin, Math.min(top, window.innerHeight - panelH - margin));
        startDateCalendar.style.left = `${Math.round(left)}px`;
        startDateCalendar.style.top = `${Math.round(top)}px`;
    }

    function setStartDateCalendarOpen(open) {
        if (!startDateCalendar) return;
        startDateCalendar.classList.toggle('hidden', !open);
        startDateInput?.classList.toggle('ring-2', open);
        startDateInput?.classList.toggle('ring-rose-500/30', open);
        if (startDateToggleBtn) startDateToggleBtn.setAttribute('aria-expanded', String(open));
        if (open) {
            renderStartDateCalendar();
            positionStartDateCalendar();
        }
    }

    if (startDateCalendar && startDateCalendar.parentElement !== document.body) {
        document.body.appendChild(startDateCalendar);
    }
    window.addEventListener('resize', positionStartDateCalendar);
    window.addEventListener('scroll', positionStartDateCalendar, true);

    function renderStartDateCalendar() {
        if (!startDateCalendar) return;
        const selectedIso = String(state.startDate || '');
        const todayIso = toIsoDate(new Date());
        const firstOfMonth = new Date(calViewYear, calViewMonth, 1);
        const monthName = firstOfMonth.toLocaleDateString('en-US', { month: 'long' });
        const todayYear = new Date().getFullYear();
        const selectedYear = selectedIso ? Number(selectedIso.slice(0, 4)) : 0;
        const maxYear = Math.max(todayYear + 1, calViewYear, Number.isFinite(selectedYear) ? selectedYear : 0);
        const minYear = Math.min(1950, calViewYear, selectedYear || 1950);
        const yearOptions = [];
        for (let year = maxYear; year >= minYear; year--) {
            yearOptions.push(`<option value="${year}"${year === calViewYear ? ' selected' : ''}>${year}</option>`);
        }
        const startDow = firstOfMonth.getDay();
        const daysInMonth = new Date(calViewYear, calViewMonth + 1, 0).getDate();
        const prevMonthDays = new Date(calViewYear, calViewMonth, 0).getDate();

        const cells = [];
        for (let i = 0; i < 42; i++) {
            let dayNum;
            let cellYear = calViewYear;
            let cellMonth = calViewMonth;
            let outside = false;
            if (i < startDow) {
                dayNum = prevMonthDays - startDow + i + 1;
                cellMonth -= 1;
                if (cellMonth < 0) { cellMonth = 11; cellYear -= 1; }
                outside = true;
            } else if (i >= startDow + daysInMonth) {
                dayNum = i - (startDow + daysInMonth) + 1;
                cellMonth += 1;
                if (cellMonth > 11) { cellMonth = 0; cellYear += 1; }
                outside = true;
            } else {
                dayNum = i - startDow + 1;
            }
            const iso = `${cellYear}-${String(cellMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const cls = ['date-cal-day'];
            if (outside) cls.push('is-outside');
            if (iso === todayIso) cls.push('is-today');
            if (iso === selectedIso) cls.push('is-selected');
            cells.push(`<button type="button" class="${cls.join(' ')}" data-cal-date="${iso}" aria-label="${iso}">${dayNum}</button>`);
        }

        startDateCalendar.innerHTML = `
            <div class="date-cal-panel">
                <div class="date-cal-head">
                    <button type="button" class="date-cal-nav" data-cal-nav="-1" aria-label="Previous month">‹</button>
                    <div class="date-cal-title-group">
                        <span class="date-cal-title">${monthName}</span>
                        <select class="date-cal-year" data-cal-year-select aria-label="Select year">${yearOptions.join('')}</select>
                    </div>
                    <button type="button" class="date-cal-nav" data-cal-nav="1" aria-label="Next month">›</button>
                </div>
                <div class="date-cal-weekdays">
                    ${['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => `<span class="date-cal-weekday">${d}</span>`).join('')}
                </div>
                <div class="date-cal-grid">${cells.join('')}</div>
                <div class="date-cal-foot">
                    <button type="button" class="date-cal-action" data-cal-clear>Clear</button>
                    <button type="button" class="date-cal-action date-cal-action--primary" data-cal-today>Today</button>
                </div>
            </div>
        `;
        positionStartDateCalendar();
    }

    function openStartDateCalendar() {
        if (!startDateCalendar) return;
        const base = parseIsoDate(state.startDate) || new Date();
        calViewYear = base.getFullYear();
        calViewMonth = base.getMonth();
        setStartDateCalendarOpen(true);
    }

    function applyStartDateSelection(iso) {
        state.startDate = iso || '';
        syncStartDateField();
        updateDetectedZodiacBadge();
        if (iso) clearInlineFieldError(startDateInput);
        syncAll();
        setStartDateCalendarOpen(false);
    }

    startDateInput?.addEventListener('click', () => {
        if (!startDateCalendar) return;
        if (startDateCalendar.classList.contains('hidden')) openStartDateCalendar();
        else setStartDateCalendarOpen(false);
    });

    startDateToggleBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!startDateCalendar) return;
        if (startDateCalendar.classList.contains('hidden')) openStartDateCalendar();
        else setStartDateCalendarOpen(false);
    });

    startDateCalendar?.addEventListener('click', (e) => {
        e.stopPropagation();
        const navBtn = e.target.closest('[data-cal-nav]');
        if (navBtn) {
            const delta = Number(navBtn.dataset.calNav) || 0;
            calViewMonth += delta;
            if (calViewMonth < 0) { calViewMonth = 11; calViewYear -= 1; }
            if (calViewMonth > 11) { calViewMonth = 0; calViewYear += 1; }
            renderStartDateCalendar();
            return;
        }
        if (e.target.closest('[data-cal-clear]')) {
            applyStartDateSelection('');
            return;
        }
        if (e.target.closest('[data-cal-today]')) {
            applyStartDateSelection(toIsoDate(new Date()));
            return;
        }
        const dayBtn = e.target.closest('[data-cal-date]');
        if (dayBtn) applyStartDateSelection(dayBtn.dataset.calDate);
    });

    startDateCalendar?.addEventListener('change', (e) => {
        const yearSelect = e.target.closest('[data-cal-year-select]');
        if (!yearSelect) return;
        const nextYear = Number(yearSelect.value);
        if (!Number.isFinite(nextYear)) return;
        calViewYear = nextYear;
        renderStartDateCalendar();
    });

    document.addEventListener('click', (e) => {
        if (!startDateCalendar || startDateCalendar.classList.contains('hidden')) return;
        if (e.target instanceof Node && !e.target.isConnected) return;
        if (e.target === startDateInput || startDateInput?.contains(e.target)) return;
        if (startDateCalendar.contains(e.target) || startDateToggleBtn?.contains(e.target)) return;
        setStartDateCalendarOpen(false);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && startDateCalendar && !startDateCalendar.classList.contains('hidden')) {
            setStartDateCalendarOpen(false);
        }
    });

    function resetEditorStateForAccountSwitch(nextState) {
        const requestedMode = normalizeKeepsakeMode(nextState?.keepsakeMode);
        const fresh = createDefaultState(requestedMode || 'couple');
        const merged = nextState
            ? {
                ...fresh,
                ...nextState,
                keepsakeMode: requestedMode,
                coupleNames: requestedMode === 'group' ? '' : (nextState.coupleNames ?? fresh.coupleNames),
                groupName: String(nextState.groupName || '').trim() || fresh.groupName,
                theme: mapThemeForMode(nextState.theme || fresh.theme, requestedMode || 'couple'),
                slideshowQuotes: Array.isArray(nextState.slideshowQuotes) && nextState.slideshowQuotes.length
                    ? nextState.slideshowQuotes.slice(0, MAX_QUOTES)
                    : fresh.slideshowQuotes,
                cupidPairs: Array.isArray(nextState.cupidPairs) && nextState.cupidPairs.length
                    ? nextState.cupidPairs
                    : fresh.cupidPairs,
                wordFinderWords: Array.isArray(nextState.wordFinderWords) && nextState.wordFinderWords.length
                    ? nextState.wordFinderWords
                    : fresh.wordFinderWords,
                memories: Array.isArray(nextState.memories) && nextState.memories.length
                    ? nextState.memories.slice(0, MAX_MEMORIES).map((m) => ({
                        ...m,
                        dateLabel: normalizeMemoryImageTitle(m?.dateLabel ?? m?.dl ?? '')
                    }))
                    : fresh.memories
            }
            : { ...fresh, keepsakeMode: '' };

        // Accounts saved with the old built-in template defaults ("Alex & Sam",
        // pre-filled start date and HAPPY / MONTHSARY / BABY) are moved to the new defaults.
        if (merged.coupleNames === 'Alex & Sam') {
            merged.coupleNames = fresh.coupleNames;
        }
        if (isLegacyDefaultStartDate(merged.startDate)) merged.startDate = '';
        const legacyWf = Array.isArray(merged.wordFinderWords)
            ? merged.wordFinderWords.map((w) => String(w || '').toUpperCase().trim()).join(',')
            : '';
        if (legacyWf === 'HAPPY,MONTHSARY,BABY') merged.wordFinderWords = ['', '', ''];
        if (merged.songTitle === 'Palagi' && merged.artistName === 'TJ Monterde' && !(merged.youtubeUrl || '').trim()) {
            merged.songTitle = '';
            merged.artistName = '';
        }

        Object.keys(state).forEach((key) => delete state[key]);
        Object.assign(state, merged);
        activeCupidEditIdx = 0;
        lastLoadedIframeUrl = '';
        lastFetchedYtId = '';
        quotaToastShown = false;
        if (keepsakeQrCodeEl) keepsakeQrCodeEl.innerHTML = '';
    }

    function getAccountsRegistry() {
        try {
            return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '{}');
        } catch {
            return {};
        }
    }

    function saveAccountsRegistry(reg) {
        try {
            localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(reg));
        } catch {}
    }

    function getUserDataKey(username) {
        return `${ACCOUNT_DATA_PREFIX}${username.trim().toLowerCase()}`;
    }

    function autoSaveUserData() {
        if (!currentUser || isGuestQrView) return;
        try {
            localStorage.setItem(getUserDataKey(currentUser), JSON.stringify({
                savedAt: new Date().toISOString(),
                shareId: activeShareId || '',
                state
            }));
            quotaToastShown = false;
        } catch {
            if (!quotaToastShown) {
                quotaToastShown = true;
                showToast('Storage full: photos may not persist after refresh.', true);
            }
        }
    }

    function loadUserDataOrDefault(username) {
        const raw = localStorage.getItem(getUserDataKey(username));
        if (!raw) {
            sessionLocalSavedAt = 0;
            activeShareId = '';
            resetEditorStateForAccountSwitch(null);
            return false;
        }
        try {
            const parsed = JSON.parse(raw);
            sessionLocalSavedAt = Date.parse(parsed?.savedAt || '') || 0;
            activeShareId = parsed?.shareId || '';
            const saved = parsed?.state || parsed;
            resetEditorStateForAccountSwitch(saved);
            return true;
        } catch {
            sessionLocalSavedAt = 0;
            activeShareId = '';
            resetEditorStateForAccountSwitch(null);
            return false;
        }
    }

    function setPasswordVisibility(visible) {
        if (!authPasswordInput || !authPasswordToggleBtn) return;
        authPasswordInput.type = visible ? 'text' : 'password';
        authPasswordToggleBtn.setAttribute('aria-pressed', String(visible));
        authPasswordToggleBtn.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
        authPasswordToggleBtn.title = visible ? 'Hide password' : 'Show password';
    }

    authPasswordToggleBtn?.addEventListener('click', () => {
        setPasswordVisibility(authPasswordInput.type === 'password');
    });

    const USERNAME_MIN_LENGTH = 3;
    const USERNAME_MAX_LENGTH = 20;
    const USERNAME_PATTERN = /^[A-Za-z0-9._-]+$/;
    const PASSWORD_MIN_LENGTH = 6;
    const PASSWORD_MAX_LENGTH = 64;

    function getUsernameError(value) {
        const username = (value || '').trim();
        if (!username) return 'Username is required.';
        if (username.length < USERNAME_MIN_LENGTH) return `Username must be at least ${USERNAME_MIN_LENGTH} characters.`;
        if (username.length > USERNAME_MAX_LENGTH) return `Username must be at most ${USERNAME_MAX_LENGTH} characters.`;
        if (!USERNAME_PATTERN.test(username)) return 'Username can only use letters, numbers, dots, underscores and hyphens (no spaces).';
        if (!/[A-Za-z0-9]/.test(username)) return 'Username must include at least one letter or number.';
        return '';
    }

    function getPasswordError(value) {
        const password = value || '';
        if (!password) return 'Password is required.';
        if (password.length < PASSWORD_MIN_LENGTH) return `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`;
        if (password.length > PASSWORD_MAX_LENGTH) return `Password must be at most ${PASSWORD_MAX_LENGTH} characters.`;
        return '';
    }

    function setAuthFieldError(field, message) {
        const input = field === 'username' ? authUsernameInput : authPasswordInput;
        const errorEl = field === 'username' ? authUsernameError : authPasswordError;
        if (!input || !errorEl) return;
        if (message) {
            errorEl.textContent = message;
            errorEl.classList.remove('hidden');
            input.classList.add('form-input--invalid');
            input.setAttribute('aria-invalid', 'true');
        } else {
            errorEl.textContent = '';
            errorEl.classList.add('hidden');
            input.classList.remove('form-input--invalid');
            input.removeAttribute('aria-invalid');
        }
    }

    function clearAuthFieldErrors() {
        setAuthFieldError('username', '');
        setAuthFieldError('password', '');
    }

    function clearAuthError() {
        authErrorText.classList.add('hidden');
        authErrorText.textContent = '';
    }

    function showAuthError(message) {
        authErrorText.textContent = message;
        authErrorText.classList.remove('hidden');
    }

    function updateAuthLengthHints() {
        const usernameLength = authUsernameInput.value.trim().length;
        const passwordLength = authPasswordInput.value.length;
        if (authUsernameCount) {
            authUsernameCount.textContent = String(usernameLength);
            authUsernameCount.classList.toggle('is-over', usernameLength > USERNAME_MAX_LENGTH);
        }
        if (authPasswordCount) {
            authPasswordCount.textContent = String(passwordLength);
            authPasswordCount.classList.toggle('is-over', passwordLength > PASSWORD_MAX_LENGTH);
        }
    }

    authUsernameInput.addEventListener('input', () => {
        updateAuthLengthHints();
        clearAuthError();
        if (!authUsernameError.classList.contains('hidden')) {
            setAuthFieldError('username', getUsernameError(authUsernameInput.value));
        }
    });
    authUsernameInput.addEventListener('blur', () => {
        if (authUsernameInput.value.trim()) {
            setAuthFieldError('username', getUsernameError(authUsernameInput.value));
        }
    });
    authPasswordInput.addEventListener('input', () => {
        updateAuthLengthHints();
        clearAuthError();
        if (!authPasswordError.classList.contains('hidden')) {
            setAuthFieldError('password', getPasswordError(authPasswordInput.value));
        }
    });
    authPasswordInput.addEventListener('blur', () => {
        if (authPasswordInput.value) {
            setAuthFieldError('password', getPasswordError(authPasswordInput.value));
        }
    });

    function setAuthMode(mode) {
        authMode = mode;
        clearAuthError();
        clearAuthFieldErrors();
        updateAuthLengthHints();
        setPasswordVisibility(false);

        const isLogin = mode === 'login';
        modeLoginTabBtn.classList.toggle('auth-tab--active', isLogin);
        modeRegisterTabBtn.classList.toggle('auth-tab--active', !isLogin);
        modeLoginTabBtn.setAttribute('aria-selected', String(isLogin));
        modeRegisterTabBtn.setAttribute('aria-selected', String(!isLogin));

        authSubtitleText.textContent = isLogin
            ? 'Sign in to open your saved keepsake studio.'
            : 'Create an account and start from a ready-made template.';
        authSubmitBtn.textContent = isLogin ? 'Login & Open Studio' : 'Create Account & Start';
        authUsernameInput.placeholder = isLogin ? 'e.g., alexandsam' : 'Pick a username (e.g., alexandsam)';
        authPasswordInput.placeholder = isLogin ? 'Enter your password' : 'Create a password / passcode';
        authPasswordInput.autocomplete = isLogin ? 'current-password' : 'new-password';
    }

    modeLoginTabBtn.addEventListener('click', () => setAuthMode('login'));
    modeRegisterTabBtn.addEventListener('click', () => setAuthMode('register'));

    function stopIdleLogoutWatch() {
        if (idleLogoutInterval !== null) {
            clearInterval(idleLogoutInterval);
            idleLogoutInterval = null;
        }
    }

    function checkIdleLogout() {
        if (!currentUser || isGuestQrView) {
            stopIdleLogoutWatch();
            return;
        }
        if (Date.now() - lastIdleActivityAt >= IDLE_LOGOUT_MS) {
            logoutCurrentUser('inactivity');
        }
    }

    function startIdleLogoutWatch() {
        stopIdleLogoutWatch();
        if (!currentUser || isGuestQrView) return;
        lastIdleActivityAt = Date.now();
        idleLogoutInterval = setInterval(checkIdleLogout, 1000);
    }

    function noteIdleActivity() {
        if (!currentUser || isGuestQrView) return;
        lastIdleActivityAt = Date.now();
    }

    function logoutCurrentUser(reason = 'manual') {
        const wasGuest = isGuestQrView;
        stopIdleLogoutWatch();
        autoSaveUserData();
        flushRemoteOnLogout(wasGuest);
        clearTimeout(autoPublishTimer);
        autoPublishQueued = false;
        setAutoSaveStatus('idle', 'Auto-save is on');
        stopAllIframeMedia(true);
        closeCenteredWholeModal();
        finishIntro(true);
        modeChooserMandatory = false;
        pendingStyleChoice = false;
        closeModeChooser(true);
        resetEditorStateForAccountSwitch(null);
        applyModeUI();
        activeShareId = '';
        isGuestQrView = false;
        currentUser = '';
        localStorage.removeItem(SESSION_KEY);
        mainAppWorkspace.classList.add('hidden');
        authGateScreen.classList.remove('hidden');
        authUsernameInput.value = '';
        authPasswordInput.value = '';
        setAuthMode('login');
        if (wasGuest) {
            showToast('Exited keepsake view.');
        } else if (reason === 'expired') {
            showToast('Your session expired — please log in again.', true);
        } else if (reason === 'inactivity') {
            showToast('Logged out automatically after 5 minutes of inactivity.');
        } else {
            showToast('Saved & logged out.');
        }
    }

    function enterWorkspaceForUser(username, isNewAccount = false, showIntro = true) {
        pendingStyleChoice = Boolean(showIntro);
        stopAllIframeMedia(true);
        closeCenteredWholeModal();
        isGuestQrView = false;
        currentUser = username;
        localStorage.setItem(SESSION_KEY, currentUser);

        loadUserDataOrDefault(currentUser);
        if (!isValidShareId(activeShareId)) {
            activeShareId = generateShareId();
        }
        autoSaveUserData();

        authGateScreen.classList.add('hidden');
        mainAppWorkspace.classList.remove('hidden');

        currentStep = 0;
        refreshInputsFromState();
        syncAll(true);
        renderStepView();

        if (showIntro) {
            openIntro();
        } else if (needsModeChoice()) {
            openModeChooser({ mandatory: true });
        }
        startIdleLogoutWatch();
        startAccountHydrate(currentUser);
    }

    authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = authUsernameInput.value.trim();
        const password = authPasswordInput.value;
        const cleanKey = username.toLowerCase();

        clearAuthError();

        if (!username || !password) {
            setAuthFieldError('username', username ? '' : 'Username is required.');
            setAuthFieldError('password', password ? '' : 'Password is required.');
            showAuthError('Please enter both username and password.');
            return;
        }

        const usernameError = getUsernameError(username);
        const passwordError = getPasswordError(password);
        const hasFormatError = Boolean(usernameError || passwordError);

        if (authMode === 'register' && hasFormatError) {
            setAuthFieldError('username', usernameError);
            setAuthFieldError('password', passwordError);
            showAuthError(usernameError || passwordError);
            return;
        }

        const registry = getAccountsRegistry();
        const passwordHash = await hashPassword(password);

        if (authMode === 'register') {
            if (registry[cleanKey]) {
                setAuthFieldError('username', 'That username is already taken.');
                setAuthFieldError('password', '');
                showAuthError('That account already exists. Switch to Login instead.');
                return;
            }
            setAuthFieldError('username', '');
            setAuthFieldError('password', '');

            let remoteSession = null;
            let remoteName = username;
            if (getApiBase()) {
                const remote = await apiRequest('/auth/register', { method: 'POST', body: { username, password } });
                if (remote.ok && remote.data?.token) {
                    remoteSession = { token: remote.data.token, expiresAt: remote.data.expiresAt || 0 };
                    remoteName = remote.data.username || username;
                } else if (remote.status === 409) {
                    setAuthFieldError('username', 'That username is already taken.');
                    setAuthFieldError('password', '');
                    showAuthError('That account already exists online. Switch to Login instead.');
                    return;
                } else if (remote.status === 400 && remote.data?.error === 'invalid_username') {
                    setAuthFieldError('username', 'Use 3–20 letters, numbers, dots, underscores or hyphens.');
                    showAuthError('That username is not valid.');
                    return;
                } else if (remote.status === 400 && remote.data?.error === 'invalid_password') {
                    setAuthFieldError('password', 'Password must be 6–64 characters.');
                    showAuthError('Please choose a 6–64 character password.');
                    return;
                }
            }

            const entry = {
                username: remoteName,
                passwordHash,
                createdAt: new Date().toISOString()
            };
            if (remoteSession) {
                entry.remoteToken = remoteSession.token;
                entry.remoteTokenExpiresAt = remoteSession.expiresAt;
            }
            registry[cleanKey] = entry;
            saveAccountsRegistry(registry);
            enterWorkspaceForUser(remoteName, true);
            showToast(`Account created for ${remoteName}!`);
        } else {
            const existing = registry[cleanKey];
            const matchesHash = existing && existing.passwordHash && existing.passwordHash === passwordHash;
            const matchesLegacy = existing && !existing.passwordHash && existing.password === password;
            const localMatches = Boolean(matchesHash || matchesLegacy);

            if (getApiBase()) {
                const remote = await apiRequest('/auth/login', { method: 'POST', body: { username, password } });
                if (remote.ok && remote.data?.token) {
                    const displayName = remote.data.username || existing?.username || username;
                    const prevEntry = existing || {};
                    const nextEntry = {
                        ...prevEntry,
                        username: displayName,
                        passwordHash: prevEntry.passwordHash || passwordHash,
                        createdAt: prevEntry.createdAt || new Date().toISOString(),
                        remoteToken: remote.data.token,
                        remoteTokenExpiresAt: remote.data.expiresAt || 0
                    };
                    delete nextEntry.password;
                    registry[cleanKey] = nextEntry;
                    saveAccountsRegistry(registry);
                    setAuthFieldError('username', '');
                    setAuthFieldError('password', '');
                    enterWorkspaceForUser(displayName, false);
                    showToast(`Welcome back, ${displayName}!`);
                    return;
                }
                if (remote.status === 401) {
                    if (localMatches) {
                        // Local-only account from before cloud sync: create it online now.
                        const provision = await apiRequest('/auth/register', { method: 'POST', body: { username: existing.username || username, password } });
                        if (provision.ok && provision.data?.token) {
                            const displayName = provision.data.username || existing.username || username;
                            registry[cleanKey] = {
                                username: displayName,
                                passwordHash: existing.passwordHash || passwordHash,
                                createdAt: existing.createdAt || new Date().toISOString(),
                                remoteToken: provision.data.token,
                                remoteTokenExpiresAt: provision.data.expiresAt || 0
                            };
                            saveAccountsRegistry(registry);
                            setAuthFieldError('username', '');
                            setAuthFieldError('password', '');
                            enterWorkspaceForUser(displayName, false);
                            showToast(`Welcome back, ${displayName}!`);
                            return;
                        }
                        if (provision.status === 409) {
                            setAuthFieldError('username', '');
                            setAuthFieldError('password', 'Incorrect password for this account.');
                            showAuthError('Incorrect password for this account.');
                            return;
                        }
                        // Cloud unreachable while provisioning: continue with the local account below.
                    } else {
                        if (hasFormatError) {
                            setAuthFieldError('username', usernameError);
                            setAuthFieldError('password', passwordError);
                            showAuthError(usernameError || passwordError);
                            return;
                        }
                        setAuthFieldError('username', '');
                        setAuthFieldError('password', '');
                        showAuthError(existing ? 'Incorrect password for this account.' : 'Incorrect username or password. Click "Create Account" to register first.');
                        return;
                    }
                }
                // Cloud unavailable (network/server error): fall back to the local account check below.
            }

            if (!localMatches) {
                if (hasFormatError) {
                    setAuthFieldError('username', usernameError);
                    setAuthFieldError('password', passwordError);
                    showAuthError(usernameError || passwordError);
                    return;
                }
                setAuthFieldError('username', '');
                setAuthFieldError('password', '');
                showAuthError(existing ? 'Incorrect password for this account.' : 'Account not found. Click "Create Account" to register first.');
                return;
            }
            setAuthFieldError('username', '');
            setAuthFieldError('password', '');
            if (matchesLegacy) {
                registry[cleanKey] = { ...existing, passwordHash };
                delete registry[cleanKey].password;
                saveAccountsRegistry(registry);
            }
            enterWorkspaceForUser(existing.username || username, false);
            showToast(`Welcome back, ${existing.username || username}!`);
        }
    });

    logoutBtn.addEventListener('click', () => logoutCurrentUser('manual'));

    IDLE_ACTIVITY_EVENTS.forEach((evt) => {
        window.addEventListener(evt, noteIdleActivity, { passive: true, capture: true });
    });
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') checkIdleLogout();
    });
    window.addEventListener('focus', checkIdleLogout);

    function applyModeUI() {
        const mode = getKeepsakeMode();
        const text = MODE_TEXT[mode];

        if (normalizeKeepsakeMode(state.keepsakeMode)) {
            document.body.dataset.keepsakeMode = mode;
        } else {
            document.body.removeAttribute('data-keepsake-mode');
        }

        if (modeSwitchIcon) modeSwitchIcon.textContent = text.studioIcon;
        if (modeSwitchLabel) modeSwitchLabel.textContent = text.studioButton;

        if (groupNameField) groupNameField.classList.toggle('hidden', mode !== 'group');
        if (groupNameInput && mode !== 'group') groupNameInput.value = state.groupName || '';
        if (pairFieldsRow) pairFieldsRow.classList.toggle('hidden', mode === 'group');

        document.querySelectorAll('.theme-btn').forEach((btn) => {
            const btnMode = normalizeKeepsakeMode(btn.dataset.modeTheme) || 'couple';
            const visible = btnMode === mode;
            btn.classList.toggle('hidden', !visible);
            btn.classList.toggle('is-active', visible && btn.dataset.theme === state.theme);
        });

        document.querySelectorAll('[data-mode-text]').forEach((el) => {
            const value = text[el.dataset.modeText];
            if (value !== undefined) el.textContent = value;
        });
        document.querySelectorAll('[data-mode-placeholder]').forEach((el) => {
            const value = text[el.dataset.modePlaceholder];
            if (value !== undefined) el.setAttribute('placeholder', value);
        });
        if (playableRewindIframe) playableRewindIframe.title = text.iframeTitle;

        modeChoiceCards.forEach((card) => {
            card.classList.toggle('is-current', normalizeKeepsakeMode(state.keepsakeMode) === card.dataset.modeChoice);
        });
    }

    function applyModeChoice(rawMode) {
        const chosen = normalizeKeepsakeMode(rawMode);
        if (!chosen || isGuestQrView) return;
        const previousMode = normalizeKeepsakeMode(state.keepsakeMode);
        if (previousMode === chosen) {
            modeChooserMandatory = false;
            pendingStyleChoice = false;
            closeModeChooser(true);
            showToast(chosen === 'group'
                ? 'Squad mode kept — your vibrant squad studio is ready! 🎉'
                : (chosen === 'friend'
                    ? 'Friendship mode kept — your sunny studio is ready!'
                    : 'Couple mode kept — your romantic studio is ready!'));
            return;
        }

        const prevDefaults = createDefaultState(previousMode || 'couple');
        const nextDefaults = createDefaultState(chosen);
        const sameText = (a, b) => String(a ?? '').trim() === String(b ?? '').trim();
        const sameQuotes = (list, defs) =>
            Array.isArray(list) && list.length === defs.length &&
            list.every((q, i) => sameText(q?.date, defs[i].date) && sameText(q?.quote, defs[i].quote));
        const sameCupid = (list, defs) =>
            Array.isArray(list) && list.length === defs.length &&
            list.every((p, i) => sameText(p?.question, defs[i].question) && sameText(p?.answer, defs[i].answer));
        const sameMemories = (list, defs) =>
            Array.isArray(list) && list.length === defs.length &&
            list.every((m, i) => !m?.image &&
                sameText(m?.dateLabel, defs[i].dateLabel) &&
                sameText(m?.title, defs[i].title) &&
                sameText(m?.caption, defs[i].caption));

        const prevNames = splitCoupleNames(prevDefaults.coupleNames);
        const nextNames = splitCoupleNames(nextDefaults.coupleNames);
        const curNames = splitCoupleNames(state.coupleNames);
        const swapName = (cur, prevDef, nextDef) =>
            !String(cur || '').trim() || String(cur).trim().toLowerCase() === String(prevDef || '').trim().toLowerCase() ? nextDef : cur;
        state.coupleNames = chosen === 'group'
            ? ''
            : `${swapName(curNames[0], prevNames[0], nextNames[0])} & ${swapName(curNames[1], prevNames[1], nextNames[1])}`;
        state.groupName = swapName(state.groupName, prevDefaults.groupName, nextDefaults.groupName);
        state.introQuote = sameText(state.introQuote, prevDefaults.introQuote)
            ? nextDefaults.introQuote
            : state.introQuote;
        if (sameQuotes(state.slideshowQuotes, prevDefaults.slideshowQuotes)) {
            state.slideshowQuotes = nextDefaults.slideshowQuotes;
        }
        if (sameCupid(state.cupidPairs, prevDefaults.cupidPairs)) {
            state.cupidPairs = nextDefaults.cupidPairs;
        }
        state.loveNote = sameText(state.loveNote, prevDefaults.loveNote)
            ? nextDefaults.loveNote
            : state.loveNote;
        if (sameMemories(state.memories, prevDefaults.memories)) {
            state.memories = nextDefaults.memories;
        }
        state.theme = previousMode ? mapThemeForMode(state.theme, chosen) : nextDefaults.theme;
        state.keepsakeMode = chosen;

        clearStepInlineErrors();
        activeCupidEditIdx = 0;
        refreshInputsFromState();
        syncAll(true);
        autoSaveUserData();
        modeChooserMandatory = false;
        pendingStyleChoice = false;
        closeModeChooser(true);
        showToast(chosen === 'group'
            ? 'Squad mode on — your studio is now vibrant & playful! 🎉'
            : (chosen === 'friend'
                ? 'Friendship mode on — your studio is now sunny & warm!'
                : 'Couple mode on — your romantic studio is ready!'));
    }

    function refreshInputsFromState() {
        const [firstPartner, secondPartner] = splitCoupleNames(state.coupleNames);
        partnerOneInput.value = firstPartner;
        partnerTwoInput.value = secondPartner;
        if (groupNameInput) groupNameInput.value = state.groupName || '';
        updateCouplePreview();

        syncStartDateField();
        setStartDateCalendarOpen(false);
        zodiacSelect.value = state.zodiacSign || 'auto';
        showZodiacToggle.checked = Boolean(state.showZodiac);
        introQuoteInput.value = state.introQuote || '';
        youtubeMusicInput.value = state.youtubeUrl || '';
        songTitleInput.value = state.songTitle || '';
        artistNameInput.value = state.artistName || '';
        loveNoteInput.value = state.loveNote || '';
        charCounter.textContent = `${(state.loveNote || '').length} / 260`;
        enableKenBurnsToggle.checked = Boolean(state.enableKenBurns);
        syncWfInputsFromState();

        applyModeUI();

        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.classList.toggle('is-active', btn.dataset.theme === state.theme);
        });

        activeCupidEditIdx = 0;
        updateDetectedZodiacBadge();
        renderSlideshowQuotesEditor();
        renderCupidSingleEditor();
        renderMemoryEditorList();
    }

    function applySharedPayloadToState(payload) {
        if (!payload || typeof payload !== 'object') {
            resetEditorStateForAccountSwitch(null);
            applyModeUI();
            return;
        }

        const src = payload.state && typeof payload.state === 'object' ? payload.state : payload;
        const requestedMode = normalizeKeepsakeMode(src.md ?? src.keepsakeMode) || 'couple';
        const base = createDefaultState(requestedMode);
        const quotesSrc = Array.isArray(src.sq) ? src.sq : src.slideshowQuotes;
        const cupidSrc = Array.isArray(src.cqs) ? src.cqs : src.cupidPairs;
        const wfSrc = Array.isArray(src.wf) ? src.wf : src.wordFinderWords;
        const memSrc = Array.isArray(src.m) ? src.m : src.memories;

        const merged = {
            ...base,
            keepsakeMode: requestedMode,
            theme: src.t || src.theme || base.theme,
            enableKenBurns: src.k !== undefined ? src.k !== 0 : (src.enableKenBurns !== false),
            coupleNames: requestedMode === 'group' ? '' : (src.n || src.coupleNames || base.coupleNames),
            groupName: String(src.gn ?? src.groupName ?? base.groupName ?? '').trim(),
            introQuote: src.q || src.introQuote || base.introQuote,
            slideshowQuotes: Array.isArray(quotesSrc) && quotesSrc.length
                ? quotesSrc.map((item, i) => ({
                    id: `q-qr-${i}`,
                    date: item.dt ?? item.date ?? '',
                    quote: item.qt ?? item.quote ?? ''
                }))
                : base.slideshowQuotes,
            startDate: src.d || src.startDate || base.startDate,
            showZodiac: src.z !== undefined ? src.z !== 0 : (src.showZodiac !== false),
            zodiacSign: src.zs || src.zodiacSign || 'auto',
            songTitle: src.s || src.songTitle || base.songTitle,
            artistName: src.a || src.artistName || base.artistName,
            youtubeUrl: (src.yt || src.youtubeId)
                ? `https://www.youtube.com/watch?v=${src.yt || src.youtubeId}`
                : (src.youtubeUrl || ''),
            videoSrc: /^https?:\/\//i.test((src.vs || src.videoSrc || '').trim())
                ? (src.vs || src.videoSrc).trim()
                : '',
            cupidPairs: Array.isArray(cupidSrc) && cupidSrc.length
                ? cupidSrc.slice(0, MAX_CUPID_PAIRS).map((p, i) => ({
                    id: `cp-qr-${i}`,
                    question: p.q ?? p.question ?? '',
                    answer: p.a ?? p.answer ?? ''
                }))
                : base.cupidPairs,
            wordFinderWords: Array.isArray(wfSrc) && wfSrc.length
                ? [0, 1, 2].map((i) => cleanWfWord(wfSrc[i], ''))
                : base.wordFinderWords,
            loveNote: src.l || src.loveNote || base.loveNote,
            memories: Array.isArray(memSrc) && memSrc.length
                ? memSrc.slice(0, MAX_MEMORIES).map((m, i) => ({
                    id: `mem-qr-${i}`,
                    dateLabel: normalizeMemoryImageTitle(m.dl ?? m.dateLabel ?? '') || base.memories[i % base.memories.length].dateLabel,
                    title: m.ti ?? m.title ?? `Memory #${i + 1}`,
                    caption: m.ca ?? m.caption ?? base.memories[i % base.memories.length].caption,
                    preset: m.pr || m.preset || 'c1',
                    image: /^https?:\/\//i.test((m.im ?? m.image ?? '').trim())
                        ? (m.im ?? m.image).trim()
                        : ''
                }))
                : base.memories
        };
        resetEditorStateForAccountSwitch(merged);
    }

    function handleRemoteUnauthorized(username) {
        if (!currentUser || isGuestQrView) return;
        if (String(username || '').trim().toLowerCase() !== currentUser.trim().toLowerCase()) return;
        updateRegistryRemoteSession(username, null);
        logoutCurrentUser('expired');
    }

    async function pushCurrentAccountRecord(username = currentUser, { force = false } = {}) {
        if (!username || isGuestQrView) return true;
        const apiBase = getApiBase();
        const session = getRemoteSession(username);
        if (!apiBase || !session) return true;
        if (accountHydratePending && !force) return true;
        const record = {
            v: 1,
            savedAt: new Date().toISOString(),
            shareId: activeShareId || '',
            state
        };
        const res = await apiRequest('/keepsakes/me', { method: 'PUT', body: record, token: session.token });
        if (res.status === 401) {
            handleRemoteUnauthorized(username);
            return false;
        }
        return res.ok;
    }

    function flushRemoteOnLogout(wasGuest = false) {
        if (wasGuest || !currentUser) return;
        const username = currentUser;
        const session = getRemoteSession(username);
        const apiBase = getApiBase();
        updateRegistryRemoteSession(username, null);
        if (!session || !apiBase) return;
        const skipSave = accountHydratePending;
        const bodyText = skipSave ? '' : JSON.stringify({
            v: 1,
            savedAt: new Date().toISOString(),
            shareId: activeShareId || '',
            state
        });
        (async () => {
            if (!skipSave) {
                try {
                    await fetch(`${apiBase}/keepsakes/me`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.token}` },
                        body: bodyText,
                        keepalive: true
                    });
                } catch {}
            }
            try {
                await fetch(`${apiBase}/auth/logout`, {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${session.token}` },
                    keepalive: true
                });
            } catch {}
        })();
    }

    function startAccountHydrate(username) {
        if (!username || isGuestQrView) return Promise.resolve();
        const apiBase = getApiBase();
        const session = getRemoteSession(username);
        if (!apiBase || !session) return Promise.resolve();
        accountHydratePending = true;
        accountHydratePromise = (async () => {
            try {
                const res = await apiRequest('/keepsakes/me', { token: session.token });
                if (res.status === 401) {
                    handleRemoteUnauthorized(username);
                    return;
                }
                if (res.status === 404) {
                    if (sessionLocalSavedAt) await pushCurrentAccountRecord(username, { force: true });
                    return;
                }
                if (!res.ok) return;
                const record = res.data;
                if (!record || typeof record !== 'object' || !record.state || typeof record.state !== 'object') return;
                const remoteSavedAt = Date.parse(record.savedAt || '') || 0;
                if (sessionLocalSavedAt && sessionLocalSavedAt > remoteSavedAt) {
                    await pushCurrentAccountRecord(username, { force: true });
                    return;
                }
                resetEditorStateForAccountSwitch(record.state);
                activeShareId = isValidShareId(record.shareId) ? record.shareId : '';
                autoSaveUserData();
                refreshInputsFromState();
                renderQRPassCard();
                scheduleAutoPublish();
            } catch {}
        })().finally(() => {
            accountHydratePending = false;
            accountHydratePromise = null;
        });
        return accountHydratePromise;
    }

    function base64UrlToBytes(b64url) {
        const padded = b64url.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64url.length + 3) % 4);
        const bin = atob(padded);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return bytes;
    }

    async function fetchSharedPayloadById(shareId) {
        const cleanId = String(shareId || '').trim();
        if (!isValidShareId(cleanId)) {
            return { ok: false, reason: 'invalid_id', payload: null };
        }

        const template = getShareEndpointTemplate();
        if (isConfiguredEndpoint(template)) {
            const target = buildEndpointUrl(template, cleanId);
            try {
                const res = await fetch(target, { cache: 'no-store' });
                if (res.ok) {
                    const payload = await res.json();
                    return { ok: true, reason: 'remote', payload };
                }
                if (res.status === 404) {
                    return { ok: false, reason: 'not_found', payload: null };
                }
                return { ok: false, reason: `http_${res.status}`, payload: null };
            } catch {
                return { ok: false, reason: 'network_error', payload: null };
            }
        }

        try {
            const rawLocal =
                localStorage.getItem(`loverel_share_${cleanId}`) ||
                localStorage.getItem(`loverel_keepsake_${cleanId}`);
            if (rawLocal) {
                return { ok: true, reason: 'local_only', payload: JSON.parse(rawLocal) };
            }
        } catch {}

        return { ok: false, reason: 'no_backend', payload: null };
    }

    async function decodeSharedHashParams() {
        const rawHash = (window.location.hash || '').replace(/^#/, '');
        const rawQuery = (window.location.search || '').replace(/^\?/, '');
        const combined = [rawHash, rawQuery].filter(Boolean).join('&');
        if (!combined) return null;

        const params = new URLSearchParams(combined);
        const hasQrFlag = params.get('qr') === '1';
        const shareId = (params.get('id') || params.get('share') || '').trim();
        const coupleParam = params.get('couple');
        const zParam = params.get('z');
        const dataParam = params.get('data');

        if (!hasQrFlag && !shareId && !coupleParam && !zParam && !dataParam) return null;

        if (shareId) {
            const result = await fetchSharedPayloadById(shareId);
            return {
                isQr: true,
                shareId,
                ok: result.ok,
                reason: result.reason,
                payload: result.ok ? result.payload : null
            };
        }

        if (zParam) {
            try {
                const bytes = base64UrlToBytes(zParam);
                if (typeof DecompressionStream !== 'undefined') {
                    const stream = new Blob([bytes]).pipeThrough(new DecompressionStream('deflate-raw'));
                    const text = await new Response(stream).text();
                    return { isQr: true, ok: true, payload: JSON.parse(text) };
                }
            } catch {}
        }

        if (dataParam) {
            try {
                const bytes = base64UrlToBytes(dataParam);
                const text = new TextDecoder().decode(bytes);
                return { isQr: hasQrFlag, ok: true, payload: JSON.parse(text) };
            } catch {}
        }

        if (coupleParam) {
            return {
                isQr: true,
                ok: true,
                payload: { n: decodeURIComponent(coupleParam) }
            };
        }

        return (hasQrFlag || shareId) ? { isQr: true, ok: false, reason: 'missing_payload', payload: null, shareId } : null;
    }

    function showGuestLoadErrorBanner(_shareId, reason) {
        if (!mainAppWorkspace || document.getElementById('guestLoadErrorBanner')) return;
        const banner = document.createElement('div');
        banner.id = 'guestLoadErrorBanner';
        banner.className = 'max-w-xl mx-auto mt-4 px-4 py-3 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs font-medium text-center';
        banner.textContent = reason === 'no_backend'
            ? 'No cloud backend is configured yet, so this QR pass cannot load on another device.'
            : `Could not load keepsake (${reason}). Showing default preview.`;
        mainAppWorkspace.prepend(banner);
    }

    function enforceSingleVideoPlayback(doc, activeMediaEl) {
        if (!doc) return;
        const videos = Array.from(doc.querySelectorAll('video'));
        const chosenVideo = activeMediaEl && activeMediaEl.tagName === 'VIDEO'
            ? activeMediaEl
            : (videos.find((v) => !v.paused && !v.ended) || null);

        videos.forEach((vid) => {
            if (vid !== chosenVideo) {
                try {
                    vid.pause();
                    vid.currentTime = 0;
                } catch {}
            }
        });

        if (!activeMediaEl) return;
        const frames = Array.from(doc.querySelectorAll('iframe'));
        const chosenFrame = activeMediaEl.tagName === 'IFRAME' ? activeMediaEl : null;

        frames.forEach((f) => {
            if (f !== chosenFrame) {
                try {
                    if (f.contentWindow) {
                        f.contentWindow.postMessage(
                            JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }),
                            '*'
                        );
                    }
                } catch {}
            }
        });
    }

    function stopAllPreviewMedia(doc) {
        if (!doc) return;
        doc.querySelectorAll('video').forEach((vid) => {
            try {
                vid.pause();
                vid.currentTime = 0;
            } catch {}
        });
        doc.querySelectorAll('iframe').forEach((f) => {
            try {
                f.contentWindow?.postMessage(
                    JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }),
                    '*'
                );
            } catch {}
        });
    }

    function postToIframeMedia(commands) {
        const win = playableRewindIframe?.contentWindow;
        if (!win) return;
        commands.forEach((cmd) => {
            try {
                if (typeof cmd === 'string') {
                    win.postMessage(JSON.stringify({ event: 'command', func: cmd, args: [] }), '*');
                } else {
                    win.postMessage(cmd, '*');
                }
            } catch {}
        });
    }

    function stopAllIframeMedia(unloadIframe = false) {
        postToIframeMedia([
            'pauseVideo',
            'stopVideo',
            { type: 'LOVEREL_STOP_ALL' },
            { type: 'LOVEREL_PAUSE_AUDIO' }
        ]);

        try {
            const doc = playableRewindIframe?.contentDocument;
            doc?.querySelectorAll('audio, video').forEach((media) => {
                media.pause();
                media.muted = true;
                try { media.currentTime = 0; } catch {}
            });
            doc?.querySelectorAll('iframe').forEach((frame) => {
                try {
                    frame.contentWindow?.postMessage(
                        JSON.stringify({ event: 'command', func: 'stopVideo', args: [] }),
                        '*'
                    );
                } catch {}
                const src = frame.getAttribute('src') || '';
                if (unloadIframe && src && src !== 'about:blank') {
                    frame.setAttribute('src', 'about:blank');
                }
            });
        } catch {}

        if (unloadIframe && playableRewindIframe) {
            lastLoadedIframeUrl = '';
            playableRewindIframe.src = 'about:blank';
        }
    }

    function layoutPreviewStage() {
        if (!previewStageInner || !playableRewindIframe) return;

        if (isInCenteredWholeModal) {
            const modalHost = wholeScreenModalBody;
            if (!modalHost) return;
            const rect = modalHost.getBoundingClientRect();
            const maxW = Math.max(260, Math.round(rect.width - 12));
            const maxH = Math.max(320, Math.round(rect.height - 12));
            previewStageInner.style.width = `${maxW}px`;
            previewStageInner.style.height = `${maxH}px`;
            previewStageInner.style.margin = '0 auto';
            playableRewindIframe.style.position = 'absolute';
            playableRewindIframe.style.top = '0';
            playableRewindIframe.style.left = '0';
            playableRewindIframe.style.width = '100%';
            playableRewindIframe.style.height = '100%';
            playableRewindIframe.style.transformOrigin = 'top left';
            playableRewindIframe.style.transform = 'none';
            return;
        }

        const hostEl = livePreviewScrollFrame;
        if (!hostEl) return;

        const rect = hostEl.getBoundingClientRect();
        const availW = Math.max(120, rect.width - 12);
        const availH = Math.max(140, rect.height - 12);

        const baseW = 390;
        const baseH = 740;
        const scale = Math.min(availW / baseW, availH / baseH);
        const scaledW = Math.round(baseW * scale);
        const scaledH = Math.round(baseH * scale);

        previewStageInner.style.width = `${scaledW}px`;
        previewStageInner.style.height = `${scaledH}px`;
        previewStageInner.style.margin = '0 auto';

        playableRewindIframe.style.position = 'absolute';
        playableRewindIframe.style.top = '0';
        playableRewindIframe.style.left = '0';
        playableRewindIframe.style.width = `${baseW}px`;
        playableRewindIframe.style.height = `${baseH}px`;
        playableRewindIframe.style.transformOrigin = 'top left';
        playableRewindIframe.style.transform = `scale(${scale.toFixed(4)})`;
    }

    let pendingBigScreenAutoplay = false;
    let bigScreenAutoplayTimer = null;

    function triggerBigScreenPlayback(attempt = 0) {
        if (!pendingBigScreenAutoplay || !isInCenteredWholeModal || !playableRewindIframe) return;
        try {
            const doc = playableRewindIframe.contentDocument;
            if (doc?.body?.dataset?.rewindReady === '1') {
                const playBtn = doc.getElementById('startRewindPlayBtn') || doc.getElementById('startKeepsakeBtn');
                pendingBigScreenAutoplay = false;
                clearTimeout(bigScreenAutoplayTimer);
                if (playBtn) playBtn.click();
                return;
            }
        } catch {}
        if (attempt < 80) {
            bigScreenAutoplayTimer = setTimeout(() => triggerBigScreenPlayback(attempt + 1), 70);
        } else {
            pendingBigScreenAutoplay = false;
        }
    }

    function openCenteredWholeModal(options = {}) {
        if (!wholeScreenCenterModal || !wholeScreenStageSlot || !previewStageInner) return;
        if (isInCenteredWholeModal) {
            layoutPreviewStage();
            return;
        }
        isInCenteredWholeModal = true;
        wholeScreenStageSlot.appendChild(previewStageInner);
        wholeScreenCenterModal.classList.remove('hidden');
        if (options && options.autoPlay) {
            pendingBigScreenAutoplay = true;
            clearTimeout(bigScreenAutoplayTimer);
            bigScreenAutoplayTimer = setTimeout(() => triggerBigScreenPlayback(0), 120);
        }
        requestAnimationFrame(() => layoutPreviewStage());
    }

    function closeCenteredWholeModal() {
        if (!wholeScreenCenterModal || !inlineStageSlot || !previewStageInner) return;
        pendingBigScreenAutoplay = false;
        clearTimeout(bigScreenAutoplayTimer);
        if (!isInCenteredWholeModal) return;
        postToIframeMedia([{ type: 'LOVEREL_STOP_ALL' }]);
        isInCenteredWholeModal = false;
        wholeScreenCenterModal.classList.add('hidden');
        inlineStageSlot.appendChild(previewStageInner);
        requestAnimationFrame(() => layoutPreviewStage());
    }

    closeWholeScreenModalBtn?.addEventListener('click', closeCenteredWholeModal);
    wholeScreenCenterModal?.addEventListener('click', (e) => {
        if (e.target === wholeScreenCenterModal) closeCenteredWholeModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isInCenteredWholeModal) closeCenteredWholeModal();
    });

    function isMessageFromPreview(event) {
        try {
            return Boolean(playableRewindIframe && event.source && event.source === playableRewindIframe.contentWindow);
        } catch { return false; }
    }

    window.addEventListener('message', (event) => {
        const data = event.data;
        if (!data || typeof data !== 'object' || !isMessageFromPreview(event)) return;
        if (data.type === 'LOVEREL_PREVIEW_PLAY') {
            if (isInCenteredWholeModal) return;
            openCenteredWholeModal({ autoPlay: true });
        } else if (data.type === 'LOVEREL_REWIND_READY') {
            if (pendingBigScreenAutoplay && isInCenteredWholeModal) {
                pendingBigScreenAutoplay = false;
                clearTimeout(bigScreenAutoplayTimer);
                try { playableRewindIframe.contentWindow?.postMessage({ type: 'LOVEREL_PLAY_ALL' }, '*'); } catch {}
            }
        }
    });

    function scheduleAutoResize() {
        if (currentStep === TOTAL_STEPS - 1 || isInCenteredWholeModal) {
            requestAnimationFrame(() => layoutPreviewStage());
        }
    }

    if (typeof ResizeObserver !== 'undefined') {
        const previewResizeObserver = new ResizeObserver(() => scheduleAutoResize());
        if (livePreviewScrollFrame) previewResizeObserver.observe(livePreviewScrollFrame);
        if (wholeScreenModalBody) previewResizeObserver.observe(wholeScreenModalBody);
    }

    window.addEventListener('resize', scheduleAutoResize);
    window.visualViewport?.addEventListener('resize', scheduleAutoResize);
    window.visualViewport?.addEventListener('scroll', scheduleAutoResize);

    let dprQuery;
    function watchZoomChange() {
        if (dprQuery) dprQuery.onchange = null;
        dprQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
        dprQuery.onchange = () => {
            scheduleAutoResize();
            watchZoomChange();
        };
    }
    watchZoomChange();

    function cleanIframeDom(doc) {
        if (!doc || !doc.body) return;

        doc.querySelectorAll(
            '#editBtn, [data-edit], .edit-btn, button[aria-label*="Edit" i], a[aria-label*="Edit" i], [data-user-email], .user-email, .account-email, .header-email'
        ).forEach((el) => el.remove());

        doc.querySelectorAll('button, a, [role="button"], span, p, div').forEach((el) => {
            const label = (el.textContent || el.getAttribute('aria-label') || el.getAttribute('title') || '')
                .replace(/\s+/g, ' ')
                .trim()
                .toLowerCase();

            if (
                el.matches('button, a, [role="button"]') &&
                (label === 'edit' || label.includes('edit keepsake') || label === '✎ edit' || label === '✏ edit')
            ) {
                el.remove();
                return;
            }

            stripEmailFromLeafNode(el);
        });

        doc.querySelectorAll('video').forEach((vid) => {
            if (vid.dataset.loverelSingleVidBound === '1') return;
            vid.dataset.loverelSingleVidBound = '1';
            vid.addEventListener('play', () => {
                enforceSingleVideoPlayback(doc, vid);
            });
        });
    }

    function styleIframeContent(doc) {
        if (!doc) return;
        try {
            if (!doc.getElementById('loverelIframeStyle')) {
                const style = doc.createElement('style');
                style.id = 'loverelIframeStyle';
                style.textContent = `
                    html, body {
                        margin: 0 !important;
                        padding: 0 !important;
                        width: 100% !important;
                        background: #060913 !important;
                        background-color: #060913 !important;
                        overflow-x: hidden !important;
                        overflow-y: auto !important;
                        -webkit-overflow-scrolling: touch !important;
                        -ms-overflow-style: none !important;
                        scrollbar-width: none !important;
                    }
                    * {
                        -ms-overflow-style: none !important;
                        scrollbar-width: none !important;
                    }
                    html::-webkit-scrollbar, body::-webkit-scrollbar, *::-webkit-scrollbar {
                        display: none !important;
                        width: 0 !important;
                        height: 0 !important;
                        background: transparent !important;
                    }
                    html::-webkit-scrollbar-thumb, body::-webkit-scrollbar-thumb, *::-webkit-scrollbar-thumb,
                    html::-webkit-scrollbar-track, body::-webkit-scrollbar-track, *::-webkit-scrollbar-track {
                        display: none !important;
                        background: transparent !important;
                    }
                    #editBtn, [data-edit], .edit-btn, button[aria-label*="Edit" i], a[aria-label*="Edit" i],
                    [data-user-email], .user-email, .account-email, .header-email {
                        display: none !important;
                    }
                `;
                (doc.head || doc.documentElement).appendChild(style);
            }

            if (!doc.loverelOpenBound) {
                doc.loverelOpenBound = true;
                doc.addEventListener('click', (e) => {
                    if (isInCenteredWholeModal) {
                        try { doc.defaultView?.postMessage({ type: 'LOVEREL_RESUME_AUDIO' }, '*'); } catch {}
                        return;
                    }
                    const startBtn = e.target && e.target.closest
                        ? e.target.closest('#startRewindPlayBtn, #startKeepsakeBtn, #playBtn, #startAudioBtn, button[aria-label*="Start Keepsake" i]')
                        : null;
                    if (!startBtn) return;
                    e.preventDefault();
                    e.stopPropagation();
                    stopAllPreviewMedia(doc);
                    openCenteredWholeModal({ autoPlay: true });
                }, true);
            }

            cleanIframeDom(doc);
            enforceSingleVideoPlayback(doc);
            layoutPreviewStage();

            if (doc.body && !doc.body.dataset.loverelObserverBound) {
                doc.body.dataset.loverelObserverBound = '1';
                new MutationObserver(() => {
                    cleanIframeDom(doc);
                    enforceSingleVideoPlayback(doc);
                    layoutPreviewStage();
                }).observe(doc.body, { childList: true, subtree: true, characterData: true });
            }
        } catch {}
    }

    playableRewindIframe?.addEventListener('load', () => {
        styleIframeContent(playableRewindIframe.contentDocument);
        if (pendingBigScreenAutoplay && isInCenteredWholeModal) {
            clearTimeout(bigScreenAutoplayTimer);
            bigScreenAutoplayTimer = setTimeout(() => triggerBigScreenPlayback(0), 100);
        }
    });

    function replayFromStart(showNotice = true) {
        if (!playableRewindIframe) return;
        closeCenteredWholeModal();
        layoutPreviewStage();
        const targetUrl = getResultURL();
        lastLoadedIframeUrl = targetUrl;
        playableRewindIframe.src = 'about:blank';
        setTimeout(() => {
            playableRewindIframe.src = targetUrl;
            if (showNotice) showToast('Replaying from the start!');
        }, 40);
    }

    replayPreviewBtn?.addEventListener('click', () => replayFromStart(true));

    function syncPlayableIframe(forceReload = false) {
        if (!playableRewindIframe) return;
        layoutPreviewStage();
        const targetUrl = getResultURL();
        if (forceReload || lastLoadedIframeUrl !== targetUrl) {
            lastLoadedIframeUrl = targetUrl;
            playableRewindIframe.src = targetUrl;
        }
    }

    function renderStepView() {
        stepPanels.forEach((panel, idx) => {
            const isCurrent = idx === currentStep;
            panel.classList.toggle('hidden', !isCurrent);
            if (isCurrent) {
                panel.classList.remove('step-fade-out');
                panel.classList.add('step-fade-in');
            }
        });
        stepCounterBadge.textContent = `Step ${currentStep + 1} of ${TOTAL_STEPS}`;
        if (wizardProgressFill) {
            wizardProgressFill.style.width = `${((currentStep + 1) / TOTAL_STEPS) * 100}%`;
        }
        wizardBackBtn.disabled = currentStep === 0;
        wizardNextBtn.disabled = currentStep === TOTAL_STEPS - 1;
        if (currentStep !== TOTAL_STEPS - 1) {
            stopAllIframeMedia(true);
            closeCenteredWholeModal();
        } else {
            syncAll(true);
            requestAnimationFrame(() => layoutPreviewStage());
        }
    }

    function transitionToStep(targetStep) {
        if (isTransitioningStep || targetStep < 0 || targetStep >= TOTAL_STEPS || targetStep === currentStep) return;
        isTransitioningStep = true;
        const activePanel = stepPanels[currentStep];
        activePanel.classList.remove('step-fade-in');
        activePanel.classList.add('step-fade-out');

        setTimeout(() => {
            currentStep = targetStep;
            renderStepView();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            isTransitioningStep = false;
        }, 180);
    }

    wizardBackBtn.addEventListener('click', () => {
        clearStepInlineErrors();
        clearStepSixErrors();
        transitionToStep(currentStep - 1);
    });
    wizardNextBtn.addEventListener('click', () => {
        if (currentStep === 0) {
            const stepOneErrors = validateStepOneFields();
            if (stepOneErrors.length) { showStepFieldErrors(stepOneErrors); return; }
            clearStepInlineErrors();
        }
        if (currentStep === 1) {
            const quoteErrors = validateSlideshowQuoteFields();
            if (quoteErrors.length) { showStepFieldErrors(quoteErrors); return; }
            clearStepInlineErrors();
        }
        if (currentStep === 2) {
            const soundtrackErrors = validateSoundtrackFields();
            if (soundtrackErrors.length) { showStepFieldErrors(soundtrackErrors); return; }
            clearStepInlineErrors();
        }
        if (currentStep === 3) {
            const err = findCupidValidationError();
            if (err) {
                cupidEditorError = err;
                activeCupidEditIdx = err.idx;
                renderCupidSingleEditor();
                const targetEl = document.getElementById(err.field === 'question' ? 'activeCupidQuestionInput' : 'activeCupidAnswerInput');
                if (targetEl) {
                    targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    targetEl.focus({ preventScroll: true });
                }
                showToast(err.field === 'question'
                    ? `Please fill in Question #${err.idx + 1} before continuing.`
                    : `Please fill in the answer for Question #${err.idx + 1} before continuing.`, true);
                return;
            }
            cupidEditorError = null;
        }
        if (currentStep === 4) {
            const memoryErrors = validateMemoryFields();
            if (memoryErrors.length) {
                goToMemoryBookPage(memoryErrors[0].pageIndex ?? 0, { instant: true });
                showStepFieldErrors(memoryErrors);
                return;
            }
            clearStepInlineErrors();
        }
        if (currentStep === 5) {
            const stepSixErr = findStepSixValidationError();
            if (stepSixErr) {
                showStepSixValidationError(stepSixErr);
                return;
            }
            clearStepSixErrors();
        }
        transitionToStep(currentStep + 1);
    });

    function getZodiacSignFromDate(dateObj) {
        const m = dateObj.getMonth() + 1;
        const d = dateObj.getDate();
        if ((m === 1 && d >= 20) || (m === 2 && d <= 18)) return ZODIAC_MAP.aquarius;
        if ((m === 2 && d >= 19) || (m === 3 && d <= 20)) return ZODIAC_MAP.pisces;
        if ((m === 3 && d >= 21) || (m === 4 && d <= 19)) return ZODIAC_MAP.aries;
        if ((m === 4 && d >= 20) || (m === 5 && d <= 20)) return ZODIAC_MAP.taurus;
        if ((m === 5 && d >= 21) || (m === 6 && d <= 20)) return ZODIAC_MAP.gemini;
        if ((m === 6 && d >= 21) || (m === 7 && d <= 22)) return ZODIAC_MAP.cancer;
        if ((m === 7 && d >= 23) || (m === 8 && d <= 22)) return ZODIAC_MAP.leo;
        if ((m === 8 && d >= 23) || (m === 9 && d <= 22)) return ZODIAC_MAP.virgo;
        if ((m === 9 && d >= 23) || (m === 10 && d <= 22)) return ZODIAC_MAP.libra;
        if ((m === 10 && d >= 23) || (m === 11 && d <= 21)) return ZODIAC_MAP.scorpio;
        if ((m === 11 && d >= 22) || (m === 12 && d <= 21)) return ZODIAC_MAP.sagittarius;
        return ZODIAC_MAP.capricorn;
    }

    function getActiveZodiac(dateObj) {
        if (state.zodiacSign && state.zodiacSign !== 'auto' && ZODIAC_MAP[state.zodiacSign]) {
            return ZODIAC_MAP[state.zodiacSign];
        }
        return getZodiacSignFromDate(dateObj);
    }

    function escapeHTML(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function getAutoEnhanceAdjustments(img) {
        const defaults = { brightness: 1.04, contrast: 1.07, saturation: 1.09 };
        try {
            const size = 48;
            const sample = document.createElement('canvas');
            sample.width = size;
            sample.height = size;
            const sctx = sample.getContext('2d', { willReadFrequently: true });
            if (!sctx) return defaults;
            sctx.drawImage(img, 0, 0, size, size);
            const data = sctx.getImageData(0, 0, size, size).data;
            let sumLum = 0;
            let sumLumSq = 0;
            let sumSat = 0;
            let count = 0;
            for (let i = 0; i + 3 < data.length; i += 4) {
                const r = data[i] / 255;
                const g = data[i + 1] / 255;
                const b = data[i + 2] / 255;
                const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
                sumLum += lum;
                sumLumSq += lum * lum;
                const max = Math.max(r, g, b);
                const min = Math.min(r, g, b);
                sumSat += max > 0 ? (max - min) / max : 0;
                count += 1;
            }
            if (!count) return defaults;
            const mean = sumLum / count;
            const stdDev = Math.sqrt(Math.max(0, sumLumSq / count - mean * mean));
            const avgSat = sumSat / count;
            const contrast = Math.min(1.14, Math.max(1.04, 1.06 + (0.24 - Math.min(stdDev, 0.24)) * 0.22));
            const targetMean = mean + (0.5 - mean) * 0.18;
            const rawBrightness = ((targetMean - 0.5) / contrast + 0.5) / Math.max(0.08, mean);
            const brightness = Math.min(1.22, Math.max(0.92, rawBrightness));
            const saturation = Math.min(1.15, Math.max(1.05, 1.09 + (0.4 - Math.min(avgSat, 0.4)) * 0.12));
            return {
                brightness: Number(brightness.toFixed(3)),
                contrast: Number(contrast.toFixed(3)),
                saturation: Number(saturation.toFixed(3))
            };
        } catch {
            return defaults;
        }
    }

    function compressImage(file, maxDimension = 900, quality = 0.82, maxDataUrlLength = 220000) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onerror = () => resolve('');
            reader.onload = (ev) => {
                const img = new Image();
                img.onerror = () => resolve('');
                img.onload = () => {
                    const adjustments = getAutoEnhanceAdjustments(img);
                    let scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
                    let dataUrl = '';

                    const render = (renderScale) => {
                        const canvas = document.createElement('canvas');
                        canvas.width = Math.max(1, Math.round(img.width * renderScale));
                        canvas.height = Math.max(1, Math.round(img.height * renderScale));
                        const ctx = canvas.getContext('2d');
                        if (!ctx) return null;
                        ctx.imageSmoothingEnabled = true;
                        ctx.imageSmoothingQuality = 'high';
                        ctx.fillStyle = '#ffffff';
                        ctx.fillRect(0, 0, canvas.width, canvas.height);
                        try {
                            ctx.filter = `brightness(${adjustments.brightness}) contrast(${adjustments.contrast}) saturate(${adjustments.saturation})`;
                        } catch {}
                        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                        try { ctx.filter = 'none'; } catch {}
                        let q = quality;
                        let out = canvas.toDataURL('image/jpeg', q);
                        while (out.length > maxDataUrlLength && q > 0.48) {
                            q = Math.max(0.48, q - 0.07);
                            out = canvas.toDataURL('image/jpeg', q);
                        }
                        return out;
                    };

                    for (let attempt = 0; attempt < 3; attempt++) {
                        dataUrl = render(scale) || '';
                        if (!dataUrl || dataUrl.length <= maxDataUrlLength) break;
                        scale *= 0.75;
                    }
                    resolve(dataUrl);
                };
                img.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    function encodePayload(obj) {
        const bytes = new TextEncoder().encode(JSON.stringify(obj));
        let bin = '';
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }

    async function encodePayloadDeflate(obj) {
        const jsonBytes = new TextEncoder().encode(JSON.stringify(obj));
        if (typeof CompressionStream === 'undefined') {
            return { param: 'data', value: encodePayload(obj) };
        }
        const stream = new Blob([jsonBytes]).pipeThrough(new CompressionStream('deflate-raw'));
        const buf = await new Response(stream).arrayBuffer();
        const bytes = new Uint8Array(buf);
        let bin = '';
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        const b64url = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        return { param: 'z', value: b64url };
    }

    function buildKeepsakePayload(stateObj, { forQr = false } = {}) {
        const safeMemories = (stateObj.memories || []).slice(0, MAX_MEMORIES).map((m, i) => {
            const rawIm = (m.image || '').trim();
            const inlineAllowed = !forQr && /^data:image\//i.test(rawIm) && rawIm.length <= 400000;
            return {
                dl: formatMemoryChapterLabel(m.dateLabel, i).slice(0, forQr ? 24 : 48),
                ti: (m.title || `Memory #${i + 1}`).slice(0, forQr ? 40 : 45),
                ca: (m.caption || '').slice(0, forQr ? 90 : 180),
                pr: m.preset || 'c1',
                im: /^https?:\/\//i.test(rawIm) ? rawIm : (inlineAllowed ? rawIm : '')
            };
        });

        const safeVideoSrc = /^https?:\/\//i.test((stateObj.videoSrc || '').trim())
            ? stateObj.videoSrc.trim()
            : '';

        return {
            md: stateObj.keepsakeMode === 'group' ? 'g' : (stateObj.keepsakeMode === 'friend' ? 'f' : 'c'),
            ...(stateObj.keepsakeMode === 'group' ? { gn: (stateObj.groupName || '').trim().slice(0, 30) } : {}),
            t: stateObj.theme,
            k: stateObj.enableKenBurns ? 1 : 0,
            ...(stateObj.keepsakeMode === 'group' ? {} : { n: (stateObj.coupleNames || '').trim().slice(0, 45) }),
            q: (stateObj.introQuote || '').trim().slice(0, forQr ? 110 : 140),
            sq: (stateObj.slideshowQuotes || []).slice(0, forQr ? 5 : MAX_QUOTES).map((item) => ({
                dt: (item.date || '').trim().slice(0, forQr ? 20 : 40),
                qt: (item.quote || '').trim().slice(0, forQr ? 90 : 130)
            })),
            d: stateObj.startDate,
            z: stateObj.showZodiac ? 1 : 0,
            zs: stateObj.zodiacSign,
            s: (stateObj.songTitle || '').trim().slice(0, 80),
            a: (stateObj.artistName || '').trim().slice(0, 80),
            yt: extractYouTubeId(stateObj.youtubeUrl),
            ...(safeVideoSrc ? { vs: safeVideoSrc } : {}),
            cqs: (stateObj.cupidPairs || []).slice(0, MAX_CUPID_PAIRS).map((p) => ({
                q: (p.question || '').trim().slice(0, forQr ? 90 : 140),
                a: (p.answer || '').trim().slice(0, forQr ? 50 : 80)
            })),
            wf: getThreeWfWords(),
            l: (stateObj.loveNote || '').trim().slice(0, forQr ? 180 : 260),
            m: safeMemories
        };
    }

    function buildRewindTargetUrl(payload, extraHashParams = '') {
        const encoded = encodePayload(payload);
        const targetUrl = new URL('rewind.html', window.location.href);
        targetUrl.hash = extraHashParams ? `data=${encoded}&${extraHashParams}` : `data=${encoded}`;
        return targetUrl.href;
    }

    function getResultURL() {
        return buildRewindTargetUrl(buildKeepsakePayload(state, { forQr: false }));
    }

    const AUTO_PUBLISH_DELAY_MS = 1200;
    let autoPublishTimer = null;
    let autoPublishInFlight = false;
    let autoPublishQueued = false;
    let autoPublishStatus = 'idle';

    function generateShareId() {
        return `lr_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    }

    function setAutoSaveStatus(status) {
        autoPublishStatus = status;
    }

    function ensureShareId() {
        if (!isValidShareId(activeShareId)) {
            activeShareId = generateShareId();
            autoSaveUserData();
        }
        return activeShareId;
    }

    function scheduleAutoPublish(delay = AUTO_PUBLISH_DELAY_MS) {
        if (!currentUser || isGuestQrView) return;
        ensureShareId();
        const template = getShareEndpointTemplate();
        if (!isConfiguredEndpoint(template)) {
            setAutoSaveStatus('local', 'Saved on this device only');
            renderQRPassCard();
            return;
        }
        clearTimeout(autoPublishTimer);
        setAutoSaveStatus('pending', 'Auto-saving…');
        autoPublishTimer = setTimeout(() => { autoPublishKeepsake(); }, delay);
    }

    async function autoPublishKeepsake() {
        if (!currentUser || isGuestQrView) return false;
        const id = ensureShareId();
        const payload = buildKeepsakePayload(state, { forQr: false });

        try {
            localStorage.setItem(`loverel_share_${id}`, JSON.stringify(payload));
        } catch {}

        const template = getShareEndpointTemplate();
        if (!isConfiguredEndpoint(template)) {
            setAutoSaveStatus('local');
            await renderQRPassCard();
            return false;
        }

        if (autoPublishInFlight) {
            autoPublishQueued = true;
            return false;
        }
        autoPublishInFlight = true;
        setAutoSaveStatus('saving');

        try {
            let shareOk = false;
            try {
                const res = await fetch(buildEndpointUrl(template, id), {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                shareOk = res.ok;
            } catch {
                shareOk = false;
            }
            const accountOk = await pushCurrentAccountRecord(currentUser);
            if (!shareOk || !accountOk) {
                setAutoSaveStatus('error');
                return false;
            }
            setAutoSaveStatus('saved');
            await renderQRPassCard();
            return true;
        } finally {
            autoPublishInFlight = false;
            if (autoPublishQueued) {
                autoPublishQueued = false;
                scheduleAutoPublish(350);
            }
        }
    }

    async function getQrURL() {
        const targetUrl = new URL('rewind.html', window.location.href);
        const base = `${targetUrl.origin}${targetUrl.pathname}`;

        if (activeShareId) {
            const shortIdUrl = `${base}?qr=1&id=${encodeURIComponent(activeShareId)}`;
            if (shortIdUrl.length <= MAX_QR_URL_LENGTH) {
                return { url: shortIdUrl, truncated: false, isShortId: true };
            }
        }

        const fullPayload = buildKeepsakePayload(state, { forQr: true });
        const compactPayload = {
            ...fullPayload,
            sq: fullPayload.sq.slice(0, 3),
            m: fullPayload.m.map(({ dl, ti, pr, im }) => ({ dl, ti, ca: '', pr, im }))
        };

        for (const payload of [fullPayload, compactPayload]) {
            try {
                const encoded = await encodePayloadDeflate(payload);
                const candidate = `${base}#${encoded.param}=${encoded.value}&qr=1`;
                if (candidate.length <= 600) {
                    return { url: candidate, truncated: payload !== fullPayload, isShortId: false };
                }
            } catch {}
        }

        const couple = encodeURIComponent((state.coupleNames || state.groupName || 'LoveReel').trim());
        return { url: `${base}?qr=1&couple=${couple}`, truncated: true, isShortId: false };
    }

    async function renderQRPassCard() {
        const seq = ++qrRenderSeq;
        const group = isGroupMode();
        const friend = !group && isFriendMode();
        const squadQuote = '“Different personalities, same frequency — that is what makes this group special.”';
        const titleText = (group
            ? (state.groupName || state.coupleNames || 'Our Squad Story')
            : (state.coupleNames || (friend ? 'Our Friendship Story' : 'Our Love Story'))).trim();
        const yearText = String(new Date().getFullYear());

        if (qrPassHeader) qrPassHeader.textContent = group ? '🎉 SQUAD PASS' : (friend ? '🌻 FRIENDSHIP PASS' : '♥ LOVE KEEPSAKE PASS');
        if (qrPassFooterLeft) qrPassFooterLeft.textContent = group ? 'SIDE A • OUR SQUAD' : (friend ? 'SIDE A • OUR FRIENDSHIP' : 'SIDE A • OUR STORY');
        if (qrPassFooterRight) qrPassFooterRight.textContent = group ? '🎉 ALWAYS' : (friend ? '★ ALWAYS' : '♥ ALWAYS');
        if (qrPassTitle) qrPassTitle.textContent = titleText;
        if (qrPassYear) qrPassYear.textContent = yearText;
        if (qrPassQuote) {
            qrPassQuote.textContent = group
                ? squadQuote
                : (friend
                    ? '“Some people feel like sunshine — thank you for being that person for me.”'
                    : '“In every season and every quiet moment, love is choosing each other again.”');
        }
        if (!keepsakeQrCodeEl) return;
        if (currentStep !== TOTAL_STEPS - 1) return;

        if (typeof QRCode === 'undefined') {
            if (qrPassSubtitle) qrPassSubtitle.textContent = 'QR library blocked or offline';
            return;
        }

        const targetUrl = new URL('rewind.html', window.location.href);
        const baseUrl = `${targetUrl.origin}${targetUrl.pathname}`;
        const shortCoupleUrl = `${baseUrl}?qr=1&couple=${encodeURIComponent(state.coupleNames || state.groupName || 'LoveReel')}`;

        let primaryUrl = shortCoupleUrl;
        let isTruncated = !activeShareId;
        let isShortId = false;

        try {
            const built = await getQrURL();
            if (seq !== qrRenderSeq) return;
            primaryUrl = built.url;
            isTruncated = built.truncated;
            isShortId = built.isShortId;
        } catch {
            isTruncated = true;
        }

        const candidates = [primaryUrl, shortCoupleUrl, `${baseUrl}?qr=1`];
        let rendered = false;

        for (const candidate of candidates) {
            keepsakeQrCodeEl.innerHTML = '';
            try {
                new QRCode(keepsakeQrCodeEl, {
                    text: candidate,
                    width: 168,
                    height: 168,
                    colorDark: group ? '#2a1145' : (friend ? '#4a2a12' : '#360d1c'),
                    colorLight: group ? '#fdf7ff' : (friend ? '#fffaf0' : '#fbf4ec'),
                    correctLevel: QRCode.CorrectLevel.M
                });

                const canvas = keepsakeQrCodeEl.querySelector('canvas');
                const img = keepsakeQrCodeEl.querySelector('img');
                if (canvas) {
                    canvas.style.display = 'block';
                    canvas.style.width = '168px';
                    canvas.style.height = '168px';
                }
                if (img) {
                    img.style.display = 'none';
                }

                if (candidate !== primaryUrl) isTruncated = true;
                rendered = true;
                break;
            } catch {}
        }

        if (qrPassSubtitle) {
            qrPassSubtitle.textContent = rendered
                ? (group ? 'Scan QR pass to open 🎉' : (friend ? 'Scan QR pass to open ★' : 'Scan QR pass to open ♥'))
                : 'Could not generate QR';
        }
    }

    function roundRectPath(ctx, x, y, w, h, r) {
        const radius = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.arcTo(x + w, y, x + w, y + h, radius);
        ctx.arcTo(x + w, y + h, x, y + h, radius);
        ctx.arcTo(x, y + h, x, y, radius);
        ctx.arcTo(x, y, x + w, y, radius);
        ctx.closePath();
    }

    function wrapCanvasText(ctx, text, maxWidth, lineHeight) {
        const words = String(text || '').split(/\s+/).filter(Boolean);
        const lines = [];
        let current = '';
        for (const word of words) {
            const testLine = current ? `${current} ${word}` : word;
            if (ctx.measureText(testLine).width <= maxWidth) {
                current = testLine;
            } else {
                if (current) lines.push(current);
                current = word;
            }
        }
        if (current) lines.push(current);
        return { lines, lineHeight };
    }

    function getQrSourceElement() {
        const canvas = keepsakeQrCodeEl?.querySelector('canvas');
        if (canvas && canvas.width > 0 && canvas.height > 0) return canvas;
        const img = keepsakeQrCodeEl?.querySelector('img');
        if (img && img.src) return img;
        return null;
    }

    function drawFullKeepsakeCardToDataUrl(qrSourceEl) {
        const w = 640;
        const h = 960;
        const dpr = 2;
        const out = document.createElement('canvas');
        out.width = w * dpr;
        out.height = h * dpr;
        const ctx = out.getContext('2d');
        ctx.scale(dpr, dpr);
        const group = isGroupMode();
        const friend = !group && isFriendMode();
        const quoteText = group
            ? '“Different personalities, same frequency — that is what makes this group special.”'
            : (friend
                ? '“Some people feel like sunshine — thank you for being that person for me.”'
                : '“In every season and every quiet moment, love is choosing each other again.”');
        const ink = group ? '#2a1145' : (friend ? '#4a2412' : '#ffffff');
        const softInk = group ? 'rgba(42, 17, 69, 0.86)' : (friend ? 'rgba(92, 46, 16, 0.85)' : 'rgba(255, 228, 230, 0.88)');
        const headerInk = group ? 'rgba(42, 17, 69, 0.9)' : (friend ? 'rgba(92, 46, 16, 0.88)' : 'rgba(254, 205, 211, 0.85)');
        const headerText = group ? '🎉 SQUAD PASS' : (friend ? '🌻 FRIENDSHIP PASS' : '♥ LOVE KEEPSAKE PASS');
        const footerInk = group ? '#6d4a9a' : (friend ? '#9a6435' : '#78716c');
        const footerLeft = group ? 'SIDE A • OUR SQUAD' : (friend ? 'SIDE A • OUR FRIENDSHIP' : 'SIDE A • OUR STORY');
        const footerRight = group ? '🎉 ALWAYS' : (friend ? '★ ALWAYS' : '♥ ALWAYS');

        const cardGrad = ctx.createLinearGradient(0, 0, w, h);
        if (group) {
            cardGrad.addColorStop(0, '#5eead4');
            cardGrad.addColorStop(0.5, '#a78bfa');
            cardGrad.addColorStop(1, '#f472b6');
        } else if (friend) {
            cardGrad.addColorStop(0, '#ffd27a');
            cardGrad.addColorStop(1, '#ff9d6c');
        } else {
            cardGrad.addColorStop(0, '#441023');
            cardGrad.addColorStop(1, '#290915');
        }
        roundRectPath(ctx, 16, 16, w - 32, h - 32, 42);
        ctx.fillStyle = cardGrad;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = group ? 'rgba(255, 255, 255, 0.55)' : (friend ? 'rgba(255, 255, 255, 0.35)' : 'rgba(253, 164, 175, 0.22)');
        ctx.stroke();

        ctx.fillStyle = headerInk;
        ctx.font = '700 16px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(headerText, 54, 74);

        const yearStr = String(new Date().getFullYear());
        ctx.font = '700 15px Inter, sans-serif';
        const badgeW = ctx.measureText(yearStr).width + 28;
        roundRectPath(ctx, w - 54 - badgeW, 52, badgeW, 32, 16);
        ctx.fillStyle = group ? 'rgba(255, 255, 255, 0.45)' : (friend ? 'rgba(255, 255, 255, 0.38)' : 'rgba(255, 255, 255, 0.12)');
        ctx.fill();
        ctx.fillStyle = ink;
        ctx.textAlign = 'center';
        ctx.fillText(yearStr, w - 54 - badgeW / 2, 73);

        const coupleTitle = (group
            ? (state.groupName || state.coupleNames || 'Our Squad Story')
            : (state.coupleNames || (friend ? `${DEFAULT_FRIEND_ONE} & ${DEFAULT_FRIEND_TWO}` : `${DEFAULT_PARTNER_ONE} & ${DEFAULT_PARTNER_TWO}`))).trim();
        ctx.fillStyle = ink;
        ctx.textAlign = 'center';
        let titleFont = 46;
        ctx.font = `600 ${titleFont}px "Playfair Display", Georgia, serif`;
        while (ctx.measureText(coupleTitle).width > w - 110 && titleFont > 26) {
            titleFont -= 2;
            ctx.font = `600 ${titleFont}px "Playfair Display", Georgia, serif`;
        }
        ctx.fillText(coupleTitle, w / 2, 145);

        ctx.fillStyle = softInk;
        ctx.font = 'italic 20px "Playfair Display", Georgia, serif';
        ctx.fillText(group ? 'Scan to relive our squad story 🎉' : (friend ? 'Scan to relive our friendship ★' : 'Scan to relive our story ♥'), w / 2, 184);

        const boxX = 66;
        const boxY = 218;
        const boxW = w - 132;
        const boxH = 445;
        roundRectPath(ctx, boxX, boxY, boxW, boxH, 32);
        ctx.fillStyle = group ? '#fdf7ff' : (friend ? '#fffdf8' : '#fbf4ec');
        ctx.fill();

        const qrSize = 276;
        const qrX = (w - qrSize) / 2;
        const qrY = boxY + 34;
        if (qrSourceEl) {
            ctx.save();
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(qrSourceEl, qrX, qrY, qrSize, qrSize);
            ctx.restore();
        }

        const innerLineY = boxY + boxH - 64;
        ctx.save();
        ctx.setLineDash([7, 7]);
        ctx.strokeStyle = group ? '#d9c7ef' : (friend ? '#e2c6a4' : '#d6cfc7');
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(boxX + 28, innerLineY);
        ctx.lineTo(boxX + boxW - 28, innerLineY);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = footerInk;
        ctx.font = '700 13px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(footerLeft, boxX + 28, innerLineY + 28);
        ctx.textAlign = 'right';
        ctx.fillText(footerRight, boxX + boxW - 28, innerLineY + 28);

        const ticketDividerY = 716;
        ctx.save();
        ctx.setLineDash([8, 8]);
        ctx.strokeStyle = group ? 'rgba(42, 17, 69, 0.28)' : (friend ? 'rgba(120, 60, 20, 0.28)' : 'rgba(254, 205, 211, 0.28)');
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(46, ticketDividerY);
        ctx.lineTo(w - 46, ticketDividerY);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = group ? '#faf5ff' : (friend ? '#fff7e8' : '#060913');
        ctx.beginPath();
        ctx.arc(16, ticketDividerY, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(w - 16, ticketDividerY, 16, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = group ? 'rgba(42, 17, 69, 0.94)' : (friend ? 'rgba(74, 36, 18, 0.94)' : 'rgba(255, 228, 230, 0.92)');
        ctx.font = 'italic 21px "Playfair Display", Georgia, serif';
        ctx.textAlign = 'center';
        const wrapped = wrapCanvasText(ctx, quoteText, w - 110, 30);
        let quoteY = 770;
        for (const line of wrapped.lines) {
            ctx.fillText(line, w / 2, quoteY);
            quoteY += wrapped.lineHeight;
        }

        return out.toDataURL('image/png');
    }

    function downloadQRImage() {
        const qrEl = getQrSourceElement();
        if (!qrEl) {
            showToast('QR code is not ready yet.', true);
            return;
        }

        const triggerDownload = (dataUrl) => {
            const link = document.createElement('a');
            const safeName = (state.coupleNames || state.groupName || 'LoveReel')
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, '');
            link.download = `${safeName || 'loverel'}-${isGroupMode() ? 'squad-pass' : (isFriendMode() ? 'friendship-pass' : 'keepsake-pass')}.png`;
            link.href = dataUrl;
            link.click();
            showToast(isGroupMode()
                ? 'Full Squad QR Pass downloaded!'
                : (isFriendMode() ? 'Full Friendship QR Pass downloaded!' : 'Full QR Keepsake Pass downloaded!'));
        };

        if (qrEl.tagName === 'IMG' && !qrEl.complete) {
            qrEl.addEventListener('load', () => {
                triggerDownload(drawFullKeepsakeCardToDataUrl(qrEl));
            }, { once: true });
            return;
        }

        triggerDownload(drawFullKeepsakeCardToDataUrl(qrEl));
    }

    document.getElementById('downloadQrBtn').addEventListener('click', downloadQRImage);

    function updateYouTubeStatus() {
        const ytId = extractYouTubeId(state.youtubeUrl);
        if (ytId) {
            youtubeStatusText.innerHTML = `<span class="text-emerald-400 font-semibold">Music video connected and ready to play.</span>`;
        } else if (state.youtubeUrl.trim()) {
            youtubeStatusText.innerHTML = `<span class="text-amber-300">Could not recognize that link; paste a full YouTube video URL.</span>`;
        } else {
            youtubeStatusText.innerHTML = `Optional — click "Open YT Here", pick your song inside this page, and its link, name &amp; artist fill in automatically.`;
        }
    }

    function syncAll(forceIframeReload = false) {
        autoSaveUserData();
        const url = getResultURL();
        updateYouTubeStatus();
        renderQRPassCard();
        scheduleAutoPublish();
        if (currentStep === TOTAL_STEPS - 1) {
            syncPlayableIframe(forceIframeReload || lastLoadedIframeUrl !== url);
        } else {
            stopAllIframeMedia(true);
        }
    }

    const LR_INVALID_CLASSES = ['!border-rose-500', 'ring-2', 'ring-rose-500/40'];

    function clearStepInlineErrors() {
        document.querySelectorAll('.lr-inline-error').forEach((n) => n.remove());
        document.querySelectorAll('.lr-invalid').forEach((n) => {
            n.classList.remove('lr-invalid', ...LR_INVALID_CLASSES);
        });
    }

    function clearInlineFieldError(el) {
        if (!el) return;
        el.classList.remove('lr-invalid', ...LR_INVALID_CLASSES);
        if (el._lrErrorEl && el._lrErrorEl.parentNode) el._lrErrorEl.remove();
        el._lrErrorEl = null;
    }

    function showInlineFieldError(el, message, anchorEl) {
        if (!el) return;
        el.classList.add('lr-invalid', ...LR_INVALID_CLASSES);
        if (el._lrErrorEl && el._lrErrorEl.isConnected) {
            el._lrErrorEl.textContent = message;
            return;
        }
        const p = document.createElement('p');
        p.className = 'lr-inline-error text-[11px] font-semibold text-rose-400 mt-1';
        p.textContent = message;
        (anchorEl || el).insertAdjacentElement('afterend', p);
        el._lrErrorEl = p;
    }

    function showStepFieldErrors(errors) {
        if (!errors || !errors.length) return;
        clearStepInlineErrors();
        errors.forEach((err) => {
            (err.invalidEls || []).forEach((node) => {
                node?.classList.add('lr-invalid', ...LR_INVALID_CLASSES);
            });
            showInlineFieldError(err.el, err.message, err.anchor);
        });
        const first = errors[0];
        const scrollTarget = first.scrollEl || first.anchor || first.el;
        try { scrollTarget?.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch {}
        try { first.el?.focus({ preventScroll: true }); } catch {}
        showToast(first.toast || first.message, true);
    }

    document.addEventListener('input', (e) => {
        const el = e.target;
        if (!el || !el.classList || !el.classList.contains('form-input')) return;
        clearInlineFieldError(el);
        const group = el.closest ? el.closest('[data-lr-group]') : null;
        if (group) {
            group.querySelectorAll('.lr-inline-error').forEach((n) => n.remove());
            group.querySelectorAll('.lr-invalid').forEach((n) => {
                n.classList.remove('lr-invalid', ...LR_INVALID_CLASSES);
            });
        }
    }, true);

    function validateStepOneFields() {
        const errors = [];
        const friend = isFriendMode();
        const group = isGroupMode();
        if (group && !String(groupNameInput?.value ?? state.groupName ?? '').trim()) {
            errors.push({
                el: groupNameInput,
                message: 'Please enter your group name.',
                toast: 'Please enter your group name before continuing.'
            });
        }
        if (!group) {
            if (!String(partnerOneInput?.value || '').trim()) {
                errors.push({
                    el: partnerOneInput,
                    message: 'Please enter your name.',
                    toast: 'Please enter your name before continuing.'
                });
            }
            if (!String(partnerTwoInput?.value || '').trim()) {
                errors.push({
                    el: partnerTwoInput,
                    message: friend ? "Please enter your friend's name." : "Please enter your partner's name.",
                    toast: friend ? "Please enter your friend's name before continuing." : "Please enter your partner's name before continuing."
                });
            }
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(String(state.startDate || '').trim())) {
            errors.push({
                el: startDateInput,
                anchor: document.getElementById('startDatePicker'),
                scrollEl: document.getElementById('startDatePicker'),
                message: group ? 'Please select your squad start date.' : (friend ? 'Please select your friendship start date.' : 'Please select your official start date.'),
                toast: group ? 'Please select your squad start date before continuing.' : (friend ? 'Please select your friendship start date before continuing.' : 'Please select your official start date before continuing.')
            });
        }
        if (!String(introQuoteInput?.value || '').trim()) {
            errors.push({ el: introQuoteInput, message: 'Please write an intro hero quote.', toast: 'Please write an intro hero quote before continuing.' });
        }
        return errors;
    }

    function validateSlideshowQuoteFields() {
        const errors = [];
        state.slideshowQuotes.forEach((q, idx) => {
            const dateEl = slideshowQuotesEditorList.querySelector(`[data-q-date="${q.id}"]`);
            const textEl = slideshowQuotesEditorList.querySelector(`[data-q-text="${q.id}"]`);
            if (!dateEl || !textEl) return;
            const invalid = [];
            if (!String(dateEl.value || '').trim()) invalid.push(dateEl);
            if (!String(textEl.value || '').trim()) invalid.push(textEl);
            if (!invalid.length) return;
            const missingDate = invalid.includes(dateEl);
            const missingQuote = invalid.includes(textEl);
            let msg = `Please complete Quote #${idx + 1}.`;
            if (missingDate && missingQuote) msg = `Please fill in the date/tag and quote for Quote #${idx + 1}.`;
            else if (missingDate) msg = `Please fill in the date/tag for Quote #${idx + 1}.`;
            else msg = `Please write a quote for Quote #${idx + 1}.`;
            errors.push({
                el: invalid[0],
                invalidEls: invalid,
                anchor: dateEl.parentElement,
                message: msg,
                toast: msg
            });
        });
        return errors;
    }

    function validateSoundtrackFields() {
        const errors = [];
        if (!String(songTitleInput?.value || '').trim()) {
            errors.push({ el: songTitleInput, message: 'Please enter the song title.', toast: 'Please enter the song title before continuing.' });
        }
        if (!String(artistNameInput?.value || '').trim()) {
            errors.push({ el: artistNameInput, message: 'Please enter the artist name.', toast: 'Please enter the artist name before continuing.' });
        }
        return errors;
    }

    function validateMemoryFields() {
        const errors = [];
        state.memories.forEach((mem, idx) => {
            const card = memorySlidesEditorList.querySelector(`.mem-book-page[data-mem-page="${idx}"]`);
            if (!card) return;
            const dateEl = card.querySelector(`[data-mem-date="${mem.id}"]`);
            const titleEl = card.querySelector(`[data-mem-title="${mem.id}"]`);
            const captionEl = card.querySelector(`[data-mem-caption="${mem.id}"]`);
            const invalid = [];
            const missing = [];
            if (!String(dateEl?.value || '').trim()) { invalid.push(dateEl); missing.push('Title of the Image'); }
            if (!String(titleEl?.value || '').trim()) { invalid.push(titleEl); missing.push('Chapter Headline'); }
            if (!String(captionEl?.value || '').trim()) { invalid.push(captionEl); missing.push('story caption'); }
            if (!invalid.length) return;
            const chapterNo = formatMemoryChapterNumber(idx);
            const msg = `${chapterNo} needs: ${missing.join(', ')}.`;
            errors.push({
                el: invalid[0],
                invalidEls: invalid,
                anchor: dateEl?.parentElement || card,
                pageIndex: idx,
                message: msg,
                toast: `Please complete ${chapterNo} — ${missing.join(', ')} required.`
            });
        });
        return errors;
    }

    function findCupidValidationError() {
        const pairs = Array.isArray(state.cupidPairs) ? state.cupidPairs : [];
        for (let i = 0; i < pairs.length; i++) {
            const pair = pairs[i] || {};
            if (!String(pair.question || '').trim()) return { idx: i, field: 'question' };
            if (!String(pair.answer || '').trim()) return { idx: i, field: 'answer' };
        }
        return null;
    }

    function clearStepSixErrors() {
        loveNoteInput?.classList.remove('!border-rose-500', 'ring-2', 'ring-rose-500/40');
        loveNoteError?.classList.add('hidden');
        wfWordInputs.forEach((inp) => inp?.classList.remove('!border-rose-500', 'ring-2', 'ring-rose-500/40'));
        wfWordsError?.classList.add('hidden');
    }

    function getWfWordIssue(word) {
        const w = String(word || '').trim().toUpperCase();
        if (!w) return 'missing';
        if (w.length < 3) return 'short';
        if (!/[AEIOU]/.test(w)) return 'novowel';
        return '';
    }

    function getWfWordErrorMessage(issue, idx) {
        if (issue === 'short') return `Word Finder word #${idx + 1} is too short — use at least 3 letters.`;
        if (issue === 'novowel') return `Word Finder word #${idx + 1} must be a real word — include a vowel (A, E, I, O, U).`;
        return `Please fill in Word Finder word #${idx + 1} (3–9 letters) before continuing.`;
    }

    function findStepSixValidationError() {
        if (!String(state.loveNote || '').trim()) return { field: 'loveNote' };
        const words = [0, 1, 2].map((i) => cleanWfWord(wfWordInputs[i]?.value ?? state.wordFinderWords?.[i], ''));
        for (let i = 0; i < 3; i++) {
            const issue = getWfWordIssue(words[i]);
            if (issue) return { field: 'wf', idx: i, issue };
        }
        return null;
    }

    function showStepSixValidationError(err) {
        clearStepSixErrors();
        if (err.field === 'loveNote') {
            loveNoteInput?.classList.add('!border-rose-500', 'ring-2', 'ring-rose-500/40');
            loveNoteError?.classList.remove('hidden');
            loveNoteInput?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            loveNoteInput?.focus({ preventScroll: true });
            showToast(isGroupMode()
                ? 'Please write your final squad message before continuing.'
                : (isFriendMode()
                    ? 'Please write your final friendship message before continuing.'
                    : 'Please write your final love letter message before continuing.'), true);
            return;
        }
        const invalidIdx = [0, 1, 2].filter((i) => getWfWordIssue(cleanWfWord(wfWordInputs[i]?.value, '')));
        const invalidEls = (invalidIdx.length ? invalidIdx : [err.idx]).map((i) => wfWordInputs[i]);
        invalidEls.forEach((inp) => inp?.classList.add('!border-rose-500', 'ring-2', 'ring-rose-500/40'));
        const message = getWfWordErrorMessage(err.issue || 'missing', err.idx);
        if (wfWordsError) {
            wfWordsError.textContent = message;
            wfWordsError.classList.remove('hidden');
        }
        const target = wfWordInputs[err.idx] || wfWordInputs[0];
        target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target?.focus({ preventScroll: true });
        showToast(message, true);
    }

    function renderCupidSingleEditor() {
        const group = isGroupMode();
        const friend = !group && isFriendMode();
        const count = state.cupidPairs.length;
        if (activeCupidEditIdx >= count) activeCupidEditIdx = Math.max(0, count - 1);
        if (activeCupidEditIdx < 0) activeCupidEditIdx = 0;
        const pair = state.cupidPairs[activeCupidEditIdx];
        const qErr = Boolean(cupidEditorError && cupidEditorError.idx === activeCupidEditIdx && cupidEditorError.field === 'question');
        const aErr = Boolean(cupidEditorError && cupidEditorError.idx === activeCupidEditIdx && cupidEditorError.field === 'answer');

        totalCupidPairsBadge.textContent = `Question ${activeCupidEditIdx + 1} of ${count}`;
        prevCupidQuestionBtn.disabled = activeCupidEditIdx === 0;
        nextCupidQuestionBtn.disabled = activeCupidEditIdx >= count - 1;

        cupidSingleQuestionEditor.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-xs font-bold uppercase tracking-wider ${group ? 'text-fuchsia-600' : (friend ? 'text-amber-600' : 'text-rose-300')}">${group ? '🎉 Confetti' : (friend ? '🌟 Star' : '💘 Heart')} #${activeCupidEditIdx + 1} · Question ${activeCupidEditIdx + 1} of ${count}</span>
                <div class="flex flex-wrap items-center justify-end gap-1.5">
                    <span class="dice-hint">Click this to generate a random question</span>
                    <button type="button" id="shuffleCurrentCupidBtn" class="idea-btn idea-btn--rose !px-2.5 !py-1 !text-[11px]">
                        <span aria-hidden="true">🎲</span><span>New Question</span>
                    </button>
                    ${count > 1 ? `<button type="button" id="removeCurrentCupidBtn" class="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs font-medium transition-colors cursor-pointer">Remove</button>` : ''}
                </div>
            </div>
            <div class="grid grid-cols-1 gap-3.5">
                <div class="space-y-1.5">
                    <label for="activeCupidQuestionInput" class="form-label">Question</label>
                    <input type="text" id="activeCupidQuestionInput" value="${escapeHTML(pair.question)}" maxlength="140" placeholder="${group ? 'e.g., Where did the squad first hang out?' : (friend ? 'e.g., Where did we first hang out?' : 'e.g., Where did we have our first date?')}"
                        class="form-input${qErr ? ' !border-rose-500 ring-2 ring-rose-500/40' : ''}">
                    ${qErr ? '<p id="activeCupidQuestionError" class="text-[11px] font-semibold text-rose-400">This question is required.</p>' : ''}
                </div>
                <div class="space-y-1.5">
                    <label for="activeCupidAnswerInput" class="form-label">Expected Answer</label>
                    <input type="text" id="activeCupidAnswerInput" value="${escapeHTML(String(pair.answer || '').toUpperCase())}" maxlength="80" placeholder="${group ? 'e.g., MALL' : (friend ? 'e.g., MALL' : 'e.g., COFFEE SHOP')}" autocomplete="off"
                        class="form-input uppercase tracking-wide${aErr ? ' !border-rose-500 ring-2 ring-rose-500/40' : ''}">
                    ${aErr ? '<p id="activeCupidAnswerError" class="text-[11px] font-semibold text-rose-400">An expected answer is required.</p>' : ''}
                    <p class="form-hint">Auto-capitalized — your ${group ? 'squad' : (friend ? 'friend' : 'partner')}'s answer is checked ignoring capitals &amp; spaces, so "Coffee Shop", "coffeeshop" and "COFFEESHOP" all match.</p>
                </div>
            </div>
        `;

        const clearCupidFieldError = (field, inputEl) => {
            if (cupidEditorError && cupidEditorError.idx === activeCupidEditIdx && cupidEditorError.field === field) {
                cupidEditorError = null;
            }
            inputEl?.classList.remove('!border-rose-500', 'ring-2', 'ring-rose-500/40');
            document.getElementById(field === 'question' ? 'activeCupidQuestionError' : 'activeCupidAnswerError')?.remove();
        };

        document.getElementById('shuffleCurrentCupidBtn')?.addEventListener('click', () => {
            const cur = state.cupidPairs[activeCupidEditIdx];
            if (!cur) return;
            const pool = isGroupMode() ? GROUP_CUPID_QUESTION_IDEAS : (isFriendMode() ? FRIEND_CUPID_QUESTION_IDEAS : CUPID_QUESTION_IDEAS);
            const candidates = pool.filter((x) => x.question !== cur.question);
            const list = candidates.length ? candidates : pool;
            const idea = list[Math.floor(Math.random() * list.length)];
            cur.question = idea.question;
            cur.answer = String(idea.answer || '').toUpperCase();
            cupidEditorError = null;
            renderCupidSingleEditor();
            syncAll();
            showToast(isGroupMode()
                ? 'New squad question loaded — edit the answer to match your crew!'
                : (isFriendMode()
                    ? 'New friendship question loaded — edit the answer to match you two!'
                    : 'New question idea loaded — edit the answer to match you two!'));
        });

        document.getElementById('activeCupidQuestionInput')?.addEventListener('input', (e) => {
            state.cupidPairs[activeCupidEditIdx].question = e.target.value;
            clearCupidFieldError('question', e.target);
            syncAll();
        });

        document.getElementById('activeCupidAnswerInput')?.addEventListener('input', (e) => {
            const upper = e.target.value.toUpperCase();
            if (e.target.value !== upper) e.target.value = upper;
            state.cupidPairs[activeCupidEditIdx].answer = upper;
            clearCupidFieldError('answer', e.target);
            syncAll();
        });

        document.getElementById('removeCurrentCupidBtn')?.addEventListener('click', () => {
            state.cupidPairs.splice(activeCupidEditIdx, 1);
            if (activeCupidEditIdx >= state.cupidPairs.length) {
                activeCupidEditIdx = Math.max(0, state.cupidPairs.length - 1);
            }
            cupidEditorError = null;
            renderCupidSingleEditor();
            syncAll();
            showToast('Question removed.');
        });
    }

    prevCupidQuestionBtn.addEventListener('click', () => {
        if (activeCupidEditIdx > 0) {
            activeCupidEditIdx -= 1;
            renderCupidSingleEditor();
        }
    });

    nextCupidQuestionBtn.addEventListener('click', () => {
        if (activeCupidEditIdx < state.cupidPairs.length - 1) {
            activeCupidEditIdx += 1;
            renderCupidSingleEditor();
        }
    });

    document.getElementById('addCupidPairBtn').addEventListener('click', () => {
        if (state.cupidPairs.length >= MAX_CUPID_PAIRS) {
            showToast(`Maximum of ${MAX_CUPID_PAIRS} ${isGroupMode() ? 'confetti' : (isFriendMode() ? 'stars' : 'hearts')} & questions reached.`, true);
            return;
        }
        const num = state.cupidPairs.length + 1;
        state.cupidPairs.push({
            id: `cp-${Date.now()}-${num}`,
            question: '',
            answer: ''
        });
        activeCupidEditIdx = state.cupidPairs.length - 1;
        cupidEditorError = null;
        renderCupidSingleEditor();
        syncAll();
        showToast(`Question #${num} added — fill in the question and answer!`);
    });

    function renderSlideshowQuotesEditor() {
        slideshowQuotesEditorList.innerHTML = '';
        totalQuotesBadge.textContent = `${state.slideshowQuotes.length} / ${MAX_QUOTES} Quotes`;
        const addQuoteBtn = document.getElementById('addSlideshowQuoteBtn');
        if (addQuoteBtn) {
            const atMax = state.slideshowQuotes.length >= MAX_QUOTES;
            addQuoteBtn.disabled = atMax;
            addQuoteBtn.classList.toggle('opacity-40', atMax);
            addQuoteBtn.classList.toggle('cursor-not-allowed', atMax);
        }

        state.slideshowQuotes.forEach((item, idx) => {
            const row = document.createElement('div');
            row.className = 'p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3';
            row.dataset.lrGroup = 'quote';
            row.innerHTML = `
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="text-[11px] font-bold uppercase tracking-wider text-amber-300">Slide Quote #${idx + 1}</span>
                    <div class="flex flex-wrap items-center justify-end gap-1.5">
                        <span class="dice-hint">Click this to generate a random quote</span>
                        <button type="button" data-q-shuffle="${item.id}" class="q-shuffle-btn idea-btn !px-2.5 !py-1 !text-[11px]" title="New quote idea"><span aria-hidden="true">🎲</span><span>New Quote</span></button>
                        <button type="button" data-q-up="${idx}" ${idx === 0 ? 'disabled' : ''} class="q-up-btn px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-xs text-slate-200 transition-colors cursor-pointer" title="Move Up">↑</button>
                        <button type="button" data-q-down="${idx}" ${idx === state.slideshowQuotes.length - 1 ? 'disabled' : ''} class="q-down-btn px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-xs text-slate-200 transition-colors cursor-pointer" title="Move Down">↓</button>
                        ${state.slideshowQuotes.length > 1 ? `<button type="button" data-q-del="${item.id}" class="q-del-btn px-2.5 py-0.5 rounded-md bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs transition-colors cursor-pointer">Remove</button>` : ''}
                    </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <input type="text" data-q-date="${item.id}" value="${escapeHTML(item.date)}" maxlength="40" placeholder="Date / Tag (e.g., JUNE 18, 2018)"
                        class="q-date-input form-input form-input--sm sm:col-span-4">
                    <input type="text" data-q-text="${item.id}" value="${escapeHTML(item.quote)}" maxlength="130" placeholder="Write a slideshow quote..."
                        class="q-text-input form-input form-input--sm sm:col-span-8">
                </div>
            `;
            slideshowQuotesEditorList.appendChild(row);
        });

        document.querySelectorAll('.q-date-input').forEach(inp => {
            inp.addEventListener('input', (e) => {
                const q = state.slideshowQuotes.find(x => x.id === e.target.dataset.qDate);
                if (q) { q.date = e.target.value; syncAll(); }
            });
        });
        document.querySelectorAll('.q-text-input').forEach(inp => {
            inp.addEventListener('input', (e) => {
                const q = state.slideshowQuotes.find(x => x.id === e.target.dataset.qText);
                if (q) { q.quote = e.target.value; syncAll(); }
            });
        });
        document.querySelectorAll('.q-up-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const i = parseInt(btn.dataset.qUp, 10);
                if (i > 0) {
                    [state.slideshowQuotes[i - 1], state.slideshowQuotes[i]] = [state.slideshowQuotes[i], state.slideshowQuotes[i - 1]];
                    renderSlideshowQuotesEditor(); syncAll();
                }
            });
        });
        document.querySelectorAll('.q-down-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const i = parseInt(btn.dataset.qDown, 10);
                if (i < state.slideshowQuotes.length - 1) {
                    [state.slideshowQuotes[i], state.slideshowQuotes[i + 1]] = [state.slideshowQuotes[i + 1], state.slideshowQuotes[i]];
                    renderSlideshowQuotesEditor(); syncAll();
                }
            });
        });
        document.querySelectorAll('.q-del-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                state.slideshowQuotes = state.slideshowQuotes.filter(x => x.id !== btn.dataset.qDel);
                renderSlideshowQuotesEditor(); syncAll();
                showToast('Quote removed.');
            });
        });
        document.querySelectorAll('.q-shuffle-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const q = state.slideshowQuotes.find(x => x.id === btn.dataset.qShuffle);
                if (!q) return;
                const pool = isGroupMode() ? GROUP_SLIDESHOW_QUOTE_IDEAS : (isFriendMode() ? FRIEND_SLIDESHOW_QUOTE_IDEAS : SLIDESHOW_QUOTE_IDEAS);
                const candidates = pool.filter(x => x.quote !== q.quote);
                const list = candidates.length ? candidates : pool;
                const idea = list[Math.floor(Math.random() * list.length)];
                q.date = idea.date;
                q.quote = idea.quote;
                renderSlideshowQuotesEditor(); syncAll();
                showToast('New quote idea loaded!');
            });
        });
    }

    document.getElementById('addSlideshowQuoteBtn').addEventListener('click', () => {
        if (state.slideshowQuotes.length >= MAX_QUOTES) {
            showToast(`Maximum of ${MAX_QUOTES} slideshow quotes reached.`, true);
            return;
        }
        const num = state.slideshowQuotes.length + 1;
        const group = isGroupMode();
        const friend = !group && isFriendMode();
        const idea = pickDistinctIdeas(group ? GROUP_SLIDESHOW_QUOTE_IDEAS : (friend ? FRIEND_SLIDESHOW_QUOTE_IDEAS : SLIDESHOW_QUOTE_IDEAS), 1)[0];
        state.slideshowQuotes.push({
            id: `q-${Date.now()}`,
            date: idea?.date || `MOMENT 0${num}`,
            quote: idea?.quote || (group
                ? 'Every hangout with the squad turns into a memory worth keeping forever.'
                : (friend
                    ? 'Every moment with a good friend becomes a memory worth keeping forever.'
                    : 'Every moment with you is a memory worth keeping forever.'))
        });
        renderSlideshowQuotesEditor();
        syncAll();
        showToast(`Slideshow quote #${num} added!`);
    });

    const MEMORY_CAPTION_TOPICS = [
        { re: /\b(coffee|cafe|caf[eé]|latte|mocha|kapeng|brewed?)\b/i, headline: 'Coffee Dates & Endless Conversations', caption: 'Coffee dates with you hit different — just the two of us, warm cups, and hours that felt like minutes.' },
        { re: /\b(beach|sea|ocean|island|sand|waves?|swim)\b/i, headline: 'Salt Air & Sandy Feet', caption: 'Sun, sand, and your hand in mine — the beach with you is my favorite kind of paradise.' },
        { re: /\b(movie|cinema|netflix|film|series|watch)\b/i, headline: 'Movie Nights & Shared Popcorn', caption: 'Curled up next to you for movie night — honestly, I spent half the film just smiling at you.' },
        { re: /\b(dinner|lunch|supper|eat|food|resto|restaurant|ramen|pizza|burger|milk tea)\b/i, headline: 'Dinner Dates & Full Hearts', caption: 'Sharing a meal with you turns an ordinary table into my favorite place in the world.' },
        { re: /\b(birthday|bday|born)\b/i, headline: 'Another Year of Celebrating You', caption: 'Celebrating another year of you — the world got luckier the day you were born, and so did I.' },
        { re: /\b(anniversary|monthsary|months?|years?)\b/i, headline: 'Still Choosing You, Every Day', caption: 'Another chapter of us — and I would still choose you in every single lifetime.' },
        { re: /\b(travel|trip|road|ride|flight|vacation|tour|island hopping)\b/i, headline: 'Windows Down, Music Up', caption: 'Every road and every trip feels like home as long as you are sitting right beside me.' },
        { re: /\b(rain|rainy|storm|umbrella)\b/i, headline: 'Cozy Blankets & Warm Cups', caption: 'Rainy days with you are my favorite — cozy blankets, slow moments, and your warmth beside me.' },
        { re: /\b(sunset|sunrise|view|sky|stargaz)/i, headline: 'Golden Skies & You Beside Me', caption: 'Watching the sky change colors next to you — even the sunset cannot compete with you.' },
        { re: /\b(park|walk|stroll|garden|picnic)\b/i, headline: 'Slow Walks & Long Talks', caption: 'A quiet walk together, hand in hand — the simplest moments with you are always the best.' },
        { re: /\b(concert|music|song|karaoke|sing|gig)\b/i, headline: 'Our Playlist, Live and Loud', caption: 'Music sounds sweeter when I am sharing it with you — our playlist is basically our soundtrack.' },
        { re: /\b(game|gaming|arcade|board ?game|billiard|bowling)\b/i, headline: 'Game Nights & Friendly Rivalry', caption: 'Game nights with you get competitive, messy, and endlessly fun — I love every second of it.' },
        { re: /\b(mall|shop|shopping|bazaar|market)\b/i, headline: 'Mall Walks & Shared Snacks', caption: 'A day out together — window shopping, snacks, and a hundred laughs along the way.' },
        { re: /\b(call|video ?call|chat|talk|text|videocall)\b/i, headline: 'Calls That Felt Like Home', caption: 'Even from afar, your voice is my favorite sound — every call with you feels like coming home.' },
        { re: /\b(flower|flowers|bouquet|gift|surprise|roses?)\b/i, headline: 'Little Surprises, Big Smiles', caption: 'A little surprise, a heartfelt moment — you always know how to make me feel so loved.' },
        { re: /\b(morning|breakfast|brunch|sunrise)\b/i, headline: 'Lazy Mornings & Slow Coffee', caption: 'Slow mornings and shared breakfasts with you — the sweetest way to start any day.' },
        { re: /\b(night|late|midnight|stargaz)\b/i, headline: 'Late Nights & Deeper Talks', caption: 'Late-night talks with you are my favorite therapy — the hours fly by and my heart stays full.' },
        { re: /\b(holiday|christmas|valentine|new ?year|halloween|thanksgiving)\b/i, headline: 'Holiday Cheer With My Favorite Person', caption: 'Celebrating the season with you makes everything feel brighter, warmer, and a little more magical.' },
        { re: /\b(home|house|family|bonding|living)\b/i, headline: 'Home Is Wherever You Are', caption: 'With you, every place feels like home — and every ordinary moment turns into a treasure.' }
    ];

    const FRIEND_MEMORY_CAPTION_TOPICS = [
        { re: /\b(coffee|cafe|caf[eé]|latte|mocha|kapeng|brewed?)\b/i, headline: 'Coffee Runs & Endless Conversations', caption: 'Coffee runs with you hit different — two warm cups, one shared snack, and stories that never ran out.' },
        { re: /\b(beach|sea|ocean|island|sand|waves?|swim)\b/i, headline: 'Salt Air & Bestie Selfies', caption: 'Sun, sand, and my favorite person to photobomb — the beach with you is always a good idea.' },
        { re: /\b(movie|cinema|netflix|film|series|watch)\b/i, headline: 'Movie Nights & Shared Popcorn', caption: 'Curled up next to you for movie night — half the time we talked through the film and laughed even harder.' },
        { re: /\b(dinner|lunch|supper|eat|food|resto|restaurant|ramen|pizza|burger|milk tea)\b/i, headline: 'Good Food, Better Company', caption: 'Sharing a meal with you turns an ordinary table into the loudest, happiest table in the room.' },
        { re: /\b(birthday|bday|born)\b/i, headline: 'Another Year of Celebrating You', caption: 'Celebrating another year of you — the world got a little brighter the day you were born, and so did I.' },
        { re: /\b(anniversary|monthsary|months?|years?)\b/i, headline: 'Still the Best Team, Every Year', caption: 'Another year of friendship in the books — and I would still pick you as my person every single time.' },
        { re: /\b(travel|trip|road|ride|flight|vacation|tour|island hopping)\b/i, headline: 'Windows Down, Playlist Loud', caption: 'Every road and every trip feels like an adventure as long as you are in the passenger seat.' },
        { re: /\b(rain|rainy|storm|umbrella)\b/i, headline: 'Cozy Talks While It Poured', caption: 'Rainy days with you are the best — cozy corners, slow talks, and laughing at the weather outside.' },
        { re: /\b(sunset|sunrise|view|sky|stargaz)/i, headline: 'Golden Skies & Good Company', caption: 'Watching the sky change colors next to you — even the sunset knows how to share the spotlight.' },
        { re: /\b(park|walk|stroll|garden|picnic)\b/i, headline: 'Slow Walks & Long Talks', caption: 'A quiet walk and a long conversation — the simplest moments with you are always the best.' },
        { re: /\b(concert|music|song|karaoke|sing|gig)\b/i, headline: 'Our Playlist, Live and Loud', caption: 'Music sounds better when I am sharing it with you — our playlist is basically our friendship soundtrack.' },
        { re: /\b(game|gaming|arcade|board ?game|billiard|bowling)\b/i, headline: 'Game Nights & Friendly Rivalry', caption: 'Game nights with you get competitive, messy, and endlessly fun — I love every second of it.' },
        { re: /\b(mall|shop|shopping|bazaar|market)\b/i, headline: 'Mall Days & Shared Snacks', caption: 'A day out together — window shopping, snacks, and a hundred inside jokes along the way.' },
        { re: /\b(call|video ?call|chat|talk|text|videocall)\b/i, headline: 'Calls That Never Get Boring', caption: 'Near or far, a call with you always turns a boring day around — we could talk for hours and never run out.' },
        { re: /\b(flower|flowers|bouquet|gift|surprise|roses?)\b/i, headline: 'Little Surprises, Big Smiles', caption: 'A little surprise, a heartfelt moment — you always know how to show up for the people you care about.' },
        { re: /\b(morning|breakfast|brunch|sunrise)\b/i, headline: 'Slow Mornings & Big Plans', caption: 'Slow mornings and big plans with you — the sweetest way to start any day.' },
        { re: /\b(night|late|midnight|stargaz)\b/i, headline: 'Late Nights & Deeper Talks', caption: 'Late-night talks with you are the best kind of therapy — the hours fly by and the friendship grows deeper.' },
        { re: /\b(holiday|christmas|valentine|new ?year|halloween|thanksgiving)\b/i, headline: 'Holiday Cheer With My Favorite People', caption: 'Celebrating the season with you makes everything feel brighter, warmer, and a little more magical.' },
        { re: /\b(home|house|family|bonding|living)\b/i, headline: 'Home Is Where the Besties Are', caption: 'With you, every place feels like home — and every ordinary moment turns into a treasure.' }
    ];

    const GROUP_MEMORY_CAPTION_TOPICS = [
        { re: /\b(coffee|cafe|caf[eé]|latte|mocha|kapeng|brewed?)\b/i, headline: 'Cafe Runs & Endless Chatter', caption: 'Cafe runs with the squad hit different — one small table, too many drinks, and stories that never ran out.' },
        { re: /\b(beach|sea|ocean|island|sand|waves?|swim)\b/i, headline: 'Salt Air & Group Selfies', caption: 'Sun, sand, and the whole crew photobombing — the beach with the squad is always a good idea.' },
        { re: /\b(movie|cinema|netflix|film|series|watch)\b/i, headline: 'Movie Nights & Shared Popcorn', caption: 'Movie night with the squad means half the film was commentary and the other half was laughing at each other.' },
        { re: /\b(dinner|lunch|supper|eat|food|resto|restaurant|ramen|pizza|burger|milk tea)\b/i, headline: 'One Table, Endless Orders', caption: 'Sharing a meal with the squad turns an ordinary table into the loudest, happiest table in the room.' },
        { re: /\b(birthday|bday|born)\b/i, headline: 'Another Year of Celebrating You', caption: 'Celebrating another year of you — the whole squad showed up loud, and we would not have it any other way.' },
        { re: /\b(anniversary|monthsary|months?|years?)\b/i, headline: 'Still the Best Squad, Every Year', caption: 'Another year of the squad in the books — and we would still pick this group every single time.' },
        { re: /\b(travel|trip|road|ride|flight|vacation|tour|island hopping)\b/i, headline: 'Windows Down, Playlist Loud', caption: 'Every road and every trip is an adventure when the whole squad is packed in and singing along.' },
        { re: /\b(rain|rainy|storm|umbrella)\b/i, headline: 'Cozy Talks While It Poured', caption: 'Rainy days with the squad are the best — cozy corners, slow talks, and laughing at the weather outside.' },
        { re: /\b(sunset|sunrise|view|sky|stargaz)/i, headline: 'Golden Skies & Good Company', caption: 'Watching the sky change colors with the whole crew — even the sunset knows how to share the spotlight.' },
        { re: /\b(park|walk|stroll|garden|picnic)\b/i, headline: 'Slow Walks & Long Talks', caption: 'A quiet walk and a long conversation with the squad — the simplest moments are always the best.' },
        { re: /\b(concert|music|song|karaoke|sing|gig)\b/i, headline: 'Our Playlist, Live and Loud', caption: 'Music sounds better with the squad around — nobody hits the notes, but together we sound like a concert.' },
        { re: /\b(game|gaming|arcade|board ?game|billiard|bowling)\b/i, headline: 'Game Nights & Friendly Rivalry', caption: 'Game nights with the squad get competitive, messy, and endlessly fun — someone is always accusing someone of cheating.' },
        { re: /\b(mall|shop|shopping|bazaar|market)\b/i, headline: 'Mall Days & Shared Snacks', caption: 'A day out with the whole crew — half of us shop, half of us snack, and everyone is laughing.' },
        { re: /\b(call|video ?call|chat|talk|text|videocall)\b/i, headline: 'Group Chats That Never Sleep', caption: 'Near or far, the group chat always lights up — hundreds of messages and zero context, the way we like it.' },
        { re: /\b(flower|flowers|bouquet|gift|surprise|roses?)\b/i, headline: 'Little Surprises, Big Smiles', caption: 'A little surprise, a loud greeting — the squad always knows how to show up for each other.' },
        { re: /\b(morning|breakfast|brunch|sunrise)\b/i, headline: 'Slow Mornings & Big Plans', caption: 'Slow mornings and big plans with the squad — the sweetest way to start any day.' },
        { re: /\b(night|late|midnight|stargaz)\b/i, headline: 'Late Nights & Deeper Talks', caption: 'Late-night talks with the squad are the best kind of therapy — the hours fly by and the bond grows deeper.' },
        { re: /\b(holiday|christmas|valentine|new ?year|halloween|thanksgiving)\b/i, headline: 'Holiday Cheer With the Whole Squad', caption: 'Celebrating the season with the crew makes everything feel brighter, louder, and a little more magical.' },
        { re: /\b(home|house|family|bonding|living)\b/i, headline: 'Home Is Where the Squad Is', caption: 'With this group, every place feels like home — and every ordinary moment turns into a treasure.' }
    ];

    function buildAutoMemoryHeadline(title) {
        const cleanTitle = normalizeMemoryImageTitle(title);
        if (!cleanTitle) return '';
        const group = isGroupMode();
        const friend = !group && isFriendMode();
        const topics = group ? GROUP_MEMORY_CAPTION_TOPICS : (friend ? FRIEND_MEMORY_CAPTION_TOPICS : MEMORY_CAPTION_TOPICS);
        const topic = topics.find((t) => t.re.test(cleanTitle));
        if (topic?.headline) return topic.headline;
        const fallback = group
            ? (/^(our|the|a|an|my)\b/i.test(cleanTitle)
                ? `${cleanTitle} — A Squad Memory`
                : `Our ${cleanTitle} Squad Adventure`)
            : (friend
                ? (/^(our|the|a|an|my)\b/i.test(cleanTitle)
                    ? `${cleanTitle} — A Friendship Memory`
                    : `Our ${cleanTitle} Adventure`)
                : (/^(our|the|a|an|my)\b/i.test(cleanTitle)
                    ? `${cleanTitle} — A Memory to Keep`
                    : `The Story of Our ${cleanTitle}`));
        return fallback.length > 45 ? `${fallback.slice(0, 42)}...` : fallback;
    }

    function buildAutoMemoryCaption(title) {
        const cleanTitle = normalizeMemoryImageTitle(title);
        if (!cleanTitle) return '';
        const group = isGroupMode();
        const friend = !group && isFriendMode();
        const topics = group ? GROUP_MEMORY_CAPTION_TOPICS : (friend ? FRIEND_MEMORY_CAPTION_TOPICS : MEMORY_CAPTION_TOPICS);
        const topic = topics.find((t) => t.re.test(cleanTitle));
        if (topic) return topic.caption;
        const fallback = group
            ? `Every time I think about "${cleanTitle}", I cannot help but smile — another favorite memory with the whole squad.`
            : (friend
                ? `Every time I think about "${cleanTitle}", I cannot help but smile — another favorite memory with my favorite people.`
                : `Every time I think about "${cleanTitle}", I cannot help but smile — another favorite memory with you that I would happily relive.`);
        return fallback.length > 180 ? `${fallback.slice(0, 177)}...` : fallback;
    }

    function getMemoryBookTheme() {
        return state.theme || DEFAULT_THEME_BY_MODE[getKeepsakeMode()] || 'spotify';
    }

    function syncMemoryBookTheme() {
        const book = memorySlidesEditorList.querySelector('.mem-book');
        if (book) book.dataset.bookTheme = getMemoryBookTheme();
    }

    function applyMemoryBookActivePage(idx) {
        memoryBookIndex = Math.max(0, Math.min(idx, Math.max(0, state.memories.length - 1)));
        updateMemoryBookNav();
    }

    function updateMemoryBookNav() {
        const book = memorySlidesEditorList.querySelector('.mem-book');
        if (!book) return;
        const total = state.memories.length;
        const idx = Math.max(0, Math.min(memoryBookIndex, total - 1));
        const prevBtn = book.querySelector('.mem-book-arrow--prev');
        const nextBtn = book.querySelector('.mem-book-arrow--next');
        if (prevBtn) prevBtn.disabled = memoryBookTurning || idx <= 0;
        if (nextBtn) nextBtn.disabled = memoryBookTurning || idx >= total - 1;
        book.querySelectorAll('.mem-book-dot').forEach((dot) => {
            const dotIdx = parseInt(dot.dataset.memDot, 10);
            const active = dotIdx === idx;
            dot.classList.toggle('is-active', active);
            dot.classList.toggle('is-done', dotIdx < idx);
            dot.setAttribute('aria-current', active ? 'page' : 'false');
        });
        book.querySelectorAll('.mem-book-page').forEach((page) => {
            const active = parseInt(page.dataset.memPage, 10) === idx;
            page.classList.toggle('is-active', active);
            page.setAttribute('aria-hidden', active ? 'false' : 'true');
        });
        const counter = book.querySelector('.mem-book-counter');
        if (counter && total > 0) counter.textContent = `Page ${idx + 1} of ${total} · ${formatMemoryChapterNumber(idx)}`;
    }

    function clearMemoryBookFold(book) {
        if (!book) return;
        book.querySelectorAll('.mem-book-sheet').forEach((el) => el.remove());
        book.classList.remove('is-turning');
        delete book.dataset.turnDir;
    }

    function cloneMemoryBookLeaf(leaf) {
        const clone = leaf.cloneNode(true);
        if (clone.id) clone.removeAttribute('id');
        clone.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
        clone.querySelectorAll('[for]').forEach((el) => el.removeAttribute('for'));
        const origFields = leaf.querySelectorAll('input, textarea');
        const cloneFields = clone.querySelectorAll('input, textarea');
        origFields.forEach((orig, i) => {
            const target = cloneFields[i];
            if (!target) return;
            if (orig.tagName === 'INPUT' && (orig.type === 'file' || orig.type === 'hidden')) return;
            try { target.value = orig.value; } catch {}
        });
        return clone;
    }

    function buildMemoryBookFoldSheet(book, fromPage, toPage, dir) {
        const frame = book ? book.querySelector('.mem-book-frame') : null;
        const spread = book ? book.querySelector('.mem-book-spread') : null;
        if (!frame || !spread || !fromPage || !toPage) return null;
        const isNext = dir > 0;
        const frontLeaf = fromPage.querySelector(isNext ? '.mem-book-leaf--right' : '.mem-book-leaf--left');
        const backLeaf = toPage.querySelector(isNext ? '.mem-book-leaf--left' : '.mem-book-leaf--right');
        if (!frontLeaf || !backLeaf) return null;
        const axis = window.matchMedia('(max-width: 767px)').matches ? 'x' : 'y';
        const spreadRect = spread.getBoundingClientRect();
        const frameRect = frame.getBoundingClientRect();
        const offsetX = spreadRect.left - frameRect.left - (frame.clientLeft || 0);
        const offsetY = spreadRect.top - frameRect.top - (frame.clientTop || 0);
        const leafRect = frontLeaf.getBoundingClientRect();
        const sheet = document.createElement('div');
        sheet.className = 'mem-book-sheet';
        sheet.dataset.foldAxis = axis;
        sheet.dataset.foldDir = isNext ? 'next' : 'prev';
        sheet.setAttribute('aria-hidden', 'true');
        sheet.style.left = `${(leafRect.left - spreadRect.left + offsetX).toFixed(2)}px`;
        sheet.style.top = `${(leafRect.top - spreadRect.top + offsetY).toFixed(2)}px`;
        sheet.style.width = `${leafRect.width.toFixed(2)}px`;
        sheet.style.height = `${leafRect.height.toFixed(2)}px`;
        sheet.style.transformOrigin = axis === 'x'
            ? (isNext ? '50% 0%' : '50% 100%')
            : (isNext ? '0% 50%' : '100% 50%');
        const front = document.createElement('div');
        front.className = 'mem-book-sheet-face mem-book-sheet-face--front';
        front.appendChild(cloneMemoryBookLeaf(frontLeaf));
        const back = document.createElement('div');
        back.className = 'mem-book-sheet-face mem-book-sheet-face--back';
        back.appendChild(cloneMemoryBookLeaf(backLeaf));
        sheet.appendChild(front);
        sheet.appendChild(back);
        return sheet;
    }

    function animateMemoryBookFoldSheet(sheet, dir) {
        const isNext = dir > 0;
        const axis = sheet.dataset.foldAxis;
        const startTransform = axis === 'x' ? 'rotateX(0deg)' : 'rotateY(0deg)';
        const endTransform = axis === 'x'
            ? `rotateX(${isNext ? 180 : -180}deg)`
            : `rotateY(${isNext ? -180 : 180}deg)`;
        if (typeof sheet.animate === 'function') {
            sheet.animate(
                [{ transform: startTransform }, { transform: endTransform }],
                { duration: MEMORY_BOOK_FOLD_MS, easing: 'cubic-bezier(0.48, 0.04, 0.52, 0.96)', fill: 'forwards' }
            );
            return;
        }
        sheet.style.transform = startTransform;
        void sheet.offsetWidth;
        sheet.style.transition = `transform ${MEMORY_BOOK_FOLD_MS}ms cubic-bezier(0.48, 0.04, 0.52, 0.96)`;
        sheet.style.transform = endTransform;
    }

    function goToMemoryBookPage(idx, options = {}) {
        const total = state.memories.length;
        if (!total) return;
        const target = Math.max(0, Math.min(idx, total - 1));
        const book = memorySlidesEditorList.querySelector('.mem-book');
        const current = Math.max(0, Math.min(memoryBookIndex, total - 1));
        if (!book) { memoryBookIndex = target; return; }
        if (target === current) {
            if (!memoryBookTurning) applyMemoryBookActivePage(target);
            return;
        }
        const instant = options.instant || prefersReducedMotion || memoryBookTurning;
        if (instant) {
            memoryBookTurnToken++;
            memoryBookTurning = false;
            clearMemoryBookFold(book);
            applyMemoryBookActivePage(target);
            return;
        }
        const dir = target > current ? 1 : -1;
        const fromPage = book.querySelector(`.mem-book-page[data-mem-page="${current}"]`);
        const toPage = book.querySelector(`.mem-book-page[data-mem-page="${target}"]`);
        const frame = book.querySelector('.mem-book-frame');
        const sheet = buildMemoryBookFoldSheet(book, fromPage, toPage, dir);
        if (!frame || !sheet) {
            memoryBookTurnToken++;
            memoryBookTurning = false;
            clearMemoryBookFold(book);
            applyMemoryBookActivePage(target);
            return;
        }
        const token = ++memoryBookTurnToken;
        memoryBookTurning = true;
        book.classList.add('is-turning');
        book.dataset.turnDir = dir > 0 ? 'next' : 'prev';
        updateMemoryBookNav();
        frame.appendChild(sheet);
        animateMemoryBookFoldSheet(sheet, dir);
        window.setTimeout(() => {
            if (token !== memoryBookTurnToken) return;
            applyMemoryBookActivePage(target);
        }, MEMORY_BOOK_FOLD_MS / 2);
        window.setTimeout(() => {
            if (token !== memoryBookTurnToken) return;
            memoryBookTurning = false;
            clearMemoryBookFold(book);
            updateMemoryBookNav();
        }, MEMORY_BOOK_FOLD_MS + 30);
    }

    function renderMemoryEditorList() {
        const total = state.memories.length;
        memoryBookIndex = Math.max(0, Math.min(memoryBookIndex, total - 1));
        memoryBookTurning = false;
        memoryBookTurnToken++;
        memorySlidesEditorList.innerHTML = '';
        totalChaptersBadge.textContent = `${total} / ${MAX_MEMORIES} Photos`;
        if (!total) return;

        const book = document.createElement('div');
        book.className = 'mem-book';
        book.dataset.bookTheme = getMemoryBookTheme();

        const pagesHTML = state.memories.map((mem, idx) => {
            const previewImg = mem.image || getPresetSVG(mem.preset, idx);
            const chapterNo = formatMemoryChapterNumber(idx);
            const active = idx === memoryBookIndex;
            return `
                <article class="mem-book-page${active ? ' is-active' : ''}" data-mem-page="${idx}" data-mem-id="${mem.id}" data-lr-group="memory" aria-hidden="${active ? 'false' : 'true'}">
                    <div class="mem-book-leaf mem-book-leaf--left">
                        <span class="mem-book-ornament mem-book-ornament--tl" aria-hidden="true">✦</span>
                        <span class="mem-book-ornament mem-book-ornament--br" aria-hidden="true">✦</span>
                        <span class="mem-book-ribbon" aria-hidden="true"></span>
                        <span class="mem-book-chapter-tag">Photo &amp; ${chapterNo}</span>
                        <figure class="mem-book-photo-frame">
                            <img src="${previewImg}" alt="Memory Preview — ${chapterNo}" class="mem-book-photo">
                            <figcaption class="mem-book-photo-tag${mem.image ? '' : ' mem-book-photo-tag--placeholder'}">${mem.image ? '✨ Auto-enhanced' : 'Artistic placeholder'}</figcaption>
                        </figure>
                        <label class="mem-book-upload">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 4v11m0-11L8 8m4-4l4 4"/></svg>
                            <span>Upload Photo</span>
                            <input type="file" accept="image/*" data-mem-photo="${mem.id}" class="sr-only mem-photo-input">
                        </label>
                    </div>
                    <div class="mem-book-leaf mem-book-leaf--right">
                        <div class="mem-book-page-head">
                            <span class="mem-book-chapter-label">${chapterNo}</span>
                            <div class="mem-book-tools">
                                <span class="dice-hint">Click this to generate a random chapter</span>
                                <button type="button" data-mem-shuffle="${mem.id}" class="mem-shuffle-btn mem-book-btn mem-book-btn--accent" title="New chapter idea">
                                    <span aria-hidden="true">🎲</span><span>New Chapter</span>
                                </button>
                                <button type="button" data-move-up="${idx}" ${idx === 0 ? 'disabled' : ''} class="move-up-btn mem-book-btn mem-book-btn--icon" title="Move chapter earlier" aria-label="Move chapter earlier">↑</button>
                                <button type="button" data-move-down="${idx}" ${idx === total - 1 ? 'disabled' : ''} class="move-down-btn mem-book-btn mem-book-btn--icon" title="Move chapter later" aria-label="Move chapter later">↓</button>
                                ${total > 1 ? `<button type="button" data-remove="${mem.id}" class="remove-mem-btn mem-book-btn mem-book-btn--remove" title="Remove this chapter">Remove</button>` : ''}
                            </div>
                        </div>
                        <div class="mem-book-field">
                            <label class="mem-book-label" for="mem-date-${mem.id}">Title of the Image</label>
                            <input id="mem-date-${mem.id}" type="text" data-mem-date="${mem.id}" value="${escapeHTML(mem.dateLabel)}" maxlength="34" placeholder="Title of the Image"
                                class="mem-date-input form-input form-input--sm mem-book-input">
                        </div>
                        <div class="mem-book-field">
                            <label class="mem-book-label" for="mem-title-${mem.id}">Chapter Headline</label>
                            <input id="mem-title-${mem.id}" type="text" data-mem-title="${mem.id}" value="${escapeHTML(mem.title)}" maxlength="45" placeholder="Chapter Headline"
                                class="mem-title-input form-input form-input--sm mem-book-input mem-book-input--headline">
                        </div>
                        <div class="mem-book-field mem-book-field--grow">
                            <label class="mem-book-label" for="mem-caption-${mem.id}">Story Caption</label>
                            <textarea id="mem-caption-${mem.id}" data-mem-caption="${mem.id}" rows="4" maxlength="180" placeholder="Write the story behind this memory..."
                                class="mem-caption-input form-input form-input--sm mem-book-input mem-book-input--story">${escapeHTML(mem.caption)}</textarea>
                        </div>
                        <p class="mem-book-pagefoot" aria-hidden="true">— ${chapterNo} · Page ${idx + 1} of ${total} —</p>
                    </div>
                </article>`;
        }).join('');

        const dotsHTML = state.memories.map((mem, idx) => (
            `<button type="button" class="mem-book-dot${idx === memoryBookIndex ? ' is-active' : ''}${idx < memoryBookIndex ? ' is-done' : ''}" data-mem-dot="${idx}" aria-label="Go to ${formatMemoryChapterNumber(idx)}" aria-current="${idx === memoryBookIndex ? 'page' : 'false'}"><span></span></button>`
        )).join('');

        book.innerHTML = `
            <div class="mem-book-stage">
                <button type="button" class="mem-book-arrow mem-book-arrow--prev" aria-label="Previous page" title="Previous page">
                    <svg fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/></svg>
                </button>
                <div class="mem-book-frame">
                    <div class="mem-book-spread">${pagesHTML}</div>
                    <span class="mem-book-shade" aria-hidden="true"></span>
                </div>
                <button type="button" class="mem-book-arrow mem-book-arrow--next" aria-label="Next page" title="Next page">
                    <svg fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
                </button>
            </div>
            <div class="mem-book-footer">
                <div class="mem-book-dots" role="group" aria-label="Memory book pages">${dotsHTML}</div>
                <div class="mem-book-counter" aria-live="polite">Page ${memoryBookIndex + 1} of ${total} · ${formatMemoryChapterNumber(memoryBookIndex)}</div>
            </div>
        `;
        memorySlidesEditorList.appendChild(book);

        book.querySelector('.mem-book-arrow--prev')?.addEventListener('click', () => goToMemoryBookPage(memoryBookIndex - 1));
        book.querySelector('.mem-book-arrow--next')?.addEventListener('click', () => goToMemoryBookPage(memoryBookIndex + 1));
        book.querySelectorAll('.mem-book-dot').forEach((dot) => {
            dot.addEventListener('click', () => goToMemoryBookPage(parseInt(dot.dataset.memDot, 10)));
        });
        updateMemoryBookNav();

        book.querySelectorAll('.mem-photo-input').forEach(input => {
            input.addEventListener('change', async (e) => {
                const file = e.target.files[0];
                if (!file || !file.type.startsWith('image/')) return;
                const compressed = await compressImage(file);
                if (!compressed) {
                    showToast('Could not read that image — please try another photo.', true);
                    return;
                }
                const target = state.memories.find(m => m.id === e.target.dataset.memPhoto);
                if (target) {
                    target.image = compressed;
                    memoryBookIndex = Math.max(0, state.memories.findIndex(m => m.id === target.id));
                    renderMemoryEditorList();
                    syncAll();
                    showToast('Photo uploaded & auto-enhanced!');
                }
            });
        });

        book.querySelectorAll('.mem-date-input').forEach(inp => {
            inp.addEventListener('input', (e) => {
                const target = state.memories.find(m => m.id === e.target.dataset.memDate);
                if (!target) return;
                const strippedValue = stripMemoryChapterPrefix(e.target.value);
                if (strippedValue !== e.target.value) e.target.value = strippedValue;
                target.dateLabel = e.target.value;
                const cleanTitle = normalizeMemoryImageTitle(e.target.value);

                const canAutoHeadline = !target.headlineEdited || !String(target.title || '').trim();
                if (canAutoHeadline) {
                    const autoHeadline = buildAutoMemoryHeadline(cleanTitle);
                    target.title = autoHeadline;
                    target.autoHeadline = autoHeadline;
                    target.headlineEdited = false;
                    const headlineEl = memorySlidesEditorList.querySelector(`[data-mem-title="${target.id}"]`);
                    if (headlineEl) headlineEl.value = autoHeadline;
                }

                const canAutoFill = !target.captionEdited || !String(target.caption || '').trim();
                if (canAutoFill) {
                    const autoMsg = buildAutoMemoryCaption(cleanTitle);
                    target.caption = autoMsg;
                    target.autoCaption = autoMsg;
                    target.captionEdited = false;
                    const captionEl = memorySlidesEditorList.querySelector(`[data-mem-caption="${target.id}"]`);
                    if (captionEl) captionEl.value = autoMsg;
                }
                syncAll();
            });
        });
        book.querySelectorAll('.mem-title-input').forEach(inp => {
            inp.addEventListener('input', (e) => {
                const target = state.memories.find(m => m.id === e.target.dataset.memTitle);
                if (!target) return;
                target.title = e.target.value;
                const trimmed = e.target.value.trim();
                if (!trimmed) {
                    target.headlineEdited = false;
                } else if (target.autoHeadline && e.target.value === target.autoHeadline) {
                    target.headlineEdited = false;
                } else {
                    target.headlineEdited = true;
                }
                syncAll();
            });
        });
        book.querySelectorAll('.mem-caption-input').forEach(inp => {
            inp.addEventListener('input', (e) => {
                const target = state.memories.find(m => m.id === e.target.dataset.memCaption);
                if (!target) return;
                target.caption = e.target.value;
                const trimmed = e.target.value.trim();
                if (!trimmed) {
                    target.captionEdited = false;
                } else if (target.autoCaption && e.target.value === target.autoCaption) {
                    target.captionEdited = false;
                } else {
                    target.captionEdited = true;
                }
                syncAll();
            });
        });
        book.querySelectorAll('.move-up-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const i = parseInt(btn.dataset.moveUp, 10);
                if (i > 0) {
                    const currentId = state.memories[memoryBookIndex]?.id;
                    [state.memories[i - 1], state.memories[i]] = [state.memories[i], state.memories[i - 1]];
                    const followed = state.memories.findIndex(m => m.id === currentId);
                    if (followed >= 0) memoryBookIndex = followed;
                    renderMemoryEditorList(); syncAll();
                }
            });
        });
        book.querySelectorAll('.move-down-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const i = parseInt(btn.dataset.moveDown, 10);
                if (i < state.memories.length - 1) {
                    const currentId = state.memories[memoryBookIndex]?.id;
                    [state.memories[i], state.memories[i + 1]] = [state.memories[i + 1], state.memories[i]];
                    const followed = state.memories.findIndex(m => m.id === currentId);
                    if (followed >= 0) memoryBookIndex = followed;
                    renderMemoryEditorList(); syncAll();
                }
            });
        });
        book.querySelectorAll('.remove-mem-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const removeId = btn.dataset.remove;
                const removeIdx = state.memories.findIndex(m => m.id === removeId);
                state.memories = state.memories.filter(m => m.id !== removeId);
                if (removeIdx >= 0 && removeIdx < memoryBookIndex) memoryBookIndex -= 1;
                renderMemoryEditorList(); syncAll();
                showToast('Photo chapter removed.');
            });
        });
        book.querySelectorAll('.mem-shuffle-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const target = state.memories.find(m => m.id === btn.dataset.memShuffle);
                if (!target) return;
                const pool = isGroupMode() ? GROUP_MEMORY_IDEAS : (isFriendMode() ? FRIEND_MEMORY_IDEAS : MEMORY_IDEAS);
                const candidates = pool.filter(x => x.title !== target.title);
                const list = candidates.length ? candidates : pool;
                const idea = list[Math.floor(Math.random() * list.length)];
                target.dateLabel = idea.imageTitle;
                target.title = idea.title;
                target.autoHeadline = idea.title;
                target.headlineEdited = false;
                target.caption = idea.caption;
                target.autoCaption = '';
                target.captionEdited = false;
                renderMemoryEditorList(); syncAll();
                showToast('New chapter idea loaded!');
            });
        });
    }

    document.getElementById('addMemorySlideBtn').addEventListener('click', () => {
        if (state.memories.length >= MAX_MEMORIES) {
            showToast(`Maximum of ${MAX_MEMORIES} photos/chapters reached.`, true);
            return;
        }
        const num = state.memories.length + 1;
        const presets = ['c1', 'c2', 'c3', 'c4'];
        const group = isGroupMode();
        const friend = !group && isFriendMode();
        const starterTitle = 'Special Moment';
        const starterHeadline = buildAutoMemoryHeadline(starterTitle);
        state.memories.push({
            id: `mem-${Date.now()}-${num}`,
            dateLabel: starterTitle,
            title: starterHeadline,
            autoHeadline: starterHeadline,
            headlineEdited: false,
            caption: group
                ? 'Another favorite moment added to our squad keepsake.'
                : (friend
                    ? 'Another favorite moment added to our friendship keepsake.'
                    : 'Another favorite moment added to our relationship keepsake.'),
            autoCaption: '',
            captionEdited: false,
            preset: presets[num % presets.length],
            image: ''
        });
        memoryBookIndex = state.memories.length - 1;
        renderMemoryEditorList();
        syncAll();
        showToast(`${formatMemoryChapterNumber(num - 1)} added (${state.memories.length}/${MAX_MEMORIES})!`);
    });

    function updateDetectedZodiacBadge() {
        const hasDate = /^\d{4}-\d{2}-\d{2}$/.test(String(state.startDate || '').trim());
        const manualZodiac = state.zodiacSign && state.zodiacSign !== 'auto' ? ZODIAC_MAP[state.zodiacSign] : null;
        if (!hasDate && !manualZodiac) {
            detectedZodiacEmoji.textContent = '✨';
            detectedZodiacName.textContent = isGroupMode() ? 'Add squad date' : (isFriendMode() ? 'Add friendship date' : 'Add start date');
            return;
        }
        const [y, m, d] = (hasDate ? state.startDate : defaultStartStr).split('-').map(Number);
        const z = getActiveZodiac(new Date(y, (m || 1) - 1, d || 1));
        detectedZodiacEmoji.textContent = z.icon;
        detectedZodiacName.textContent = z.name;
    }

    [partnerOneInput, partnerTwoInput].forEach((inp) => {
        inp?.addEventListener('input', () => {
            state.coupleNames = composeCoupleNames();
            updateCouplePreview();
            syncAll();
        });
    });
    groupNameInput?.addEventListener('input', (e) => {
        state.groupName = e.target.value;
        updateCouplePreview();
        syncAll();
    });
    introQuoteInput.addEventListener('input', (e) => { state.introQuote = e.target.value; syncAll(); });
    zodiacSelect.addEventListener('change', (e) => {
        state.zodiacSign = e.target.value;
        updateDetectedZodiacBadge();
        syncAll();
    });
    showZodiacToggle.addEventListener('change', (e) => { state.showZodiac = e.target.checked; syncAll(); });
    enableKenBurnsToggle.addEventListener('change', (e) => { state.enableKenBurns = e.target.checked; syncAll(); });
    songTitleInput.addEventListener('input', (e) => { state.songTitle = e.target.value; syncAll(); });
    artistNameInput.addEventListener('input', (e) => { state.artistName = e.target.value; syncAll(); });
    loveNoteInput.addEventListener('input', (e) => {
        state.loveNote = e.target.value;
        charCounter.textContent = `${e.target.value.length} / 260`;
        if (String(e.target.value || '').trim()) {
            loveNoteInput.classList.remove('!border-rose-500', 'ring-2', 'ring-rose-500/40');
            loveNoteError?.classList.add('hidden');
        }
        syncAll();
    });

    document.getElementById('shuffleIntroQuoteBtn')?.addEventListener('click', () => {
        const next = pickRandomIdea(isGroupMode() ? GROUP_INTRO_QUOTE_IDEAS : (isFriendMode() ? FRIEND_INTRO_QUOTE_IDEAS : INTRO_QUOTE_IDEAS), state.introQuote);
        if (!next) return;
        state.introQuote = next;
        introQuoteInput.value = next;
        clearInlineFieldError(introQuoteInput);
        syncAll();
        showToast('New intro quote loaded!');
    });

    document.getElementById('shuffleLoveNoteBtn')?.addEventListener('click', () => {
        const group = isGroupMode();
        const friend = !group && isFriendMode();
        const next = pickRandomIdea(group ? GROUP_LOVE_NOTE_IDEAS : (friend ? FRIEND_LOVE_NOTE_IDEAS : LOVE_NOTE_IDEAS), state.loveNote);
        if (!next) return;
        state.loveNote = next;
        loveNoteInput.value = next;
        charCounter.textContent = `${next.length} / 260`;
        syncAll();
        showToast(group ? 'New squad message loaded!' : (friend ? 'New friendship message loaded!' : 'New love letter loaded!'));
    });

    document.getElementById('shuffleWfWordsBtn')?.addEventListener('click', () => {
        const picks = pickDistinctIdeas(isGroupMode() ? GROUP_WF_WORD_IDEAS : (isFriendMode() ? FRIEND_WF_WORD_IDEAS : WF_WORD_IDEAS), 3);
        if (picks.length < 3) return;
        state.wordFinderWords = picks;
        wfWordInputs.forEach((inp, i) => {
            if (inp) inp.value = picks[i];
        });
        wfWordInputs.forEach((inp) => inp?.classList.remove('!border-rose-500', 'ring-2', 'ring-rose-500/40'));
        wfWordsError?.classList.add('hidden');
        syncAll();
        showToast('Fresh word finder words picked!');
    });

    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.classList.contains('hidden')) return;
            state.theme = btn.dataset.theme;
            document.querySelectorAll('.theme-btn').forEach(b => {
                b.classList.toggle('is-active', b === btn);
            });
            syncMemoryBookTheme();
            syncAll();
        });
    });

    function cleanMusicTitle(rawTitle = '') {
        return rawTitle
            .replace(/\((?:official\s*)?(?:music\s*)?video\)/gi, '')
            .replace(/\[(?:official\s*)?(?:music\s*)?video\]/gi, '')
            .replace(/\((?:official\s*)?lyrics?(?:\s*video)?\)/gi, '')
            .replace(/\[(?:official\s*)?lyrics?(?:\s*video)?\]/gi, '')
            .replace(/\((?:official\s*)?(?:audio|visuali[sz]er|hd|4k|mv|m\/v)\)/gi, '')
            .replace(/\s*\|\s*@?[^|]{1,60}$/g, '')
            .replace(/\s{2,}/g, ' ')
            .trim();
    }

    function applyMusicMetadata(rawTitle, rawAuthor) {
        const cleanedTitle = cleanMusicTitle(rawTitle || '');
        const channelName = String(rawAuthor || '').replace(/\s*-\s*Topic$/i, '').trim();

        let detectedSong = cleanedTitle;
        let detectedArtist = channelName;

        if (cleanedTitle.includes(' - ')) {
            const parts = cleanedTitle.split(' - ');
            const left = parts[0].trim();
            const right = parts.slice(1).join(' - ').trim();
            if (left && right) {
                const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
                const nLeft = norm(left);
                const nRight = norm(right);
                const nChan = norm(channelName);
                const hasDeco = (s) => /[([|@]|\b(?:official|lyric|lyrics|live|video|audio|remix|version|cover|acoustic|visuali[sz]er)\b/i.test(s);
                if (nChan && nLeft && (nLeft.includes(nChan) || nChan.includes(nLeft))) {
                    detectedArtist = left;
                    detectedSong = right;
                } else if (nChan && nRight && (nRight.includes(nChan) || nChan.includes(nRight))) {
                    detectedArtist = right;
                    detectedSong = left;
                } else if (hasDeco(left) && !hasDeco(right)) {
                    detectedArtist = right;
                    detectedSong = left;
                } else if (hasDeco(right) && !hasDeco(left)) {
                    detectedArtist = left;
                    detectedSong = right;
                } else {
                    detectedArtist = channelName || right;
                    detectedSong = left;
                }
            }
        }

        if (detectedSong) {
            state.songTitle = detectedSong;
            songTitleInput.value = detectedSong;
            clearInlineFieldError(songTitleInput);
        }
        if (detectedArtist) {
            state.artistName = detectedArtist;
            artistNameInput.value = detectedArtist;
            clearInlineFieldError(artistNameInput);
        }
        return { song: state.songTitle, artist: state.artistName };
    }

    async function detectSongAndArtistFromLink(url) {
        const ytId = extractYouTubeId(url);
        if (!ytId) {
            lastFetchedYtId = '';
            updateYouTubeStatus();
            return;
        }
        if (ytId === lastFetchedYtId) return;
        lastFetchedYtId = ytId;

        const cleanWatchUrl = `https://www.youtube.com/watch?v=${ytId}`;
        youtubeStatusText.innerHTML = `<span class="text-sky-300">Detecting song &amp; artist...</span>`;

        try {
            const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(cleanWatchUrl)}&format=json`;
            const res = await fetch(oembedUrl);
            if (!res.ok) throw new Error('Could not read video details');

            const data = await res.json();
            const meta = applyMusicMetadata(data.title || '', data.author_name || '');
            syncAll();
            youtubeStatusText.innerHTML = `<span class="text-emerald-400 font-semibold">Detected: "${escapeHTML(meta.song)}" — ${escapeHTML(meta.artist)}</span>`;
            showToast('Song & artist detected!');
        } catch {
            lastFetchedYtId = '';
            updateYouTubeStatus();
        }
    }

    const ytBrowserPanel = document.getElementById('ytBrowserPanel');
    const ytBrowserResults = document.getElementById('ytBrowserResults');
    const ytBrowserSearchForm = document.getElementById('ytBrowserSearchForm');
    const ytBrowserSearchInput = document.getElementById('ytBrowserSearchInput');
    const ytBrowserCloseBtn = document.getElementById('ytBrowserCloseBtn');
    const ytBrowserStatus = document.getElementById('ytBrowserStatus');

    let ytBrowserOpening = false;
    let ytBrowserSearchSeq = 0;
    let ytBrowserResultsCache = [];
    let ytBrowserResultsQuery = '';
    let ytBrowserSelectedId = '';

    const YT_SEARCH_PROVIDERS = [
        { kind: 'piped', base: 'https://api.piped.private.coffee' },
        { kind: 'piped', base: 'https://pipedapi.ducks.party' },
        { kind: 'invidious', base: 'https://invidious.f5.si' }
    ];

    function setYtBrowserStatus(html, isError = false) {
        if (!ytBrowserStatus) return;
        ytBrowserStatus.innerHTML = isError ? `<span class="text-rose-400 font-semibold">${html}</span>` : html;
    }

    async function copyTextToClipboard(text) {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
                return true;
            }
        } catch {}
        try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.top = '-1000px';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            const ok = document.execCommand('copy');
            ta.remove();
            return ok;
        } catch {
            return false;
        }
    }

    async function fetchJsonWithTimeout(url, timeoutMs = 8000) {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), timeoutMs);
        try {
            const res = await fetch(url, { signal: ctrl.signal });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return await res.json();
        } finally {
            clearTimeout(timer);
        }
    }

    function formatYtDuration(totalSeconds) {
        const s = Math.max(0, Math.round(Number(totalSeconds) || 0));
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        const sec = s % 60;
        if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
        return `${m}:${String(sec).padStart(2, '0')}`;
    }

    function parseYtSearchResults(provider, data) {
        const out = [];
        if (provider.kind === 'piped') {
            const items = Array.isArray(data?.items) ? data.items : [];
            items.forEach((it) => {
                if (!it || it.type !== 'stream') return;
                const m = String(it.url || '').match(/[?&]v=([a-zA-Z0-9_-]{11})/);
                if (!m) return;
                out.push({ id: m[1], title: it.title || '', author: it.uploaderName || '', duration: it.duration || 0 });
            });
        } else {
            const items = Array.isArray(data) ? data : [];
            items.forEach((it) => {
                if (!it || it.type !== 'video' || !/^[a-zA-Z0-9_-]{11}$/.test(it.videoId || '')) return;
                out.push({ id: it.videoId, title: it.title || '', author: it.author || '', duration: it.lengthSeconds || 0 });
            });
        }
        return out;
    }

    async function searchYouTubeVideos(query) {
        for (const provider of YT_SEARCH_PROVIDERS) {
            try {
                const url = provider.kind === 'piped'
                    ? `${provider.base}/search?q=${encodeURIComponent(query)}&filter=videos`
                    : `${provider.base}/api/v1/search?q=${encodeURIComponent(query)}&type=video`;
                const data = await fetchJsonWithTimeout(url);
                const results = parseYtSearchResults(provider, data).slice(0, 12);
                if (results.length) return results;
            } catch {}
        }
        return null;
    }

    function renderYtBrowserResults(results) {
        if (!ytBrowserResults) return;
        ytBrowserResults.innerHTML = results.map((r, idx) => {
            const selected = r.id === ytBrowserSelectedId;
            return `
            <button type="button" data-yt-result="${idx}" class="group flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all cursor-pointer ${selected ? 'border-emerald-400/70 bg-emerald-500/10' : 'border-slate-800 bg-slate-900/70 hover:border-rose-400/60 hover:bg-slate-800/80'}">
                <span class="relative flex-shrink-0 w-24 aspect-video rounded-lg overflow-hidden bg-black">
                    <img src="https://i.ytimg.com/vi/${encodeURIComponent(r.id)}/mqdefault.jpg" alt="" class="w-full h-full object-cover" loading="lazy" onerror="this.style.display='none'">
                    ${r.duration ? `<span class="absolute bottom-1 right-1 px-1 rounded bg-black/80 text-[10px] font-bold text-white">${formatYtDuration(r.duration)}</span>` : ''}
                </span>
                <span class="min-w-0 flex-1">
                    <span class="block text-xs font-semibold text-slate-100 leading-snug line-clamp-2">${escapeHTML(r.title || 'Untitled video')}</span>
                    <span class="block text-[11px] text-slate-400 truncate mt-0.5">${escapeHTML(r.author || 'YouTube')}</span>
                </span>
            </button>`;
        }).join('');
        ytBrowserResults.querySelectorAll('[data-yt-result]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const item = results[Number(btn.dataset.ytResult)];
                if (item) selectYtBrowserVideo(item);
            });
        });
    }

    async function selectYtBrowserVideo(item) {
        if (!item || !item.id) return;
        ytBrowserSelectedId = item.id;
        const watchUrl = `https://www.youtube.com/watch?v=${item.id}`;
        youtubeMusicInput.value = watchUrl;
        state.youtubeUrl = watchUrl;
        if (item.title || item.author) {
            applyMusicMetadata(item.title, item.author);
            lastFetchedYtId = item.id;
        }
        syncAll();
        renderYtBrowserResults(ytBrowserResultsCache);

        const copied = await copyTextToClipboard(watchUrl);
        const label = `"${escapeHTML(state.songTitle)}" — ${escapeHTML(state.artistName)}`;
        youtubeStatusText.innerHTML = `<span class="text-emerald-400 font-semibold">Picked from YouTube: ${label}${copied ? ' • link copied' : ''}</span>`;
        setYtBrowserStatus(`<span class="text-emerald-400 font-semibold">Selected ${label}.</span> Link, song name &amp; artist filled in above${copied ? ', and the link was copied to your clipboard' : ''}.`);
        showToast(copied ? 'Link copied — song & artist filled in!' : 'Song & artist filled in from YouTube!');

        if (!item.title && !item.author) {
            detectSongAndArtistFromLink(watchUrl);
        }
    }

    async function runYtBrowserSearch(query) {
        const seq = ++ytBrowserSearchSeq;
        ytBrowserOpening = true;
        ytBrowserResultsCache = [];
        ytBrowserResultsQuery = query;
        ytBrowserSelectedId = '';
        if (ytBrowserResults) ytBrowserResults.innerHTML = '';
        setYtBrowserStatus(`Searching YouTube for "${escapeHTML(query)}"…`);
        const results = await searchYouTubeVideos(query);
        if (seq !== ytBrowserSearchSeq) return;
        ytBrowserOpening = false;
        if (!results || !results.length) {
            ytBrowserResultsQuery = '';
            setYtBrowserStatus('YouTube search is not responding right now. Please tap Search again, or paste the video link in the field above.', true);
            return;
        }
        ytBrowserResultsCache = results;
        renderYtBrowserResults(results);
        setYtBrowserStatus(`Found ${results.length} videos. Click any video to use it — its link, song name &amp; artist fill in automatically and the link is copied.`);
    }

    function openYouTubeBrowser() {
        if (!ytBrowserPanel) return;
        ytBrowserPanel.classList.remove('hidden');
        const query = (ytBrowserSearchInput?.value || '').trim() || `${songTitleInput.value} ${artistNameInput.value}`.trim();
        if (ytBrowserSearchInput && !ytBrowserSearchInput.value.trim() && query) {
            ytBrowserSearchInput.value = query;
        }
        requestAnimationFrame(() => {
            ytBrowserPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
        if (ytBrowserOpening) return;
        if (!query) {
            setYtBrowserStatus('Type any song or artist in the search box above and tap Search — results appear below, and nothing is picked until you click a video.');
            ytBrowserSearchInput?.focus();
            return;
        }
        if (ytBrowserResultsQuery === query && ytBrowserResultsCache.length) return;
        runYtBrowserSearch(query);
    }

    openYouTubeTabBtn.addEventListener('click', openYouTubeBrowser);

    ytBrowserSearchForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = (ytBrowserSearchInput?.value || '').trim();
        if (!query) return;
        runYtBrowserSearch(query);
    });

    ytBrowserCloseBtn?.addEventListener('click', () => {
        ytBrowserPanel?.classList.add('hidden');
    });

    youtubeMusicInput.addEventListener('input', (e) => {
        state.youtubeUrl = e.target.value;
        syncAll();
        detectSongAndArtistFromLink(e.target.value);
    });

    youtubeMusicInput.addEventListener('paste', () => {
        setTimeout(() => {
            state.youtubeUrl = youtubeMusicInput.value;
            syncAll();
            detectSongAndArtistFromLink(youtubeMusicInput.value);
        }, 30);
    });

    let toastTimeout;
    function showToast(msg, isError = false) {
        const toastBox = document.getElementById('toastBox');
        document.getElementById('toastMessage').textContent = msg;
        document.getElementById('toastIcon').className = isError
            ? 'w-6 h-6 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0'
            : 'w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0';
        toastBox.classList.remove('translate-y-24', 'opacity-0');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => toastBox.classList.add('translate-y-24', 'opacity-0'), 2800);
    }

    (async function initApp() {
        const shared = await decodeSharedHashParams();
        if (shared && shared.isQr) {
            stopIdleLogoutWatch();
            isGuestQrView = true;
            currentUser = '';
            activeShareId = shared.shareId || '';
            applySharedPayloadToState(shared.payload);
            authGateScreen.classList.add('hidden');
            mainAppWorkspace.classList.remove('hidden');
            if (shared.ok === false) {
                showGuestLoadErrorBanner(activeShareId, shared.reason || 'unavailable');
            }
            currentStep = TOTAL_STEPS - 1;
            refreshInputsFromState();
            renderStepView();
            return;
        }

        const savedSession = localStorage.getItem(SESSION_KEY);
        const registry = getAccountsRegistry();
        const savedEntry = savedSession ? registry[savedSession.toLowerCase()] : null;
        const remoteExpired = Boolean(savedEntry?.remoteToken && getApiBase() && !getRemoteSession(savedSession));
        if (savedEntry && !remoteExpired) {
            enterWorkspaceForUser(savedEntry.username || savedSession, false, false);
        } else {
            if (remoteExpired) localStorage.removeItem(SESSION_KEY);
            stopIdleLogoutWatch();
            authGateScreen.classList.remove('hidden');
            mainAppWorkspace.classList.add('hidden');
        }
    })();
});
