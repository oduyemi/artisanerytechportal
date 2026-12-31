import { Hero } from "@/components/home/Hero";
import { ClientExperience } from "@/components/home/ClientExperience";
import { Process } from "@/components/home/Process";
import { CTA } from "@/components/home/CTA";


export default function Home() {
  return (
    <main id="top" >
      <div className="mt-[-5%]">
        <Hero />  
      </div>
        <ClientExperience />
        <Process />
        <CTA />
    </main>
  );
}
