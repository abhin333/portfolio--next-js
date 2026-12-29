"use client";

import Header from "../src/Component/Header/Header";
import Nav from "../src/Component/Nav/Nav";
import About from "../src/Component/About/About";
import Experence from "../src/Component/Experence/Experence";
import Portfolio from "../src/Component/Portfolio/Portfolio";
import Contact from "../src/Component/Contact/Contact";
import Footer from "../src/Component/Footer/Footer";
import RagChat from "../src/Component/Rag/RagChat";

export default function HomePage() {
  return (
    <>
      <Nav />
      <main>
        <Header />
        <About />
        <Experence />
        <Portfolio />
        <Contact />
        <RagChat />
      </main>
      <Footer />
      {/* <ChatWidget /> */}
    </>
  );
}
