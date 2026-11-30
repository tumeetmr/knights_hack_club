import "server-only";
import { xmasFlag } from "./secret";

/**
 * Every fixed-phrase flag in the Christmas CTF, by challenge slug. Lab routes and the admin pack both
 * read from here, so a route always shows exactly the flag the database expects.
 * The coding challenges whose answer is computed from their data (cookie total, maze) live in puzzles.ts.
 */
export const XMAS_FLAGS = {
  // Warm-ups (50 points). Coding warm-ups (present count, odd elf) compute their flag in puzzles.ts.
  "tinsel-source": "view_source_is_a_superpower",
  "sold-out": "disabled_is_just_a_suggestion",
  "santa-letter": "base64_is_not_encryption",
  "advent-numbers": "letters_are_numbers",
  "elf-login": "passwords_in_js_are_public",
  "candy-canes": "the_console_is_your_sleigh",
  "elf-selfie": "photos_remember_more",
  "workshop-logs": "logs_catch_grinches",
  // Web
  "naughty-or-nice": "hidden_fields_arent_hidden",
  "elf-door": "headers_open_doors",
  "sleigh-token": "alg_none_means_no_lock",
  "gift-api": "never_trust_the_client",
  "santas-mailbox": "dot_dot_slash_to_the_pole",
  // Crypto
  "jingle-morse": "snow_much_fun",
  "twelve-days": "twelve_shifts_of_christmas",
  "secret-santa": "secret_santa_xor",
  "reindeer-cipher": "vigenere_sleigh_ride",
  "tiny-rsa": "tiny_primes_big_problems",
  // Reverse
  "wrapped-present": "presents_open_early",
  "elf-password": "backwards_and_shifted",
  "snow-globe": "breakpoints_beat_clicking",
  "toy-machine": "more_coal_please",
  "license-key": "keygen_for_the_north_pole",
  // Coding
  "nice-list": "sorted_by_kindness",
  "broken-lights": "bits_and_bulbs",
  "reindeer-maze": "follow_the_red_nose",
  "elf-speed-test": "scripts_are_faster_than_elves",
  // Forensics
  "holiday-card": "hidden_behind_the_tree",
  "redacted-letter": "black_boxes_hide_nothing",
  "not-a-present": "magic_bytes_dont_lie",
  "elf-traffic": "har_files_remember_everything",
  "snowflake-pixels": "least_significant_snowflake",
} as const;

export type XmasSlug = keyof typeof XMAS_FLAGS;

export const flagFor = (slug: XmasSlug) => xmasFlag(slug, XMAS_FLAGS[slug]);
