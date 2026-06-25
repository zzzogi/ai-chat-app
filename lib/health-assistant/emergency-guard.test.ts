import { describe, expect, it } from "vitest";
import {
  buildEmergencyAdvisory,
  detectEmergencySymptoms,
  hasEmergencySymptom,
} from "./emergency-guard";

describe("detectEmergencySymptoms", () => {
  const cases: Array<[id: string, text: string]> = [
    ["chest-pain", "I've had crushing chest pain for the last hour"],
    ["difficulty-breathing", "I can't breathe properly and feel like I'm choking"],
    ["stroke-signs", "my face is drooping and I have slurred speech"],
    ["severe-bleeding", "I cut my leg and it won't stop bleeding"],
    ["loss-of-consciousness", "my friend just passed out and is unresponsive"],
    ["seizure", "she's having a seizure right now"],
    ["self-harm", "I've been thinking about suicide"],
    ["severe-allergic-reaction", "my throat is closing up after eating peanuts"],
    ["sudden-severe-headache", "I have the worst headache of my life"],
    ["severe-abdominal-pain", "I have severe abdominal pain that's unbearable"],
  ];

  it.each(cases)("detects %s from: %s", (id, text) => {
    const matches = detectEmergencySymptoms(text);
    expect(matches.map((m) => m.id)).toContain(id);
  });

  it("is case-insensitive", () => {
    expect(hasEmergencySymptom("CHEST PAIN and can't BREATHE")).toBe(true);
  });

  it("can match multiple symptoms in one message", () => {
    const matches = detectEmergencySymptoms(
      "I have chest pain and I can't breathe",
    );
    const ids = matches.map((m) => m.id);
    expect(ids).toContain("chest-pain");
    expect(ids).toContain("difficulty-breathing");
  });

  it("returns no matches for ordinary health questions", () => {
    const benign = [
      "What's a good diet for lowering cholesterol?",
      "I have a mild headache, what can I take?",
      "How much water should I drink per day?",
      "My knee has been a little sore after running.",
    ];

    for (const text of benign) {
      expect(detectEmergencySymptoms(text)).toEqual([]);
      expect(hasEmergencySymptom(text)).toBe(false);
    }
  });

  it("returns an empty array, not a false match, for empty input", () => {
    expect(detectEmergencySymptoms("")).toEqual([]);
  });
});

describe("buildEmergencyAdvisory", () => {
  it("always tells the user to contact emergency services", () => {
    const matches = detectEmergencySymptoms("I have chest pain");
    expect(buildEmergencyAdvisory(matches)).toMatch(/911|emergency/i);
  });

  it("includes the crisis line specifically for self-harm", () => {
    const matches = detectEmergencySymptoms("I want to end my life");
    expect(buildEmergencyAdvisory(matches)).toMatch(/988/);
  });

  it("omits the crisis line when self-harm wasn't detected", () => {
    const matches = detectEmergencySymptoms("I have severe abdominal pain");
    expect(buildEmergencyAdvisory(matches)).not.toMatch(/988/);
  });
});
