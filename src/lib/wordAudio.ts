/* Native-speaker recordings of single Kazakh words.
 * Files live in public/audio/words/<slug>.mp3 (cut from one source
 * recording, one clean clip per word). Any text that matches one of
 * these words — ignoring case and punctuation such as "Жоқ." or "Не?" —
 * is played from the recording instead of the device's speech voice. */

const WORD_AUDIO: Record<string, string> = {
  "алма": "alma",
  "алматы": "almaty",
  "алматыданмын": "almatydanmyn",
  "анда": "anda",
  "арнур": "arnur",
  "астана": "astana",
  "астанаданмын": "astanadanmyn",
  "атым": "atym",
  "ағылшынша": "aghylshynsha",
  "базар": "bazar",
  "бар": "bar",
  "беріңізші": "beringizshi",
  "бес": "bes",
  "бір": "bir",
  "бүгін": "buegin",
  "бұл": "bul",
  "дос": "dos",
  "достар": "dostar",
  "дүкен": "dueken",
  "дәмді": "daemdi",
  "екі": "eki",
  "ел": "el",
  "жақсы": "zhaqsy",
  "жаңа": "zhanga",
  "жоқ": "zhoq",
  "иә": "iae",
  "кешіріңіз": "keshiringiz",
  "кітап": "kitap",
  "кітаптар": "kitaptar",
  "күн": "kuen",
  "мектеп": "mektep",
  "мектептер": "mektepter",
  "мен": "men",
  "менің": "mening",
  "мұғалім": "mughalim",
  "мұғаліммін": "mughalimmin",
  "нан": "nan",
  "не": "ne",
  "ол": "ol",
  "он": "on",
  "орысша": "oryssha",
  "осында": "osynda",
  "отандас": "otandas",
  "рақмет": "raqmet",
  "сабақ": "sabaq",
  "сен": "sen",
  "студент": "student",
  "студентпін": "studentpin",
  "су": "su",
  "сіз": "siz",
  "сәлем": "saelem",
  "сөз": "soez",
  "сөздер": "soezder",
  "сөйлеу": "soeileu",
  "тамақ": "tamaq",
  "тау": "tau",
  "тіл": "til",
  "төрт": "toert",
  "шай": "shai",
  "қазақстан": "qazaqstan",
  "қазақша": "qazaqsha",
  "қайда": "qaida",
  "қайдансыз": "qaidansyz",
  "қала": "qala",
  "қалалар": "qalalar",
  "қанша": "qansha",
  "қаһарман": "qaharman",
  "қызық": "qyzyq",
  "үй": "uei",
  "үйлер": "ueiler",
  "үйрену": "ueirenu",
  "үлкен": "uelken",
  "үш": "uesh",
  "ұл": "ul",
  "әдемі": "aedemi",
  "өте": "oete",
};

/** Same rules as answer checking: NFC, lower-case, punctuation-insensitive. */
export function audioKey(text: string): string {
  return text
    .normalize("NFC")
    .toLocaleLowerCase("kk-KZ")
    .replace(/[.!?,;:«»"“”'’…—-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

/** URL of the recording for exactly this word, or null. */
export function recordingUrl(text: string): string | null {
  const slug = WORD_AUDIO[audioKey(text)];
  return slug ? `${BASE_PATH}/audio/words/${slug}.mp3` : null;
}

/** Recordings for the whole text: one word ("Сәлем!"), or a short list of
 *  recorded words such as "қала → қалалар" / "қала, қалалар".
 *  Returns null if any part has no recording (then speech synthesis is used). */
export function recordingsFor(text: string): string[] | null {
  const whole = recordingUrl(text);
  if (whole) return [whole];
  const parts = text.split(/\s*(?:→|,)\s*/).filter((p) => p.trim() !== "");
  if (parts.length < 2) return null;
  const urls = parts.map(recordingUrl);
  return urls.every((u): u is string => u !== null) ? urls : null;
}

export const RECORDED_WORD_COUNT = Object.keys(WORD_AUDIO).length;
