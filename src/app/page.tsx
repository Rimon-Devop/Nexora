import { DepthField } from "@/components/motion/DepthField";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { About } from "@/components/sections/About";
import { Approach } from "@/components/sections/Approach";
import { FinalCta } from "@/components/sections/FinalCta";
import { Hero } from "@/components/sections/Hero";
import { ProjectPill } from "@/components/sections/ProjectPill";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { Services } from "@/components/sections/Services";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { SiteHeader } from "@/components/sections/SiteHeader";
import { SceneLoader } from "@/three/SceneLoader";

export default function HomePage() {
  return (
    <>
      <SceneLoader />
      <div className="nx-page">
        <SiteHeader />
        <main id="main" className="overflow-x-clip">
          <Hero />
          <div className="relative">
            <SelectedWork />
            <Services />
            <Approach />
            <About />
            <ProjectPill />
          </div>
          <FinalCta />
        </main>
        <SiteFooter />
      </div>
      <MotionRoot />
      <DepthField />
    </>
  );
}
