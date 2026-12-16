"use client";
import { useRef } from "react";
import { useSectionThemes } from "./useSectionThemes";
import Intro from "./sections/Intro";
import Transformation from "./sections/Transformation";
import Philosophy from "./sections/Philosophy";
import Works from "./sections/Works";
import Services from "./sections/Services";
import Process from "./sections/Process";
import AboutUs from "./sections/AboutUs";
import Contact from "./sections/Contact";

export default function HomeView() { 
  const root = useRef<HTMLDivElement>(null);
  useSectionThemes(root);
  return (
    <div ref={root} className="home">
      <Intro />
      <Transformation />
      <Philosophy />
      <Works />
      <Services />
      <Process />
      <AboutUs />
      <Contact />
    </div>
  );
}
