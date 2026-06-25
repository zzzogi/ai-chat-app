import type { EmergencySymptom } from "@/lib/health-assistant/emergency-guard";
import { buildEmergencyAdvisory } from "@/lib/health-assistant/emergency-guard";

type EmergencyBannerProps = {
  symptoms: EmergencySymptom[];
  onDismiss: () => void;
};

export default function EmergencyBanner({
  symptoms,
  onDismiss,
}: EmergencyBannerProps) {
  if (symptoms.length === 0) return null;

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pt-3 animate-fade-in-up">
      <div className="flex items-start gap-3 rounded-xl border-2 border-red-300 bg-red-50 p-4 text-red-900 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200">
        <span className="text-xl" aria-hidden="true">
          🚨
        </span>
        <div className="flex-1 space-y-1">
          <p className="text-sm font-semibold">
            Possible emergency: {symptoms.map((s) => s.label).join(", ")}
          </p>
          <p className="text-sm">{buildEmergencyAdvisory(symptoms)}</p>
        </div>
        <button
          onClick={onDismiss}
          aria-label="Dismiss emergency warning"
          className="text-red-700 transition-opacity hover:opacity-70 dark:text-red-300"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
