import { ThinkMateApp } from "@/components/ThinkMateApp";
import { getTutorAvailability } from "@/lib/tutorEngine";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const availability = getTutorAvailability();
  return (
    <ThinkMateApp
      initialMode={availability.mode}
      initialProvider={availability.provider}
    />
  );
}
