import "server-only";
import type { ChallengeInput } from "../challenge-input";
import { flagFor } from "./flags";
import {
  cookieLedger,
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
 * The Christmas CTF: 25 challenges, 5 in each of Web, Crypto, Reverse, Coding and Forensics.
 * Everything runs in a browser (DevTools, the Console, CyberChef). No Linux or installs needed.
 * Each category goes 100 → 300, and the list is ordered easiest first across categories.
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

  return [
    // ---------- 100 ----------
    {
      title: "Naughty or Nice?",
      category: "Web",
      points: 100,
      url: `${LAB}/naughty-or-nice`,
      description:
        "Santa's elves built a website to tell you which list you're on. Type your name and... coal. Again.\n\nThe elves say they \"checked it twice\", but did they actually check anything? Get yourself onto the nice list.",
      hint: "Right-click the page > Inspect, and look closely at the form. There's a field you can't see on the page. Its value looks like gibberish ending in = (that's Base64). Decode it, then encode the word you want (CyberChef: To Base64) and put that in instead. You can edit it right in the Elements panel, or put it in the URL.",
      location: 'Hidden <input name="list"> holds base64("naughty"). Send list=bmljZQ== (base64 "nice") with any name.',
      flag: flagFor("naughty-or-nice"),
    },
    {
      title: "Jingle Bells, Morse Smells",
      category: "Crypto",
      points: 100,
      description: `Rudolph intercepted this message from the North Pole radio tower. The elves didn't have a telegraph, so they used what they had lying around: bells and trees.\n\n${morse.cipher}\n\nThe last four words are your flag, in lowercase with underscores between them, wrapped in KH{...}. Example: KH{word_word_word_1234}`,
      hint: "This is Morse code. 🔔 is a short beep (dot) and 🎄 is a long beep (dash). Spaces split letters and / splits words. In CyberChef, use Find / Replace twice (🔔 → . and 🎄 → -), then From Morse Code.",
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
      hint: "Right-click > View Page Source and read the <script>. The gift is stored in a variable. atob() decodes Base64, and .split('').reverse().join('') flips text. You can run all of it in the Console (F12 > Console).",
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
      hint: "There are 600 lines, so let code do it. Open the log, press F12 > Console and try:\n\nconst lines = document.body.innerText.split('\\n');\n\nThen loop over the lines. For each one, find the number (line.match(/\\d+ cookies/)), and add it or subtract it depending on whether the line says \"baked\" or \"stole\". Watch out: the times also contain numbers.",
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
      hint: "SVG images aren't made of pixels. They're text that describes shapes and words. Right-click > View Page Source (or Inspect) and read through it. Anything that looks like a flag?",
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
      hint: "View the page source and read the HTML comment. It tells you a request header name and its value. You can't type headers in the address bar, but you can in the Console:\n\nfetch(location.href, { headers: { 'Header-Name': 'value' } }).then(r => r.text()).then(console.log)",
      location: 'HTML comment: header X-Elf-Badge: rudolph. fetch with that header returns the flag page.',
      flag: flagFor("elf-door"),
    },
    {
      title: "Twelve Days of Caesar",
      category: "Crypto",
      points: 150,
      description: `On the first day of Christmas, my true love sent to me... a scrambled message.\n\n${days.cipher}\n\nEach word was scrambled a little more than the word before it. The first word got the gentlest push.`,
      hint: "This is a Caesar cipher (each letter moved forward in the alphabet), but every word uses a different shift. Word 1 is shifted by 1, word 2 by 2, and so on. CyberChef's ROT13 operation lets you set any amount, so decode one word at a time. The last word is the flag; numbers aren't shifted.",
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
      hint: "View the page source. The scramble() function does two things to your guess: reverses it, then moves every character up by one (charCodeAt + 1). To undo it, do the opposite steps to LOCK in the opposite order: move every character down by one, then reverse. Try it in the Console.",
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
      hint: "Open the JSON, then in the Console:\n\nconst data = JSON.parse(document.body.innerText);\n\ndata.kids is an array. Use .sort((a, b) => ...) with niceness = good_deeds - bad_deeds, highest first, then .map(k => k.letter).join(''). The flag is right at the start and ends at the first }.",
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
      hint: "The black box is just a rectangle drawn on top of the text. The text is still in the PDF underneath. Try selecting all the text (Ctrl/Cmd + A), copying it and pasting it somewhere. Or search the PDF (Ctrl/Cmd + F) for KH{.",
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
      hint: "Find the sleigh_token cookie in DevTools > Application > Cookies. Paste it into jwt.io (or CyberChef: JWT Decode) to read it. The header says which algorithm is used to check the signature. One allowed algorithm is \"none\". Build a token with header {\"alg\":\"none\",\"typ\":\"JWT\"} and your edited payload, each Base64URL-encoded, joined with dots, and leave the signature empty (keep the last dot).",
      location: 'Server accepts alg "none". Token: b64url({"alg":"none"}).b64url({"role":"santa"}). with empty signature.',
      flag: flagFor("sleigh-token"),
    },
    {
      title: "Secret Santa",
      category: "Crypto",
      points: 200,
      description: `This year's Secret Santa had one rule: every gift had to cost exactly 25. The organizer, an elf who loves computers, wrote it as 0x25.\n\nThe gift list was encrypted with that same number:\n\n${santa.cipher}`,
      hint: "The message is in hex (pairs of 0-9 and a-f). Each byte was XORed with the same key. In CyberChef: From Hex, then XOR with key 25 and the key type set to HEX.",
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
      hint: "Everything is in the page's JavaScript, but it's wrapped in a function, so you can't just change shakes in the Console. Two ways in: (1) DevTools > Sources, set a breakpoint inside the click handler, click once, and change shakes in the Scope panel; or (2) copy the snow array and the line inside reveal() and run them yourself in the Console.",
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
      hint: "Join all the lines into one long string first. Lit = 1, dark = 0. Take 9 bulbs at a time, keep the first 8, and turn them into a number with parseInt(bits, 2). Then String.fromCharCode(number) gives the letter. In JavaScript, str.match(/.{9}/g) splits a string into pieces of 9.",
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
      hint: "A file's name can lie, but its first bytes usually don't. These \"magic bytes\" tell you what a file really is. Drop the file into CyberChef and use Detect File Type (or open it in a text editor and look at the first two letters). Once you know what it is, rename it with the right extension and open it.",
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
      hint: "Start at the API home and read the endpoints. You can view any gift by changing the id in the URL. Unwrapping needs a POST request with a JSON body, which you can send from the Console:\n\nfetch('/ctf-lab/xmas/gift-api/gifts/ID/unwrap', { method: 'POST', body: JSON.stringify({ user: '...' }) }).then(r => r.json()).then(console.log)\n\nRead the error messages carefully. How does the server know who you are?",
      location: 'Gift #1 is addressed to santa (IDOR). POST /gifts/1/unwrap with body {"user":"santa"}; the server trusts the body.',
      flag: flagFor("gift-api"),
    },
    {
      title: "Reindeer Cipher",
      category: "Crypto",
      points: 250,
      description: `Santa's reindeer pass notes using a Vigenère cipher. The key is always the name of one of Santa's reindeer (the classic eight, plus Rudolph).\n\n${vig.cipher}\n\nWhich reindeer wrote this?`,
      hint: "You already know part of the original message: every flag starts with KH. Work out how far K and H were shifted to make the first two letters. As letters (A = 0, B = 1, ...), those two shifts are the first two letters of the key. Only one reindeer name starts that way. Then use CyberChef's Vigenère Decode with that key.",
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
      hint: "View the source. TOY_PROGRAM is a list of instructions and runToyMachine() runs them. Look at what PRINT needs before it prints, and where that comes from in the program. TOY_PROGRAM is a global variable, so you can change it in the Console and then call runToyMachine(TOY_PROGRAM) yourself.",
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
      hint: "This is a classic job for breadth-first search (BFS): start at S, visit all squares 1 step away, then all squares 2 steps away, and so on, until you reach E. Keep a queue of squares to visit and remember which ones you've seen. Load the maze with: const grid = (await (await fetch('?format=txt')).text()).trim().split('\\n');",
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
      hint: "A HAR file is just JSON that lists every request and response. Open it in a text editor or a JSON viewer (or import it into Chrome DevTools > Network). Find the backup download. Its content is marked \"encoding\": \"base64\", and the file type is gzip. In CyberChef: From Base64, then Gunzip.",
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
      hint: "Look at the URL when you open a letter. In file paths, ../ means \"go up one folder\". Read README.txt to learn what the security fix does, and watch the \"Opening ...\" line to see what the server actually did with your input. If the fix removes ../ only once, what could you type so that something like ../ is left over after the removal?",
      location: "Filter strips ../ once. ?file=....//santa/private/launch-code.txt (....// becomes ../ after the strip).",
      flag: flagFor("santas-mailbox"),
    },
    {
      title: "Tiny RSA",
      category: "Crypto",
      points: 300,
      description: `An elf learned about RSA encryption and used it to encrypt the flag, one character at a time. Real RSA uses primes hundreds of digits long. This elf used rather small ones.\n\nPublic key: n = ${rsa.n}, e = ${rsa.e}\n\nCiphertext (one number per character):\n${rsa.cipher.join(", ")}`,
      hint: "Step 1: n is the product of two primes p and q. With a number this small you can find them by trying divisors in a loop. Step 2: phi = (p-1) × (q-1). Step 3: the private key d is the number where (d × e) % phi === 1; a loop finds it. Step 4: each character is (c ** d) % n. The numbers get huge, so use BigInt in JavaScript (write 5n instead of 5) and reduce % n as you go.",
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
      hint: "Read checkKey() one part at a time. Part 1: undo the reverse. Part 2: work out 35 × 35. Part 3: XOR is its own undo, so XOR each number with 31 again and turn it into a letter with String.fromCharCode. Put the three parts together with dashes.",
      location: "Key NOEL-1225-SNOW. Flag is XOR-sealed with the key.",
      flag: flagFor("license-key"),
    },
    {
      title: "Elf Speed Test",
      category: "Coding",
      points: 300,
      url: `${LAB}/elf-speed-test`,
      description: `To get a job in Santa's workshop, you have to pass the Elf Speed Test: ${SPEED_COUNT} quick maths questions in ${SPEED_LIMIT_MS / 1000} seconds. Real elves do it without blinking.\n\nYou are not an elf. But you can write code.`,
      hint: "Click Start once to read the rules and the question types. Then write a script in the Console on that page that does everything in one go: fetch('?start') to get the questions and token, work out each answer (Math.ceil for sacks, multiply for cookies, % for leftover), then fetch with method: 'POST' and body: JSON.stringify({ token, answers }). Log the response.",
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
      hint: "Open the image, then in the Console: draw it on a canvas and read the pixels.\n\nconst img = document.images[0], c = document.createElement('canvas');\nc.width = img.width; c.height = img.height;\nconst ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0);\nconst d = ctx.getImageData(0, 0, c.width, c.height).data;\n\nd is [R, G, B, A, R, G, B, A, ...]. The lowest bit of a red value is d[i] & 1. Collect 8 of them, turn them into a number, then into a letter.",
      location: "LSB of the red channel, row-major, MSB first, null-terminated.",
      flag: flagFor("snowflake-pixels"),
    },
  ];
}

/** The 25 challenges ready to insert, in board order. */
export function christmasPack(published: boolean): ChallengeInput[] {
  return entries().map((e) => ({ ...e, url: e.url ?? "", published, event: true }));
}
