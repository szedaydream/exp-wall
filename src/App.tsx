import { AboutSection } from "./components/AboutSection";
import { ClothExperience } from "./components/ClothExperience";
import { ContactDialogProvider } from "./components/ContactDialog";
import { HeroSection } from "./components/HeroSection";
import { MarqueeSection } from "./components/MarqueeSection";
import { ProjectsSection } from "./components/ProjectsSection";

export default function App() {
  return (
    <ContactDialogProvider>
      <ClothExperience>
        <main className="app-shell overflow-x-clip bg-[#0C0C0C] text-[#D7E2EA]">
          <HeroSection />
          <MarqueeSection />
          <AboutSection />
          <ProjectsSection />
        </main>
      </ClothExperience>
    </ContactDialogProvider>
  );
}
