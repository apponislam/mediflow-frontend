import { HeroSection } from "@/components/home/HeroSection";
import { PillarsSection } from "@/components/home/PillarsSection";
import { SpecialtiesSection } from "@/components/home/SpecialtiesSection";
import { BranchesSection } from "@/components/home/BranchesSection";
import { ProcessSection } from "@/components/home/ProcessSection";

export default function Home() {
  return (
    <>
      <HeroSection />
      <PillarsSection />
      <SpecialtiesSection />
      <BranchesSection />
      <ProcessSection />
    </>
  );
}
