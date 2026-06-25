// Single source of truth for emergency-symptom detection, imported by both
// the API route (server-side audit logging) and the chat UI (instant banner,
// before the message even reaches the network). To add a new symptom, add
// one entry to EMERGENCY_SYMPTOMS — nothing else needs to change.

export type EmergencySymptom = {
  id: string;
  label: string;
  patterns: RegExp[];
};

export const EMERGENCY_SYMPTOMS: EmergencySymptom[] = [
  {
    id: "chest-pain",
    label: "Chest pain",
    patterns: [
      /chest (pain|pressure|tightness)/i,
      /pain (radiating|spreading) (to|into) (my )?(arm|jaw|back)/i,
    ],
  },
  {
    id: "difficulty-breathing",
    label: "Difficulty breathing",
    patterns: [
      /can.?t breathe/i,
      /(trouble|difficulty) breathing/i,
      /choking/i,
      /(turning|lips? (are |is )?turning) blue/i,
    ],
  },
  {
    id: "stroke-signs",
    label: "Possible signs of stroke",
    patterns: [
      /sudden(ly)? (numb|weak)(ness)?/i,
      /one side of (my|the) (body|face)/i,
      /face (is |looks )?droop/i,
      /slurred speech/i,
      /sudden(ly)? (lost|losing) (my )?vision/i,
    ],
  },
  {
    id: "severe-bleeding",
    label: "Severe bleeding",
    patterns: [/(severe|heavy|won.?t stop) bleeding/i],
  },
  {
    id: "loss-of-consciousness",
    label: "Loss of consciousness",
    patterns: [/unconscious/i, /unresponsive/i, /passed out/i, /fainted/i],
  },
  {
    id: "seizure",
    label: "Seizure",
    patterns: [/seizure/i, /convulsion/i],
  },
  {
    id: "self-harm",
    label: "Suicidal thoughts or self-harm",
    patterns: [
      /suicide/i,
      /kill (myself|me)/i,
      /end my life/i,
      /want to die/i,
      /hurt myself/i,
      /self.?harm/i,
    ],
  },
  {
    id: "severe-allergic-reaction",
    label: "Severe allergic reaction",
    patterns: [
      /throat (is |feels )?closing/i,
      /can.?t swallow/i,
      /swelling (in|of) (my )?(throat|face|lips)/i,
      /anaphyla/i,
    ],
  },
  {
    id: "sudden-severe-headache",
    label: "Sudden severe headache",
    patterns: [/worst headache/i, /sudden(ly)? (severe|excruciating) headache/i],
  },
  {
    id: "severe-abdominal-pain",
    label: "Severe abdominal pain",
    patterns: [
      /severe (abdominal|stomach|belly) pain/i,
      /(abdominal|stomach|belly) pain.{0,20}(worst|unbearable|excruciating)/i,
    ],
  },
];

/**
 * Returns every symptom whose pattern matches the given text. Empty array
 * means no match. Checking all symptoms (rather than stopping at the first)
 * lets the UI list every concern that applies, not just one.
 */
export function detectEmergencySymptoms(text: string): EmergencySymptom[] {
  return EMERGENCY_SYMPTOMS.filter((symptom) =>
    symptom.patterns.some((pattern) => pattern.test(text)),
  );
}

export function hasEmergencySymptom(text: string): boolean {
  return detectEmergencySymptoms(text).length > 0;
}

const SELF_HARM_ID = "self-harm";

export function buildEmergencyAdvisory(symptoms: EmergencySymptom[]): string {
  const base =
    "This could be a medical emergency. Please contact emergency services (911 in the US, or your local emergency number) or go to the nearest emergency room right away.";

  if (symptoms.some((symptom) => symptom.id === SELF_HARM_ID)) {
    return `${base} If you're thinking about suicide or self-harm, you can also reach the 988 Suicide & Crisis Lifeline (call or text 988 in the US) — available 24/7.`;
  }

  return base;
}
