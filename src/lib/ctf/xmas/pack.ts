import "server-only";
import type { ChallengeInput } from "../challenge-input";
import { flagFor } from "./flags";
import {
  adventNumbers,
  cookieLedger,
  letterInCode,
  oddElf,
  presentCount,
  jingleMorse,
  reindeerCipher,
  reindeerMaze,
  secretSanta,
  SPEED_COUNT,
  SPEED_LIMIT_MS,
  tinyRsa,
  twelveDays,
} from "./puzzles";

/**
 * The Christmas CTF: 35 challenges, 7 in each of Web, Crypto, Reverse, Coding and Forensics.
 * Everything runs in a browser (DevTools, the Console, CyberChef). No Linux or installs needed.
 * Each category starts with two 50-point warm-ups, then goes 100 → 300. The list is ordered easiest first.
 * Flags and puzzle data come from the server secret, so this is built at import time, never stored in git.
 */
const LAB = "/ctf-lab/xmas";

type Entry = Omit<ChallengeInput, "published" | "url" | "event"> & { url?: string };

function entries(): Entry[] {
  const morse = jingleMorse();
  const days = twelveDays();
  const santa = secretSanta();
  const vig = reindeerCipher();
  const rsa = tinyRsa();
  const cookies = cookieLedger();
  const maze = reindeerMaze();
  const letter = letterInCode();
  const advent = adventNumbers();
  const presents = presentCount();
  const odd = oddElf();

  return [
    // ---------- 50 (warm-ups) ----------
    {
      title: "Behind the Tinsel",
      category: "Web",
      points: 50,
      url: `${LAB}/tinsel-source`,
      description:
        "Tinsel & Co. just launched their new toy shop website. The web-developer elf says it's finished and perfectly safe.\n\nWeb developers often leave notes for each other while they work. Did this one forget to clean up?",
      hint: "What you see on screen isn't everything the server sent you.",
      location: "HTML comment near the top of the page. Right-click > View Page Source.",
      flag: flagFor("tinsel-source"),
    },
    {
      title: "Sold Out!",
      category: "Web",
      points: 50,
      url: `${LAB}/sold-out`,
      description:
        "The Golden Sleigh Bell is the hottest gift of the year, and of course it's sold out. The Buy button is greyed out.\n\nBut who decided it's sold out: the shop's server, or just the button?",
      hint: "Right-click the grey button > Inspect. Buttons can be switched off with one word.",
      location: "Button has the disabled attribute. Delete it in the Elements panel and click. The POST handler never checks stock.",
      flag: flagFor("sold-out"),
    },
    {
      title: "A Letter in Code",
      category: "Crypto",
      points: 50,
      description: `An elf found this letter in Santa's mailbag. It's written in a strange alphabet of letters, numbers, + and /.\n\n${letter.cipher}`,
      hint: "64 different symbols, and sometimes an = at the end. CyberChef knows it well.",
      location: "Base64. Decodes to a letter to Santa with the flag in the PS.",
      flag: letter.flag,
    },
    {
      title: "Advent Numbers",
      category: "Crypto",
      points: 50,
      description: `Behind each door of the club's advent calendar there's a number instead of a chocolate. Disappointing. Open them all in order:\n\n${advent.cipher}`,
      hint: "Computers store every letter as a number. Try 75 and 72 first.",
      location: "Decimal ASCII codes. CyberChef: From Decimal, or String.fromCharCode(...) in the Console.",
      flag: advent.flag,
    },
    {
      title: "Elf Login",
      category: "Reverse",
      points: 50,
      url: `${LAB}/elf-login`,
      description:
        "The workshop's staff page wants a password. The elves split it into pieces so \"nobody could ever read it\".\n\nThe password is the flag.",
      hint: "The password is checked in your browser. Where does your browser keep the code it runs?",
      location: "Script builds PASSWORD from pieces a+b+c+d. View source, or type PASSWORD in the Console.",
      flag: flagFor("elf-login"),
    },
    {
      title: "Candy Cane Clicker",
      category: "Reverse",
      points: 50,
      url: `${LAB}/candy-canes`,
      description:
        "The sweet shop gives a golden prize to anyone who collects 10,000 candy canes. Each click picks one.\n\nYou could click 10,000 times. Or you could be a little bit clever.",
      hint: "The counter is just a variable in the page's code, and the Console can change variables.",
      location: "In the Console: canes = 9999, then click once. Or call givePrize().",
      flag: flagFor("candy-canes"),
    },
    {
      title: "Count the Presents",
      category: "Coding",
      points: 50,
      url: `${LAB}/present-count`,
      description:
        "Santa's sack is packed with stockings, cookies, trees, bells and presents. Santa needs to know exactly how many 🎁 presents are in there.\n\nThe flag is KH{present_count_NUMBER}, for example KH{present_count_42}.",
      hint: "Counting 1,200 emoji by eye will take a while. Ctrl+F shows a count, and so can one line of code.",
      location: `Count 🎁 in the text: text.split("🎁").length - 1. Answer: ${presents.flag}`,
      flag: presents.flag,
    },
    {
      title: "Odd Elf Out",
      category: "Coding",
      points: 50,
      url: `${LAB}/odd-elf`,
      description:
        "Every elf scans their badge twice a day: once in, once out. Last night one elf scanned in and never scanned out. They're still in the workshop!\n\nFind the badge number that appears only once. The flag is KH{odd_elf_NUMBER}, for example KH{odd_elf_1234}.",
      hint: "Count how many times each badge appears.",
      location: `Badge that appears once. Answer: ${odd.flag}`,
      flag: odd.flag,
    },
    {
      title: "Elf Selfie",
      category: "Forensics",
      points: 50,
      url: `${LAB}/elf-selfie`,
      description:
        "Pip the Elf posted a selfie with their new snowman and said the secret code is \"in the photo\". You've zoomed in on every pixel and can't find it.\n\nPhoto files hold more than just the picture.",
      hint: "Look for the photo's details, not its pixels. A metadata (EXIF) viewer, or even a text editor, can help.",
      location: 'PNG tEXt chunk "Comment". Any metadata viewer, or open the file in a text editor and search for KH.',
      flag: flagFor("elf-selfie"),
    },
    {
      title: "Who Opened the Vault?",
      category: "Forensics",
      points: 50,
      url: `${LAB}/workshop-logs`,
      description:
        "Last night someone got into the toy vault. The workshop door keeps a log of every visit.\n\nWe have a suspect in mind. Find their visits, work out which one got in, and read what they left behind.",
      hint: "Search the log for the usual green suspect. Some characters in web addresses get written as %XX.",
      location: "Search grinch; the 200 response has note=KH%7B...%7D. URL-decode it (decodeURIComponent or CyberChef URL Decode).",
      flag: flagFor("workshop-logs"),
    },

    // ---------- 100 ----------
    {
      title: "Naughty or Nice?",
      category: "Web",
      points: 100,
      url: `${LAB}/naughty-or-nice`,
      description:
        "Santa's elves built a website to tell you which list you're on. Type your name and... coal. Again.\n\nThe elves say they \"checked it twice\", but did they actually check anything? Get yourself onto the nice list.",
      hint: "Not everything in a form shows up on screen. And gibberish ending in = has a name.",
      location: 'Hidden <input name="list"> holds base64("naughty"). Send list=bmljZQ== (base64 "nice") with any name.',
      flag: flagFor("naughty-or-nice"),
    },
    {
      title: "Jingle Bells, Morse Smells",
      category: "Crypto",
      points: 100,
      description: `Rudolph intercepted this message from the North Pole radio tower. The elves didn't have a telegraph, so they used what they had lying around: bells and trees.\n\n${morse.cipher}\n\nThe last four words are your flag, in lowercase with underscores between them, wrapped in KH{...}. Example: KH{word_word_word_1234}`,
      hint: "Two symbols, one short and one long. Think old-school radio.",
      location: "Morse: bell = dot, tree = dash. Decodes to MERRY CHRISTMAS THE FLAG IS <flag words>.",
      flag: morse.flag,
    },
    {
      title: "No Peeking!",
      category: "Reverse",
      points: 100,
      url: `${LAB}/wrapped-present`,
      description:
        "There's a present under the tree with your name on it, but the tag says not to open it until Christmas 2027. That's a long wait.\n\nThe present is checked by your browser, not by Santa. Find a way to open it early.",
      hint: "The present is already in your browser. Read the page's source.",
      location: "Script has ribbon = base64(reversed flag). atob(ribbon).split('').reverse().join('') in the Console, or override the date check.",
      flag: flagFor("wrapped-present"),
    },
    {
      title: "Cookie Count",
      category: "Coding",
      points: 100,
      url: `${LAB}/cookie-ledger`,
      description:
        "The North Pole bakery logs every batch of cookies. The Grinch has also been sneaking in and stealing some, and the log records that too.\n\nHow many cookies does the bakery have now? Add up everything the elves baked, then subtract everything the Grinch stole.\n\nThe flag is KH{cookie_total_NUMBER}, for example KH{cookie_total_12345}.",
      hint: "600 lines is a lot to add by hand. The Console can do the maths, but not every number is a cookie.",
      location: `Sum of "baked" minus sum of "stole". Answer: ${cookies.flag}`,
      flag: cookies.flag,
    },
    {
      title: "Season's Greetings",
      category: "Forensics",
      points: 100,
      url: `${LAB}/holiday-card`,
      description:
        "The club sent everyone a digital Christmas card. Rumour says the designer hid a secret message in it, but nobody can see anything except a tree.\n\nThe card is an SVG image. Find what's hiding behind the tree.",
      hint: "SVG images aren't pixels. They're text.",
      location: "<text> element in the background colour, drawn before (under) the tree polygon. Visible in source.",
      flag: flagFor("holiday-card"),
    },

    // ---------- 150 ----------
    {
      title: "The Elf Door",
      category: "Web",
      points: 150,
      url: `${LAB}/elf-door`,
      description:
        "There's a little green door into Santa's workshop. A scanner on it only opens for elves, who send their badge automatically. You're not an elf.\n\nSomeone from elf IT may have left a note behind. Find it, and then make your browser talk like an elf.",
      hint: "Elf IT left a note in the page. Your browser can send more than just the URL.",
      location: 'HTML comment: header X-Elf-Badge: rudolph. fetch with that header returns the flag page.',
      flag: flagFor("elf-door"),
    },
    {
      title: "Twelve Days of Caesar",
      category: "Crypto",
      points: 150,
      description: `On the first day of Christmas, my true love sent to me... a scrambled message.\n\n${days.cipher}\n\nEach word was scrambled a little more than the word before it. The first word got the gentlest push.`,
      hint: "Julius would recognise this one. The push just grows a little each word.",
      location: "Word n is Caesar-shifted by n. The 11th word is the flag (shift 11, i.e. ROT 15 to undo).",
      flag: days.flag,
    },
    {
      title: "Elf Password Checker",
      category: "Reverse",
      points: 150,
      url: `${LAB}/elf-password`,
      description:
        "The toy vault is protected by a password. The elves are very proud that they \"never store the password, only a scrambled version\".\n\nThe password is the flag. Unscramble it.",
      hint: "Read what scramble() does, then undo it.",
      location: "LOCK = reverse(flag) with every char code +1. Undo: char code -1, then reverse.",
      flag: flagFor("elf-password"),
    },
    {
      title: "Checking It Twice",
      category: "Coding",
      points: 150,
      url: `${LAB}/nice-list`,
      description:
        "Santa's nice list is a big JSON file. Each kid has some good deeds, some bad deeds and a mysterious letter.\n\nA kid's niceness is good_deeds minus bad_deeds. Sort the kids from nicest to naughtiest. Read the letters of the nicest kids, in order, and they spell out the whole flag, from KH{ to }.",
      hint: "Let code do the sorting. Read the niceness rule carefully.",
      location: "Sort by good_deeds - bad_deeds descending; join letters of the top kids. Sorting by good_deeds alone gives junk.",
      flag: flagFor("nice-list"),
    },
    {
      title: "Redacted",
      category: "Forensics",
      points: 150,
      url: `${LAB}/redacted-letter`,
      description:
        "A confidential letter from Santa leaked online. The important line, the sleigh's launch code, was blacked out before it was shared.\n\nBlack boxes are great at hiding things on screen. Are they great at hiding things in a file?",
      hint: "Is the black box hiding the text, or just sitting on top of it?",
      location: "Real text under a filled rectangle. Select all + copy, or Ctrl+F KH{.",
      flag: flagFor("redacted-letter"),
    },

    // ---------- 200 ----------
    {
      title: "Sleigh Token",
      category: "Web",
      points: 200,
      url: `${LAB}/sleigh-token`,
      description:
        "The sleigh hangar gave you a token so you can look around. Only Santa can press the launch button.\n\nThis time the token is a JWT, and it's signed, so you can't just edit it... can you?",
      hint: "Decode the token and read its header. How picky is the server about signatures?",
      location: 'Server accepts alg "none". Token: b64url({"alg":"none"}).b64url({"role":"santa"}). with empty signature.',
      flag: flagFor("sleigh-token"),
    },
    {
      title: "Secret Santa",
      category: "Crypto",
      points: 200,
      description: `This year's Secret Santa had one rule: every gift had to cost exactly 25. The organizer, an elf who loves computers, wrote it as 0x25.\n\nThe gift list was encrypted with that same number:\n\n${santa.cipher}`,
      hint: "The key is in the story. Mind the 0x.",
      location: "Hex bytes XOR 0x25.",
      flag: santa.flag,
    },
    {
      title: "Snow Globe",
      category: "Reverse",
      points: 200,
      url: `${LAB}/snow-globe`,
      description:
        "Legend says if you shake this snow globe one million times, a secret message appears in the snow. It only lets you shake once per second. That's about 11 days of clicking.\n\nThere must be a faster way.",
      hint: "You can't reach the counter from the Console, but DevTools can pause the code while it runs.",
      location: "Flag bytes XOR ((1000000 % 256 + i*13) & 255). Breakpoint and set shakes, or run reveal's decode manually.",
      flag: flagFor("snow-globe"),
    },
    {
      title: "Tangled Lights",
      category: "Coding",
      points: 200,
      url: `${LAB}/broken-lights`,
      description:
        "The elves wrote a message using a string of Christmas lights. * is a lit bulb and - is a dark one.\n\nThe lights team says: \"Every 9 bulbs make one letter. The first 8 are the letter in binary. The 9th is just a check bulb, so ignore it.\" The line breaks are only there so it fits on screen.",
      hint: "A bulb is either on or off. Sound familiar?",
      location: "Remove newlines; * = 1, - = 0; chunks of 9, drop the 9th (parity) bit; 8 bits → ASCII.",
      flag: flagFor("broken-lights"),
    },
    {
      title: "Not a Picture",
      category: "Forensics",
      points: 200,
      url: `${LAB}/not-a-present`,
      description:
        "An elf emailed you a picture of the present they made you: present.png. It won't open in any image viewer. \"The file must be broken,\" they say.\n\nIs it really broken, or is it just pretending to be something it's not?",
      hint: "File names can lie. A file's first few bytes usually don't.",
      location: "File is a ZIP (starts with PK). Rename to .zip, open workshop/secret-plans.txt.",
      flag: flagFor("not-a-present"),
    },

    // ---------- 250 ----------
    {
      title: "Gift Registry API",
      category: "Web",
      points: 250,
      url: `${LAB}/gift-api`,
      description:
        "The North Pole keeps every gift in a registry API. You're logged in as elf_buddy, and your own gift is boring socks.\n\nSanta's gift is in there too. Legend says it was the very first gift ever registered. Find it, and unwrap it.",
      hint: "Gift IDs are just numbers. Read the error messages: how does the server know who you are?",
      location: 'Gift #1 is addressed to santa (IDOR). POST /gifts/1/unwrap with body {"user":"santa"}; the server trusts the body.',
      flag: flagFor("gift-api"),
    },
    {
      title: "Reindeer Cipher",
      category: "Crypto",
      points: 250,
      description: `Santa's reindeer pass notes using a Vigenère cipher. The key is always the name of one of Santa's reindeer (the classic eight, plus Rudolph).\n\n${vig.cipher}\n\nWhich reindeer wrote this?`,
      hint: "You already know how every flag starts.",
      location: `Vigenère key ${vig.key}. Known plaintext KH gives the first key letters.`,
      flag: vig.flag,
    },
    {
      title: "The Toy Machine",
      category: "Reverse",
      points: 250,
      url: `${LAB}/toy-machine`,
      description:
        "An old toy machine on the factory floor prints a secret message, but it keeps stopping after just a few letters. The elves blame the machine.\n\nRead how the machine works, figure out why it stops, and get it to print the whole message.",
      hint: "What does PRINT need before it prints? Page variables can be changed from the Console.",
      location: 'Program starts with ["COAL", 3]. Set TOY_PROGRAM[0][1] = 999 and run runToyMachine(TOY_PROGRAM) in the Console.',
      flag: flagFor("toy-machine"),
    },
    {
      title: "Rudolph's Shortcut",
      category: "Coding",
      points: 250,
      url: `${LAB}/reindeer-maze`,
      description:
        "Fog has rolled in, and Rudolph needs the quickest way through the snowy maze behind the stables. The maze has a few loops, so not every path is the shortest.\n\nWork out the length of the shortest path from S to E, and Rudolph will give you the flag.",
      hint: "This is a classic search problem. Explore the maze one step at a time, in every direction at once.",
      location: `BFS shortest path from S to E. Answer: ${maze.steps} steps.`,
      flag: maze.flag,
    },
    {
      title: "Elf Traffic",
      category: "Forensics",
      points: 250,
      url: `${LAB}/elf-traffic`,
      description:
        "An elf recorded everything their browser did while using the ElfNet staff portal and saved it as a .har file. During that session, someone downloaded a backup of the naughty list.\n\nWhat's inside the backup?",
      hint: "A HAR file is just JSON. Find the backup, then work out how its content was packed.",
      location: "Entry GET /api/backups/naughty-list-2026.json.gz: response.content.text is base64(gzip(JSON)). Flag in the note field.",
      flag: flagFor("elf-traffic"),
    },

    // ---------- 300 ----------
    {
      title: "Santa's Mailbox",
      category: "Web",
      points: 300,
      url: `${LAB}/santas-mailbox`,
      description:
        "Santa's mailbox lets anyone read the letters kids sent this year. The developer even shipped a security fix so nobody can wander outside the mailbox folder.\n\nSanta keeps his sleigh launch code somewhere else on the same server. Go find it.",
      hint: "The security fix cleans your input once. Only once.",
      location: "Filter strips ../ once. ?file=....//santa/private/launch-code.txt (....// becomes ../ after the strip).",
      flag: flagFor("santas-mailbox"),
    },
    {
      title: "Tiny RSA",
      category: "Crypto",
      points: 300,
      description: `An elf learned about RSA encryption and used it to encrypt the flag, one character at a time. Real RSA uses primes hundreds of digits long. This elf used rather small ones.\n\nPublic key: n = ${rsa.n}, e = ${rsa.e}\n\nCiphertext (one number per character):\n${rsa.cipher.join(", ")}`,
      hint: "Small n means it can be factored. After that, it's textbook RSA.",
      location: `n = 101 × 113, phi = 11200, d = 3953 (17 × 3953 ≡ 1 mod 11200). m = c^d mod n per char.`,
      flag: rsa.flag,
    },
    {
      title: "SleighNav License",
      category: "Reverse",
      points: 300,
      url: `${LAB}/license-key`,
      description:
        "The sleigh's GPS won't work without a license key, and Santa lost the sticker it was printed on. The key checker runs in your browser.\n\nWarning: the navigation code is encrypted with the key itself. Skipping the checks won't help; you need the real key.",
      hint: "Read checkKey() one part at a time, and undo each part.",
      location: "Key NOEL-1225-SNOW. Flag is XOR-sealed with the key.",
      flag: flagFor("license-key"),
    },
    {
      title: "Elf Speed Test",
      category: "Coding",
      points: 300,
      url: `${LAB}/elf-speed-test`,
      description: `To get a job in Santa's workshop, you have to pass the Elf Speed Test: ${SPEED_COUNT} quick maths questions in ${SPEED_LIMIT_MS / 1000} seconds. Real elves do it without blinking.\n\nYou are not an elf. But you can write code.`,
      hint: "No human can do this in time. A script can.",
      location: "Script: GET ?start, compute ceil(gifts/per_sack) | elves*each | candy%kids, POST {token, answers} within the limit.",
      flag: flagFor("elf-speed-test"),
    },
    {
      title: "Hidden in the Snow",
      category: "Forensics",
      points: 300,
      url: `${LAB}/snowflake-pixels`,
      description:
        "This peaceful winter picture is hiding a message. Each pixel has a red, green and blue value from 0 to 255. Change a red value by 1 and nobody could ever see the difference.\n\nThe elves hid the flag in the smallest bit of every pixel's red value, starting at the top-left pixel and reading left to right, row by row. Every 8 bits make one character, biggest bit first. A zero byte marks the end.",
      hint: "A canvas can read pixel values for you.",
      location: "LSB of the red channel, row-major, MSB first, null-terminated.",
      flag: flagFor("snowflake-pixels"),
    },
  ];
}

/** The 35 challenges ready to insert, in board order. */
export function christmasPack(published: boolean): ChallengeInput[] {
  return entries().map((e) => ({ ...e, url: e.url ?? "", published, event: true }));
}
