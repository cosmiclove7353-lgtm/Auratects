"use client";
import { useRef, useState, type FormEvent } from "react";
import { gsap, useGSAP, MOTION, SplitText, ScrollTrigger } from "@/lib/gsap";
import { contact, site } from "@/data/site";
import LogoConstruct from "@/components/ui/LogoConstruct";
import { scrollTo } from "@/lib/scroll";
import { fitText } from "@/lib/utils";

type Fields = { name: string; email: string; phone: string; type: string; location: string; budget: string; message: string };
const empty: Fields = { name: "", email: "", phone: "", type: "", location: "", budget: "", message: "" };

function validate(f: Fields) {
  const e: Partial<Record<keyof Fields, string>> = {};
  if (f.name.trim().length < 2) e.name = "Please tell us your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (f.phone && !/^[+()\d\s-]{7,20}$/.test(f.phone.trim())) e.phone = "Please enter a valid contact number.";
  if (!f.type) e.type = "Please choose a project type.";
  if (f.message.trim().length < 10) e.message = "A few words about the project, please (10+ characters).";
  return e;
}

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const [f, setF] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Fields, boolean>>>({});

  const set = (k: keyof Fields) => (e: { target: { value: string } }) => {
    const next = { ...f, [k]: e.target.value };
    setF(next);
    if (touched[k]) setErrors(validate(next));
  };
  const blur = (k: keyof Fields) => () => { setTouched((t) => ({ ...t, [k]: true })); setErrors(validate(f)); };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validate(f);
    setErrors(errs);
    setTouched({ name: true, email: true, phone: true, type: true, message: true });
    if (Object.keys(errs).length) {
      const first = root.current?.querySelector<HTMLElement>(`[name="${Object.keys(errs)[0]}"]`);
      first?.focus();
      return;
    }
    const whatsappNumber = contact.whatsappNumber;

    const enquiry = [
      "Hello AurAtects,",
      "",
      "I would like to enquire about a project.",
      "",
      `Name: ${f.name.trim()}`,
      `Email: ${f.email.trim()}`,
      `Contact number: ${f.phone.trim() || "Not provided"}`,
      `Project location: ${f.location.trim() || "Not provided"}`,
      `Project type: ${f.type}`,
      `Estimated budget: ${f.budget || "Not provided"}`,
      "",
      "Project details:",
      f.message.trim(),
      "",
      "Kind regards,",
      f.name.trim(),
    ].join("\n");

    window.location.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(enquiry)}`;
  };

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const word = q(".ft__word--static")[0] as HTMLElement;
      const fit = () => window.innerWidth < 900 && word && fitText(word, 600);
      let layoutWidth = window.innerWidth;
      const onResize = () => {
        // Ignore visual-viewport-only resizes caused by mobile keyboard/chrome.
        if (window.innerWidth === layoutWidth) return;
        layoutWidth = window.innerWidth;
        fit();
      };
      fit();
      window.addEventListener("resize", onResize);
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const makeReplayable = (trigger: HTMLElement | undefined, anim: gsap.core.Animation, start = "top 80%") => {
          if (!trigger) return;
          ScrollTrigger.create({
            trigger,
            start,
            end: "bottom 10%",
            onEnter: () => anim.restart(),
            onEnterBack: () => anim.restart(),
          });
          ScrollTrigger.create({
            trigger,
            start: "top bottom",
            end: "bottom top",
            onLeave: () => {
              if (!root.current?.contains(document.activeElement)) anim.pause(0);
            },
            onLeaveBack: () => {
              if (!root.current?.contains(document.activeElement)) anim.pause(0);
            },
          });
        };

        const split = SplitText.create(q(".ct__headline")[0], { type: "lines, chars", linesClass: "ct__line", mask: "lines" });
        const headAnim = gsap.fromTo(
          split.chars,
          { yPercent: 110, rotate: 4 },
          { yPercent: 0, rotate: 0, duration: 1.1, stagger: 0.018, ease: "power4.out", paused: true }
        );
        makeReplayable(q(".ct__headline")[0] as HTMLElement | undefined, headAnim, "top 80%");

        const lc = q(".ct__logo")[0] as HTMLElement | undefined;
        if (lc && window.innerWidth > 767) {
          gsap.set(q(".ct__logo .lc__path"), { strokeDasharray: 1, strokeDashoffset: 1, opacity: 1 });
          gsap.set(q(".ct__logo .lc__img"), { clipPath: "inset(100% 0% 0% 0%)" });
          const logoTl = gsap
            .timeline({ paused: true })
            .to(q(".ct__logo .lc__path"), { strokeDashoffset: 0, duration: 1.6, stagger: 0.15, ease: "power2.inOut" })
            .to(q(".ct__logo .lc__img"), { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power4.inOut" }, "-=0.5")
            .to(q(".ct__logo .lc__path"), { opacity: 0.18, duration: 0.6 }, "-=0.4");
          makeReplayable(lc, logoTl, "top 80%");
          gsap.to(q(".ct__logo .lc__img"), { y: -6, duration: 3.5, ease: "sine.inOut", yoyo: true, repeat: -1 });
        }

        const formAnim = gsap.fromTo(
          q(".ct__field"),
          { autoAlpha: 0, y: window.innerWidth <= 767 ? 14 : 24 },
          { autoAlpha: 1, y: 0, duration: window.innerWidth <= 767 ? 0.55 : 0.8, stagger: 0.04, paused: true }
        );
        makeReplayable(q(".ct__form")[0] as HTMLElement | undefined, formAnim, "top 86%");

        const wordAnim = gsap.fromTo(
          q(".ft__word span"),
          { yPercent: 100 },
          { yPercent: 0, duration: 1.3, stagger: 0.04, ease: "power4.out", paused: true }
        );
        makeReplayable(q(".ft")[0] as HTMLElement | undefined, wordAnim, "top 92%");
      });
      return () => window.removeEventListener("resize", onResize);
    },
    { scope: root }
  );

  const field = (k: keyof Fields, label: string, el: React.ReactNode, wide = false, mobileFull = false) => (
    <div
      className={`ct__field${wide ? " ct__field--wide" : ""}${mobileFull ? " ct__field--m-full" : ""}`}
      data-invalid={!!(touched[k] && errors[k])}
    >
      <label htmlFor={`f-${k}`}>{label}</label>
      <div className="ct__control">
        {el}
        <span className="ct__focus-line" aria-hidden="true" />
      </div>
      <span className="ct__err" id={`e-${k}`} role="alert">{touched[k] && errors[k] ? errors[k] : ""}</span>
    </div>
  );
  const common = (k: keyof Fields) => ({
    id: `f-${k}`, name: k, value: f[k], onChange: set(k), onBlur: blur(k),
    "aria-invalid": !!(touched[k] && errors[k]), "aria-describedby": `e-${k}`,
  });

  return (
    <section id="contact" ref={root} className="ct" data-theme="dark" data-chapter="contact">
      <p className="mono ct__chapter">07 — Contact</p>
      <h2 className="ct__headline">{contact.headline}</h2>

      <div className="ct__grid">
        <aside className="ct__aside">
          <div className="ct__logo"><LogoConstruct variant="symbol" /></div>
          <p className="ct__intro">{contact.intro}</p>
          <dl className="ct__details">
            <div><dt className="mono">Email</dt><dd><a href={`mailto:${contact.email}`}>{contact.email}</a></dd></div>
            <div><dt className="mono">Phone</dt><dd><a href={`tel:${contact.phone.replace(/\s/g, "")}`}>{contact.phone}</a></dd></div>
            <div><dt className="mono">Studio</dt><dd>{contact.address.map((a) => <span key={a} className="block">{a}</span>)}</dd></div>
            <div><dt className="mono">Hours</dt><dd>{contact.hours}</dd></div>
          </dl>
          <ul className="ct__socials">
            {contact.socials.map((s) => (
              <li key={s.label}><a href={s.href} target="_blank" rel="noreferrer">{s.label}<i>↗</i></a></li>
            ))}
          </ul>
        </aside>

        <form className="ct__form" onSubmit={submit} noValidate>
            <p className="ct__form-head mono" aria-hidden="true">Project Enquiry</p>
            {field("name", "Name *", <input {...common("name")} autoComplete="name" placeholder="Your full name" />, false, true)}
            {field("email", "Email *", <input {...common("email")} type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" />, false, true)}
            {field("phone", "Contact number", <input {...common("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 …" />)}
            {field("location", "Project location", <input {...common("location")} placeholder="City / site" />)}
            {field("type", "Project type *", (
              <select {...common("type")}>
                <option value="" disabled>Select a type</option>
                {contact.projectTypes.map((t) => <option key={t}>{t}</option>)}
              </select>
            ))}
            {field("budget", "Estimated budget", (
              <select {...common("budget")}>
                <option value="">Select a range</option>
                {contact.budgets.map((b) => <option key={b}>{b}</option>)}
              </select>
            ))}
            {field("message", "Message *", <textarea {...common("message")} rows={3} placeholder="Site, brief, timeline, anything we should know…" />, true, true)}
            <div className="ct__submit">
              <button type="submit" className="ct__btn" data-cursor="link">
                <span>Send enquiry</span>
                <i aria-hidden="true">→</i>
              </button>
            </div>
        </form>
      </div>

      <footer className="ft">
        <div className="ft__row">
          <p className="mono">© {new Date().getFullYear()} {site.name}. Sample content for demonstration.</p>
          <button className="mono ft__top" onClick={() => scrollTo(0)}>Back to top ↑</button>
        </div>
        <div className="ft__word-wrap">
          <p className="ft__word" aria-hidden="true">
            {site.wordmark.split("").map((c, i) => <span key={i}>{c}</span>)}
          </p>
        </div>
      </footer>
    </section>
  );
}
