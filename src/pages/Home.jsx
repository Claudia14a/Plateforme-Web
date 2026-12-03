import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SectionHero from "../components/Sectionhero";
import SectionFeatures from "../components/Sectionfeatures";
import SectionCategories from "../components/Sectioncategories";
import SectionCourses from "../components/Sectioncourses";
import SectionWhyChoose from "../components/SectionWhyChoose";
import SectionOffer from "../components/SectionOffer";
import SectionLearningPaths from "../components/SectionLearningPaths";
import SectionSteps from "../components/SectionSteps";
import SectionTrending from "../components/SectionTrending";
import SectionAbout from "../components/SectionAbout";
import SectionStats from "../components/SectionStats";
import SectionDomains from "../components/SectionDomains";
import SectionTestimonials from "../components/SectionTestimonials";
import SectionShowcase from "../components/SectionShowcase";
import SectionHighlights from "../components/SectionHighlights";

export default function Home() {
  return (
    <>
      <Navbar
        onSearch={() => console.log("Recherche")}
        onSignup={() => console.log("Inscription")}
        onUser={() => console.log("Utilisateur")}
      />
      <SectionHero />
      <SectionFeatures />
      <SectionCategories />
      <SectionCourses />
      <SectionWhyChoose />
      <SectionOffer />
      <SectionLearningPaths />
      <SectionSteps />
      <SectionTrending />
      <SectionAbout />
      <SectionStats />
      <SectionDomains />
      <SectionTestimonials />
      <SectionShowcase />
      <SectionHighlights />
      <Footer />
    </>
  );
}