import { useEffect, useRef } from "react";
import { gsap } from "../gsap";
import { I } from "../data";
import Hero3D from "./Hero3D";

export default function Hero() {
  const root = useRef();
  const wrap = useRef();

  useEffect(() => {
    const ctx = gsap.context(() => {
      // word-by-word entrance
      gsap.from("h1 span", {
        yPercent: 110,
        opacity: 0,
        stagger: 0.08,
        duration: 1,
        ease: "power4.out",
      });

      // pin lasts 300%: first 200% runs the animation,
      // the last 100% keeps the hero fixed while Features slides over it.
      // Performance (CLS): the scroll space for the pin is reserved in CSS by
      // .hero-pin (400vh), so pinSpacing is off and nothing jumps when GSAP starts.
      gsap
        .timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => "+=" + (wrap.current.offsetHeight - root.current.offsetHeight),
            scrub: 1,
            pin: true,
            pinSpacing: false,
            invalidateOnRefresh: true,
          },
        })
        .to(
          ".hero-content",
          { scale: 0.85, y: -50, opacity: 0.25, ease: "none" },
          0,
        )
        .fromTo(".ppl", { y: 220 }, { y: 0, ease: "none" }, 0.3)
        // hero dims slightly while the next section covers it
        .to(
          ".ppl",
          { scale: 0.94, opacity: 0.45, ease: "none", duration: 0.4 },
          0.8,
        );
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div className="hero-pin" ref={wrap}>
    <section className="hero" ref={root}>
      {/* Background image is set in styles.css (.hero-bg) so phones get a smaller crop
          and the static first-paint copy in index.html uses the same image. */}
      <div className="hero-bg" style={{ height: "800px" }} />
      <div className="hero-tint" />
      <Hero3D />

      <div className="hero-content">
        {/* <h1 aria-label="Modern people platform for growing enterprises">
          {"Modern people platform for growing enterprises"
            .split(" ")
            .map((w, i) => (
              <span key={i}>{w}&nbsp;</span>
            ))}
        </h1> */}
        <p>
          NGriffinPay – AI-Powered HRMS That Automates Workflows, Predicts
          Insights, Simplifies Payroll, and Transforms the Future of Workforce
          Management.
        </p>
        <div className="hero-btns">
          <a className="btn p" href="/contact-us">
            Get a free trial
          </a>
        </div>
      </div>

      <img
        className="ppl"
        src={I("people-foreground.webp")}
        srcSet={`${I("people-foreground-800.webp")} 800w, ${I("people-foreground-1200.webp")} 1200w, ${I("people-foreground.webp")} 1600w`}
        sizes="100vw"
        width="1600"
        height="930"
        alt="Smiling HR team"
        decoding="async"
      />
    </section>
    </div>
  );
}
