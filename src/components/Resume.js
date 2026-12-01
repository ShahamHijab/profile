"use client";
import dynamic from "next/dynamic";
import Reveal from "./AnimatedSection";

const ResumeModal = dynamic(() => import("./ResumeModal"), { ssr: false });

export default function Resume() {
  return (
    <section id="resume" className="sec resume-sec">
      <div className="resume-box">
        <Reveal>
          <div className="kicker" style={{ justifyContent: "center" }}>Credentials</div>
          <h2 className="h2" style={{ marginBottom: "1.2rem" }}>My <em className="holo">résumé.</em></h2>
          <p style={{ font: "400 .85rem/1.9 var(--mono)", color: "var(--mute)", marginBottom: "2.2rem" }}>View it right here or grab the PDF. No email required.</p>
          <ResumeModal />
        </Reveal>
      </div>
    </section>
  );
}
