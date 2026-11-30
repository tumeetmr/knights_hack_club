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
      hint: "1) What you see on screen isn't everything the server sent you.\n2) Every browser can show you the raw code behind a page. Right-click anywhere and look at the menu.\n3) Developers leave notes in HTML that the browser never displays. Look for text wrapped in <!-- and -->.",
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
      hint: "1) The shop never asked the server whether it's sold out. Only the button decided.\n2) Right-click the grey button and choose Inspect to see its HTML.\n3) One small word on that button is what greys it out. What happens if it isn't there?\n4) Once the button works again, just click it.",
      location: "Button has the disabled attribute. Delete it in the Elements panel and click. The POST handler never checks stock.",
      flag: flagFor("sold-out"),
    },
    {
      title: "A Letter in Code",
      category: "Crypto",
      points: 50,
      description: `An elf found this letter in Santa's mailbag. It's written in a strange alphabet of letters, numbers, + and /.\n\n${letter.cipher}`,
      hint: "1) Look at the letters used: A-Z, a-z, 0-9, + and /. That's 64 symbols, and there's sometimes an = at the end.\n2) That's a very common way to turn data into plain text. Search for its name.\n3) CyberChef (or atob() in the browser Console) can turn it back.\n4) Read the whole letter, PS included.",
      location: "Base64. Decodes to a letter to Santa with the flag in the PS.",
      flag: letter.flag,
    },
    {
      title: "Advent Numbers",
      category: "Crypto",
      points: 50,
      description: `Behind each door of the club's advent calendar there's a number instead of a chocolate. Disappointing. Open them all in order:\n\n${advent.cipher}`,
      hint: "1) Computers store every letter as a number.\n2) Every flag starts with KH. Which numbers stand for K and H? Try 75 and 72.\n3) Look up an ASCII table, or let CyberChef's \"From Decimal\" do the work.\n4) The Console has a built-in String function that turns codes into characters.",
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
      hint: "1) The password is checked in your browser, not on a server.\n2) That means your browser already has the code that knows the answer. View the page source and find the <script>.\n3) The password was split into pieces and glued back together.\n4) The Console can tell you the value of any variable the page made. Just type its name.",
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
      hint: "1) The counter is just a number stored in a variable in the page's code.\n2) View the source to find the variable's name, and what happens when it reaches 10,000.\n3) The Console (F12) lets you change variables and call functions the page made.\n4) After you change things, the page might need one more click to notice.",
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
      hint: "1) Counting 1,200 emoji by eye will take a while.\n2) Ctrl+F shows how many matches there are on the page.\n3) Or let code count: in the Console, grab the page's text and count how many pieces you get when you cut it at every 🎁.\n4) Only count 🎁, not the other emoji.",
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
      hint: "1) Almost every badge shows up exactly twice. You want the only one that shows up once.\n2) Too many to check by eye. Use the Console, a spreadsheet, or a short script.\n3) Go through the badges and keep a tally for each number.\n4) A trick: XOR every number together. Pairs cancel out.",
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
      hint: "1) The secret isn't in the pixels.\n2) Image files also store details like the camera, the date and comments. That's called metadata.\n3) Download the photo and open it in an online EXIF / metadata viewer.\n4) No viewer? Open the file in a text editor and search for how every flag starts.",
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
      hint: "1) Search the log for the usual green Christmas villain.\n2) They tried many times. Status codes tell you which attempt worked (look up what 200 means).\n3) The line that worked has something extra in the address.\n4) Some characters in web addresses are written as %XX. Look up \"URL decoding\". CyberChef can do it.",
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
      hint: "1) Not everything in a form shows up on screen. Inspect the form or view the source.\n2) There's a field you never typed into. Its value looks like gibberish ending in =.\n3) Decode it. You've seen that encoding before.\n4) Change it to what you want to be, encoded the same way, and submit. Inspect lets you edit values.",
      location: 'Hidden <input name="list"> holds base64("naughty"). Send list=bmljZQ== (base64 "nice") with any name.',
      flag: flagFor("naughty-or-nice"),
    },
    {
      title: "Jingle Bells, Morse Smells",
      category: "Crypto",
      points: 100,
      description: `Rudolph intercepted this message from the North Pole radio tower. The elves didn't have a telegraph, so they used what they had lying around: bells and trees.\n\n${morse.cipher}\n\nThe last four words are your flag, in lowercase with underscores between them, wrapped in KH{...}. Example: KH{word_word_word_1234}`,
      hint: "1) There are only two kinds of symbol, one short and one long.\n2) Think of old radio messages made of beeps.\n3) Decide which emoji is short and which is long, and watch how spaces split letters and words.\n4) CyberChef has a decoder for this. Read the whole message, the flag words are at the end.",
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
      hint: "1) The present is checked by your browser, so the gift is already in the page. View the source.\n2) Find the variable holding the present. It's been wrapped twice.\n3) One wrapping is a common text encoding with = at the end. The other one turns the text around.\n4) Unwrap both in the Console, in the right order.",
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
      hint: "1) 600 lines is a lot to add by hand. Let the Console do the maths.\n2) Get the page text and split it into lines.\n3) For each line, find the number of cookies and check if it was baked or stolen.\n4) Careful: times also contain numbers. Only grab the number right next to the word cookies.",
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
      hint: "1) SVG images aren't pixels. They're text you can read.\n2) Open the image file by itself, or view the page source, to see its code.\n3) Look for elements that draw writing.\n4) Something hidden can be the same colour as the background, or sit under the tree. Text in the code can't hide.",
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
      hint: "1) Elf IT's note isn't on screen. It's in the page's code, somewhere the browser doesn't display.\n2) The note names something your browser sends with every request, and says what it should contain. Christmas songs know the answer.\n3) The address bar only sends the URL. Look up how JavaScript's fetch() can add extra information to a request, and try it in the Console (F12).\n4) The server answers with a whole new page. Read what comes back.",
      location: 'HTML comment: header X-Elf-Badge: rudolph. fetch with that header returns the flag page.',
      flag: flagFor("elf-door"),
    },
    {
      title: "Twelve Days of Caesar",
      category: "Crypto",
      points: 150,
      description: `On the first day of Christmas, my true love sent to me... a scrambled message.\n\n${days.cipher}\n\nEach word was scrambled a little more than the word before it. The first word got the gentlest push.`,
      hint: "1) Julius Caesar had a cipher that shifts every letter along the alphabet.\n2) Here the shift isn't the same everywhere. It grows by one each word.\n3) Work out the shift of the first word (try a few), and the rest follow.\n4) The flag is one of the later words. Count carefully. CyberChef's ROT13 lets you set the amount.",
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
      hint: "1) The scrambled password and the scramble() code are both in the page source.\n2) Read scramble() one line at a time. Write down each step it does.\n3) To unscramble, undo each step in reverse order.\n4) Code tip: charCodeAt gives a letter's number, String.fromCharCode turns it back.",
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
      hint: "1) It's JSON, so let code do the sorting. Paste it into the Console or a script.\n2) Read the niceness rule carefully. It isn't just good_deeds.\n3) Sort from nicest to naughtiest, then join the letters in order.\n4) Check your answer starts with KH{ and ends with }. If not, your sorting is off.",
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
      hint: "1) Is the black box hiding the text, or just sitting on top of it?\n2) A drawn box doesn't erase what's underneath it in the file.\n3) Try selecting all the text and pasting it somewhere else.\n4) Or search the document for how every flag starts.",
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
      hint: "1) A JWT is three parts separated by dots. The first two are just Base64. Decode them (jwt.io helps).\n2) The payload says who you are. You want to be someone else.\n3) The header says how the token is signed. Look up which algorithm means \"not signed at all\".\n4) Does this server accept that? Build your own token.",
      location: 'Server accepts alg "none". Token: b64url({"alg":"none"}).b64url({"role":"santa"}). with empty signature.',
      flag: flagFor("sleigh-token"),
    },
    {
      title: "Secret Santa",
      category: "Crypto",
      points: 200,
      description: `This year's Secret Santa had one rule: every gift had to cost exactly 25. The organizer, an elf who loves computers, wrote it as 0x25.\n\nThe gift list was encrypted with that same number:\n\n${santa.cipher}`,
      hint: "1) Every number starts with 0x. That means hexadecimal.\n2) Each pair is one byte, and the bytes were mixed with a secret key using XOR.\n3) The key is hidden in the story. Read it again for a number.\n4) Use the key exactly as the elf wrote it, 0x and all. CyberChef: From Hex, then XOR (key in hex).",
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
      hint: "1) A million shakes at one per second is too long.\n2) The counter is hidden inside the code, so the Console can't reach it directly.\n3) DevTools Sources tab lets you set a breakpoint to pause code while it runs. While paused, you can change the variables.\n4) Or read how reveal() decodes the message and run that maths yourself.",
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
      hint: "1) A bulb is on or off, just like a 1 or a 0.\n2) First remove the line breaks so it's one long string.\n3) Cut it into groups of 9. Throw away the 9th bulb in each group.\n4) Each group of 8 is one letter in binary. CyberChef's \"From Binary\" helps.",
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
      hint: "1) A file's name can lie. A file's first few bytes usually don't.\n2) Open the file in a text or hex editor and look at the first two letters.\n3) Search \"file signature\" or \"magic bytes\" to see what kind of file it really is.\n4) Rename it to the right type and open it. Look around inside.",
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
      hint: "1) Your gift has an ID number. What happens if you try other numbers?\n2) Santa's gift was the very first one registered.\n3) Read the error messages closely. They tell you how the server decides who you are.\n4) If the server believes whatever you tell it, tell it you're someone else. fetch() in the Console can send a custom body.",
      location: 'Gift #1 is addressed to santa (IDOR). POST /gifts/1/unwrap with body {"user":"santa"}; the server trusts the body.',
      flag: flagFor("gift-api"),
    },
    {
      title: "Reindeer Cipher",
      category: "Crypto",
      points: 250,
      description: `Santa's reindeer pass notes using a Vigenère cipher. The key is always the name of one of Santa's reindeer (the classic eight, plus Rudolph).\n\n${vig.cipher}\n\nWhich reindeer wrote this?`,
      hint: "1) This cipher uses a keyword, so each letter shifts by a different amount (look up Vigenère).\n2) You already know how every flag starts.\n3) Compare the first encrypted letters to K and H. How far was each one shifted? That gives you the start of the key.\n4) The challenge title tells you what kind of word the key is. Guess the rest and try it in CyberChef.",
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
      hint: "1) Read the machine's code in the page source. What does it need before it can PRINT?\n2) Look at the program it runs. What is it running out of?\n3) The program and the machine are variables you can change in the Console.\n4) Give the machine more of what it needs, then run it again yourself.",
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
      hint: "1) Too big to count by hand, so write a program.\n2) Classic idea: explore from S one step at a time, in every direction at once, like a ripple in water.\n3) Remember where you've already been so you don't loop.\n4) The first time the ripple reaches E, that's the shortest number of steps. Search \"breadth-first search\".",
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
      hint: "1) A HAR file is just JSON. Open it in a text editor or load it into the Console.\n2) Find the request that downloaded a backup.\n3) Its response content is packed twice. Look at the file extension and the encoding field.\n4) Unpack in the right order. CyberChef can chain the steps (one of them is Gunzip).",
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
      hint: "1) Letters are loaded by a file name in the URL. What if you ask for a different file?\n2) ../ means \"go up one folder\". That's how you leave the mailbox.\n3) The security fix removes ../ from your input, but only once.\n4) Can you write it so that after one removal, a ../ is still left over?",
      location: "Filter strips ../ once. ?file=....//santa/private/launch-code.txt (....// becomes ../ after the strip).",
      flag: flagFor("santas-mailbox"),
    },
    {
      title: "Tiny RSA",
      category: "Crypto",
      points: 300,
      description: `An elf learned about RSA encryption and used it to encrypt the flag, one character at a time. Real RSA uses primes hundreds of digits long. This elf used rather small ones.\n\nPublic key: n = ${rsa.n}, e = ${rsa.e}\n\nCiphertext (one number per character):\n${rsa.cipher.join(", ")}`,
      hint: "1) n is small enough to split into two primes by hand or with a quick loop.\n2) With the two primes, work out phi = (p-1)(q-1).\n3) Find d, the number where e × d leaves remainder 1 when divided by phi.\n4) Decrypt each number with c^d mod n. Use BigInt in the Console so the maths doesn't break.",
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
      hint: "1) Skipping the check won't help. You need the real key.\n2) Read checkKey() and split it into parts. Each part checks one piece of the key.\n3) For each check, work backwards: what value would make it pass?\n4) Put the pieces together in the right format and type it in.",
      location: "Key NOEL-1225-SNOW. Flag is XOR-sealed with the key.",
      flag: flagFor("license-key"),
    },
    {
      title: "Elf Speed Test",
      category: "Coding",
      points: 300,
      url: `${LAB}/elf-speed-test`,
      description: `To get a job in Santa's workshop, you have to pass the Elf Speed Test: ${SPEED_COUNT} quick maths questions in ${SPEED_LIMIT_MS / 1000} seconds. Real elves do it without blinking.\n\nYou are not an elf. But you can write code.`,
      hint: "1) No human can answer this in time, but a script can.\n2) Use the Network tab to see what the page fetches when it starts, and what it sends when you answer.\n3) Write a fetch() in the Console that gets the questions, works out the answers, and sends them back with the token.\n4) Read each question's maths carefully.",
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
      hint: "1) A canvas can read pixel values for you. Draw the image on one and use getImageData.\n2) Only the red value matters. Keep just its smallest bit (value % 2).\n3) Go left to right, row by row. Group the bits into 8s, biggest bit first, and turn each into a character.\n4) Stop when you hit a zero byte.",
      location: "LSB of the red channel, row-major, MSB first, null-terminated.",
      flag: flagFor("snowflake-pixels"),
    },
  ];
}

/** The 35 challenges ready to insert, in board order. */
export function christmasPack(published: boolean): ChallengeInput[] {
  return entries().map((e) => ({ ...e, url: e.url ?? "", published, event: true }));
}
