import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Tipologias from "@/components/Tipologias";
import Ambientes from "@/components/Ambientes";
import Edificio from "@/components/Edificio";
import Contacto from "@/components/Contacto";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main>
      <Nav />
      <Hero />
      <Tipologias />
      <Ambientes />
      <Edificio />
      <Contacto />
      <Footer />
    </main>
  );
}
