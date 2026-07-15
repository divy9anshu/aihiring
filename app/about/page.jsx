"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  Brain,
  Calendar,
  Check,
  CheckCircle2,
  Code2,
  ExternalLink,
  Globe,
  Layout,
  Link2,
  Loader2,
  Mail,
  MessageCircle,
  Send,
  Server,
} from "lucide-react";
import { apiFetch } from "@/lib/apiClient";

const fallbackProfile = {
  availability: "Open for new projects",
  email: "divy9anshu@gmail.com",
  headline: "Full Stack Developer & AI Builder",
  name: "Divyanshu",
  response_time: "Most inquiries get a response within 2 hours.",
  whatsapp: "+91 9334805955",
  whatsapp_url: "https://wa.me/919334805955",
  work_regions: ["UK", "USA", "Canada", "Worldwide"],
  years_experience: "3+",
};

const initialForm = {
  budget: "",
  email: "",
  message: "",
  name: "",
};

const projectCards = [
  {
    description:
      "Automated recruitment platform that screens candidates using AI, reducing hiring time by 60%. Built for a UK-based HR startup.",
    image: "https://picsum.photos/seed/ai-hiring-platform/800/450.jpg",
    stack: ["Next.js", "Node.js", "OpenAI", "PostgreSQL"],
    title: "AI Hiring Platform",
    type: "AI + Web App",
    year: "2024",
  },
  {
    description:
      "AI-powered video creation tool that generates short-form content from text prompts. Handles 10K+ monthly active users.",
    image: "https://picsum.photos/seed/video-creator-app/800/450.jpg",
    stack: ["React", "Express.js", "FFmpeg", "AWS S3"],
    title: "Video Creator App",
    type: "SaaS Platform",
    year: "2024",
  },
  {
    description:
      "Full-featured online store with Stripe payments, inventory management, and real-time order tracking. $50K+ in first-month sales.",
    image: "https://picsum.photos/seed/ecommerce-store-modern/800/450.jpg",
    stack: ["Next.js", "Stripe", "MongoDB", "Tailwind"],
    title: "E-commerce Store",
    type: "E-Commerce",
    year: "2023",
  },
  {
    description:
      "Intelligent chatbot with RAG capabilities that resolved 80% of support tickets automatically for a Canadian SaaS company.",
    image: "https://picsum.photos/seed/ai-chatbot-dashboard/800/450.jpg",
    stack: ["React", "LangChain", "Pinecone", "FastAPI"],
    title: "AI Customer Support Bot",
    type: "AI + Dashboard",
    year: "2024",
  },
];

const skillGroups = [
  {
    accent: "violet",
    description: "Pixel-perfect, responsive interfaces",
    icon: Layout,
    items: [
      { label: "React / Next.js", level: 95 },
      { label: "TypeScript", level: 90 },
      { label: "Tailwind CSS", level: 95 },
      { label: "Framer Motion", level: 80 },
    ],
    title: "Frontend",
  },
  {
    accent: "indigo",
    description: "Scalable APIs & services",
    icon: Server,
    items: [
      { label: "Node.js / Express", level: 92 },
      { label: "PostgreSQL / MongoDB", level: 88 },
      { label: "REST / GraphQL APIs", level: 90 },
      { label: "AWS / Vercel", level: 85 },
    ],
    title: "Backend",
  },
  {
    accent: "emerald",
    description: "Intelligent, AI-powered features",
    icon: Brain,
    items: [
      { label: "OpenAI / GPT APIs", level: 90 },
      { label: "LangChain / RAG", level: 85 },
      { label: "Pinecone / Vector DB", level: 80 },
      { label: "n8n / Zapier", level: 88 },
    ],
    title: "AI & Automation",
  },
];

const processSteps = [
  {
    description:
      "We discuss your goals, audience, and what success looks like.",
    step: "01",
    title: "Discovery",
  },
  {
    description:
      "I create a clear roadmap with timelines, tech choices, and milestones.",
    step: "02",
    title: "Planning",
  },
  {
    description:
      "Clean code, weekly updates, and a shared preview link you can test.",
    step: "03",
    title: "Build",
  },
  {
    description:
      "Deployed, tested, and live. Plus 30 days of free bug fixes.",
    step: "04",
    title: "Launch",
  },
];

const aboutHighlights = [
  "Clean, maintainable code",
  "On-time delivery",
  "Direct communication",
  "Post-launch support",
];

const budgetOptions = [
  { label: "Select your budget range", value: "" },
  { label: "$1,000 - $3,000", value: "1k-3k" },
  { label: "$3,000 - $5,000", value: "3k-5k" },
  { label: "$5,000 - $10,000", value: "5k-10k" },
  { label: "$10,000+", value: "10k+" },
];

function accentClasses(accent) {
  if (accent === "indigo") {
    return "bg-indigo-500/10 border-indigo-500/20 text-indigo-400";
  }

  if (accent === "emerald") {
    return "bg-emerald-500/10 border-emerald-500/20 text-emerald-400";
  }

  return "bg-violet-500/10 border-violet-500/20 text-violet-400";
}

export default function AboutPage() {
  const [form, setForm] = useState(initialForm);
  const [profile, setProfile] = useState(fallbackProfile);
  const [saving, setSaving] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [showWhatsapp, setShowWhatsapp] = useState(false);
  const [toast, setToast] = useState({
    message: "",
    type: "success",
  });

  const socialLinks = useMemo(
    () => [
      { href: "#contact", icon: Link2, label: "GitHub" },
      { href: "#contact", icon: Link2, label: "LinkedIn" },
      {
        href: profile.whatsapp_url || fallbackProfile.whatsapp_url,
        icon: Globe,
        label: "Contact",
      },
    ],
    [profile.whatsapp_url]
  );

  useEffect(() => {
    let active = true;

    document.title = "Divyanshu Portfolio - Full Stack Developer & AI Builder";

    apiFetch("/api/about/profile")
      .then((response) => {
        if (!active || !response?.profile) {
          return;
        }

        setProfile((current) => ({
          ...current,
          ...response.profile,
        }));
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setShowWhatsapp(window.scrollY > 300);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add("visible");

          const skillBars = entry.target.querySelectorAll(".skill-bar-fill");
          skillBars.forEach((bar) => {
            const width = bar.getAttribute("data-width");
            window.setTimeout(() => {
              bar.style.width = `${width || 0}%`;
            }, 300);
          });
        });
      },
      {
        rootMargin: "0px 0px -50px 0px",
        threshold: 0.1,
      }
    );

    const elements = document.querySelectorAll(".fade-up, .fade-in");
    elements.forEach((element) => observer.observe(element));

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!showToast) {
      return undefined;
    }

    const timeout = window.setTimeout(() => {
      setShowToast(false);
    }, 4000);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [showToast]);

  const setToastState = (message, type = "success") => {
    setToast({ message, type });
    setShowToast(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name || !form.email || !form.message) {
      setToastState("Please fill all fields", "error");
      return;
    }

    setSaving(true);

    try {
      const response = await apiFetch("/api/about/contact", {
        body: JSON.stringify({
          ...form,
          sourcePage: "/about",
        }),
        method: "POST",
      });

      setToastState(
        response?.message || "Message sent successfully. I will get back to you soon.",
        "success"
      );
      setForm(initialForm);
    } catch (error) {
      setToastState(
        error instanceof Error
          ? error.message
          : "Failed to send message. Please try again.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleProjectClick = (projectTitle, detailType) => {
    const message =
      detailType === "demo"
        ? `${projectTitle} live demo is shared on request. Use the contact form below and I will send it to you.`
        : `${projectTitle} source details are available on request. Message me below and I will share them with you.`;

    setToastState(message, "success");
  };

  return (
    <main className="portfolio-page antialiased">
      <div
        className={`toast ${showToast ? "show" : ""} ${
          toast.type === "success" ? "toast-success" : "toast-error"
        }`}
      >
        <div className="flex items-center gap-3">
          {toast.type === "success" ? (
            <CheckCircle2 className="h-[18px] w-[18px]" />
          ) : (
            <AlertCircle className="h-[18px] w-[18px]" />
          )}
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      </div>

      <section
        id="hero"
        className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 pt-28"
      >
        <div
          className="pulse-glow absolute left-1/4 top-1/4 h-96 w-96 rounded-full opacity-20"
          style={{
            background:
              "radial-gradient(circle, rgba(139,92,246,0.3) 0%, transparent 70%)",
            filter: "blur(60px)",
          }}
        />
        <div
          className="pulse-glow absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full opacity-15"
          style={{
            animationDelay: "1.5s",
            background:
              "radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)",
            filter: "blur(60px)",
          }}
        />

        <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
          <div className="glass-panel fade-up mb-8 inline-flex items-center gap-2 rounded-full px-4 py-2">
            <span
              className="h-2 w-2 rounded-full bg-emerald-500"
              style={{ boxShadow: "0 0 8px rgba(16,185,129,0.6)" }}
            />
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Available for freelance
            </span>
          </div>

          <h1
            className="font-serif-display fade-up stagger-1 mb-6 text-4xl font-normal leading-none tracking-tight md:text-6xl lg:text-7xl"
          >
            I build <span className="accent-gradient italic">websites</span>
            <br />
            <span className="text-zinc-500">&amp;</span>{" "}
            <span className="accent-gradient italic">AI apps</span>
            <br />
            that <span className="gradient-text">convert</span>
          </h1>

          <p className="fade-up stagger-2 mx-auto mb-10 max-w-2xl text-base font-light leading-relaxed text-zinc-400 md:text-lg">
            Full Stack Developer specializing in React, Next.js, Node.js, and
            AI-powered solutions. Helping businesses in the UK, USA &amp; Canada
            turn ideas into revenue-generating products.
          </p>

          <div className="fade-up stagger-3 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a
              href="#contact"
              className="btn-primary inline-flex items-center gap-2 rounded-lg px-8 py-3.5 text-sm font-medium uppercase tracking-wider"
            >
              Hire Me
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#projects"
              className="btn-outline inline-flex items-center gap-2 rounded-lg px-8 py-3.5 text-sm font-medium uppercase tracking-wider"
            >
              View Projects
              <ArrowDown className="h-4 w-4" />
            </a>
          </div>

          <div className="fade-up stagger-4 mx-auto mt-16 grid max-w-md grid-cols-3 gap-8">
            <div>
              <div className="font-serif-display text-2xl text-white md:text-3xl">
                25+
              </div>
              <div className="mt-1 text-xs uppercase tracking-wider text-zinc-500">
                Projects
              </div>
            </div>
            <div>
              <div className="font-serif-display text-2xl text-white md:text-3xl">
                {profile.years_experience || fallbackProfile.years_experience}
              </div>
              <div className="mt-1 text-xs uppercase tracking-wider text-zinc-500">
                Years Exp
              </div>
            </div>
            <div>
              <div className="font-serif-display text-2xl text-white md:text-3xl">
                100%
              </div>
              <div className="mt-1 text-xs uppercase tracking-wider text-zinc-500">
                Satisfaction
              </div>
            </div>
          </div>
        </div>

        <div className="float absolute bottom-8 left-1/2 -translate-x-1/2">
          <div className="flex h-10 w-6 items-start justify-center rounded-full border border-zinc-700 p-2">
            <div className="scroll-dot h-2 w-1 rounded-full bg-zinc-500" />
          </div>
        </div>
      </section>

      <section id="projects" className="relative px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="fade-up mb-16 text-center">
            <span className="text-xs font-medium uppercase tracking-widest text-violet-400">
              Portfolio
            </span>
            <h2 className="font-serif-display mt-3 mb-4 text-3xl tracking-tight md:text-4xl">
              Featured Projects
            </h2>
            <p className="mx-auto max-w-xl font-light text-zinc-400">
              Real products built for real clients. Each project solved a specific
              business problem.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {projectCards.map((project, index) => (
              <div
                key={project.title}
                className={`fade-up glass-card overflow-hidden rounded-xl ${
                  index === 0
                    ? "stagger-1"
                    : index === 1
                      ? "stagger-2"
                      : index === 2
                        ? "stagger-3"
                        : "stagger-4"
                }`}
              >
                <div className="project-image aspect-video">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="h-full w-full object-cover opacity-80"
                  />
                </div>
                <div className="p-6 md:p-8">
                  <div className="mb-3 flex items-center gap-2">
                    <span className="text-xs font-medium uppercase tracking-wider text-violet-400">
                      {project.type}
                    </span>
                    <span className="h-1 w-1 rounded-full bg-zinc-600" />
                    <span className="text-xs text-zinc-500">{project.year}</span>
                  </div>
                  <h3 className="mb-2 text-lg font-medium tracking-tight">
                    {project.title}
                  </h3>
                  <p className="mb-4 text-sm font-light leading-relaxed text-zinc-400">
                    {project.description}
                  </p>
                  <div className="mb-5 flex flex-wrap gap-2">
                    {project.stack.map((item) => (
                      <span
                        key={item}
                        className="rounded border border-white/5 bg-white/5 px-2.5 py-1 text-xs text-zinc-400"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-4">
                    <a
                      href="#contact"
                      className="inline-flex items-center gap-1.5 text-sm text-zinc-400 transition-colors hover:text-white"
                      onClick={() => handleProjectClick(project.title, "demo")}
                    >
                      <ExternalLink className="h-[14px] w-[14px]" />
                      Live Demo
                    </a>
                    <a
                      href="#contact"
                      className="inline-flex items-center gap-1.5 text-sm text-zinc-400 transition-colors hover:text-white"
                      onClick={() => handleProjectClick(project.title, "source")}
                    >
                      <Link2 className="h-[14px] w-[14px]" />
                      Source
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="skills" className="relative px-6 py-24">
        <div className="absolute left-1/2 top-0 h-24 w-px -translate-x-1/2 bg-gradient-to-b from-transparent to-zinc-800" />

        <div className="mx-auto max-w-6xl">
          <div className="fade-up mb-16 text-center">
            <span className="text-xs font-medium uppercase tracking-widest text-violet-400">
              Expertise
            </span>
            <h2 className="font-serif-display mt-3 mb-4 text-3xl tracking-tight md:text-4xl">
              Tech Stack
            </h2>
            <p className="mx-auto max-w-xl font-light text-zinc-400">
              The tools I use to build fast, scalable, and intelligent
              applications.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {skillGroups.map((group, index) => {
              const Icon = group.icon;

              return (
                <div
                  key={group.title}
                  className={`fade-up glass-card rounded-xl p-6 md:p-8 ${
                    index === 0 ? "stagger-1" : index === 1 ? "stagger-2" : "stagger-3"
                  }`}
                >
                  <div
                    className={`mb-5 flex h-10 w-10 items-center justify-center rounded-lg border ${accentClasses(
                      group.accent
                    )}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mb-1 text-base font-medium tracking-tight">
                    {group.title}
                  </h3>
                  <p className="mb-6 text-xs text-zinc-500">{group.description}</p>
                  <div className="space-y-4">
                    {group.items.map((item) => (
                      <div key={item.label}>
                        <div className="mb-2 flex justify-between">
                          <span className="text-sm text-zinc-300">{item.label}</span>
                          <span className="text-xs text-zinc-500">{item.level}%</span>
                        </div>
                        <div className="skill-bar">
                          <div
                            className="skill-bar-fill"
                            data-width={item.level}
                            style={{ width: 0 }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="about" className="relative px-6 py-24">
        <div className="absolute left-1/2 top-0 h-24 w-px -translate-x-1/2 bg-gradient-to-b from-transparent to-zinc-800" />

        <div className="mx-auto max-w-5xl">
          <div className="grid items-center gap-12 md:grid-cols-5">
            <div className="fade-up md:col-span-2">
              <div className="relative">
                <div className="aspect-[3/4] overflow-hidden rounded-xl border border-white/8">
                  <img
                    src="/divyanshu.jpg"
                    alt="Developer portrait"
                    className="h-full w-full object-cover opacity-80"
                  />
                </div>
                <div className="glass-panel absolute -bottom-4 -right-4 rounded-lg px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Code2 className="h-4 w-4 text-violet-400" />
                    <span className="text-xs font-medium text-zinc-300">
                      {profile.years_experience || fallbackProfile.years_experience} Years
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-3">
              <div className="fade-up">
                <span className="text-xs font-medium uppercase tracking-widest text-violet-400">
                  About Me
                </span>
                <h2 className="font-serif-display mt-3 mb-6 text-3xl tracking-tight md:text-4xl">
                  Not just a coder.
                  <br />
                  <span className="text-zinc-500">A problem solver.</span>
                </h2>
              </div>

              <div className="fade-up stagger-1 mb-8 space-y-4 text-sm font-light leading-relaxed text-zinc-400">
                <p>
                  I&apos;m a Full Stack Developer who focuses on one thing:{" "}
                  <span className="text-zinc-200">
                    building products that generate real results
                  </span>
                  . Whether it&apos;s an e-commerce store that needs to sell, or an AI
                  tool that needs to save hours - I build it to work.
                </p>
                <p>
                  Over the last {profile.years_experience || fallbackProfile.years_experience},
                  I&apos;ve worked with startups and small businesses across the UK,
                  USA, and Canada. My approach is simple: understand the problem
                  first, then write clean code that solves it efficiently.
                </p>
                <p>
                  I don&apos;t just build what you ask for. I figure out what you
                  actually need, and I deliver that instead.
                </p>
              </div>

              <div className="fade-up stagger-2 mb-8 grid grid-cols-2 gap-4">
                {aboutHighlights.map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/10">
                      <Check className="h-[14px] w-[14px] text-emerald-400" />
                    </div>
                    <span className="text-sm text-zinc-300">{item}</span>
                  </div>
                ))}
              </div>

              <div className="fade-up stagger-3">
                <a
                  href="#contact"
                  className="btn-primary inline-flex items-center gap-2 rounded-lg px-6 py-3 text-xs font-medium uppercase tracking-wider"
                >
                  Let&apos;s Talk
                  <MessageCircle className="h-[14px] w-[14px]" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative px-6 py-24">
        <div className="absolute left-1/2 top-0 h-24 w-px -translate-x-1/2 bg-gradient-to-b from-transparent to-zinc-800" />

        <div className="mx-auto max-w-5xl">
          <div className="fade-up mb-16 text-center">
            <span className="text-xs font-medium uppercase tracking-widest text-violet-400">
              How I Work
            </span>
            <h2 className="font-serif-display mt-3 mb-4 text-3xl tracking-tight md:text-4xl">
              Simple Process
            </h2>
            <p className="mx-auto max-w-xl font-light text-zinc-400">
              No fluff. No unnecessary meetings. Just clear steps from idea to
              launch.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-4">
            {processSteps.map((step, index) => (
              <div
                key={step.step}
                className={`fade-up glass-card rounded-xl p-6 text-center ${
                  index === 0
                    ? "stagger-1"
                    : index === 1
                      ? "stagger-2"
                      : index === 2
                        ? "stagger-3"
                        : "stagger-4"
                }`}
              >
                <div className="font-serif-display accent-gradient mb-4 text-3xl">
                  {step.step}
                </div>
                <h3 className="mb-2 text-sm font-medium">{step.title}</h3>
                <p className="text-xs font-light leading-relaxed text-zinc-500">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="relative px-6 py-24">
        <div className="absolute left-1/2 top-0 h-24 w-px -translate-x-1/2 bg-gradient-to-b from-transparent to-zinc-800" />
        <div
          className="absolute bottom-0 left-1/2 h-[400px] w-[600px] -translate-x-1/2 rounded-full opacity-10"
          style={{
            background:
              "radial-gradient(circle, rgba(139,92,246,0.4) 0%, transparent 70%)",
            filter: "blur(80px)",
          }}
        />

        <div className="relative z-10 mx-auto max-w-4xl">
          <div className="fade-up mb-16 text-center">
            <span className="text-xs font-medium uppercase tracking-widest text-violet-400">
              Get In Touch
            </span>
            <h2 className="font-serif-display mt-3 mb-4 text-3xl tracking-tight md:text-4xl">
              Let&apos;s Build Something
            </h2>
            <p className="mx-auto max-w-xl font-light text-zinc-400">
              Have a project in mind? I&apos;d love to hear about it. Most inquiries
              get a response within 2 hours.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-5">
            <div className="space-y-6 md:col-span-2">
              <div className="fade-up stagger-1">
                <a
                  href={`mailto:${profile.email || fallbackProfile.email}`}
                  className="glass-card block rounded-xl p-5 group"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-violet-500/20 bg-violet-500/10 transition-colors group-hover:bg-violet-500/20">
                      <Mail className="h-[18px] w-[18px] text-violet-400" />
                    </div>
                    <div>
                      <div className="mb-0.5 text-xs text-zinc-500">Email</div>
                      <div className="text-sm text-zinc-300 transition-colors group-hover:text-white">
                        {profile.email || fallbackProfile.email}
                      </div>
                    </div>
                  </div>
                </a>
              </div>

              <div className="fade-up stagger-2">
                <a
                  href={profile.whatsapp_url || fallbackProfile.whatsapp_url}
                  target="_blank"
                  rel="noreferrer"
                  className="glass-card block rounded-xl p-5 group"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 transition-colors group-hover:bg-emerald-500/20">
                      <MessageCircle className="h-[18px] w-[18px] text-emerald-400" />
                    </div>
                    <div>
                      <div className="mb-0.5 text-xs text-zinc-500">WhatsApp</div>
                      <div className="text-sm text-zinc-300 transition-colors group-hover:text-white">
                        {profile.whatsapp || fallbackProfile.whatsapp}
                      </div>
                    </div>
                  </div>
                </a>
              </div>

              <div className="fade-up stagger-3">
                <div className="glass-card rounded-xl p-5">
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-indigo-500/20 bg-indigo-500/10">
                      <Calendar className="h-[18px] w-[18px] text-indigo-400" />
                    </div>
                    <div>
                      <div className="mb-0.5 text-xs text-zinc-500">
                        Availability
                      </div>
                      <div className="text-sm text-zinc-300">
                        {profile.availability || fallbackProfile.availability}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="fade-up stagger-4 flex items-center gap-3 pt-2">
                {socialLinks.map((item) => {
                  const Icon = item.icon;

                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      target={item.href.startsWith("http") ? "_blank" : undefined}
                      rel={item.href.startsWith("http") ? "noreferrer" : undefined}
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/8 text-zinc-500 transition-all hover:border-white/20 hover:text-white"
                      aria-label={item.label}
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            </div>

            <div className="fade-up stagger-2 md:col-span-3">
              <form
                id="contactForm"
                className="glass-card space-y-5 rounded-xl p-6 md:p-8"
                onSubmit={handleSubmit}
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-2 block text-xs uppercase tracking-wider text-zinc-500"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      placeholder="John Doe"
                      className="w-full rounded-lg border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-white placeholder-zinc-600 transition-all"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-2 block text-xs uppercase tracking-wider text-zinc-500"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                      placeholder="john@company.com"
                      className="w-full rounded-lg border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-white placeholder-zinc-600 transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="contact-budget"
                    className="mb-2 block text-xs uppercase tracking-wider text-zinc-500"
                  >
                    Budget
                  </label>
                  <select
                    id="contact-budget"
                    name="budget"
                    value={form.budget}
                    onChange={handleChange}
                    className="w-full cursor-pointer appearance-none rounded-lg border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-zinc-400 transition-all"
                    style={{
                      backgroundImage:
                        "url('data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%2371717a%22 stroke-width=%222%22><polyline points=%226 9 12 15 18 9%22/></svg>')",
                      backgroundPosition: "right 16px center",
                      backgroundRepeat: "no-repeat",
                    }}
                  >
                    {budgetOptions.map((option) => (
                      <option key={option.value || "default"} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-2 block text-xs uppercase tracking-wider text-zinc-500"
                  >
                    Project Details
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    required
                    rows={4}
                    placeholder="Tell me about your project, goals, and timeline..."
                    className="w-full resize-none rounded-lg border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-white placeholder-zinc-600 transition-all"
                  />
                </div>
                <button
                  type="submit"
                  id="submitBtn"
                  disabled={saving}
                  className="btn-primary flex w-full items-center justify-center gap-2 rounded-lg py-3.5 text-sm font-medium uppercase tracking-wider disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span id="btnText">Sending...</span>
                    </>
                  ) : (
                    <>
                      <span id="btnText">Send Message</span>
                      <Send className="h-[14px] w-[14px]" id="btnIcon" />
                    </>
                  )}
                </button>
                <p className="text-center text-xs text-zinc-600">
                  {profile.response_time || fallbackProfile.response_time}
                </p>
              </form>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/5 px-6 py-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-gradient-to-br from-violet-500 to-indigo-500">
              <span className="text-[10px] font-bold text-white">D</span>
            </div>
            <span className="text-xs text-zinc-500">
              &copy; {new Date().getFullYear()} {profile.name || fallbackProfile.name}. All rights reserved.
            </span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#projects" className="text-xs text-zinc-500 transition-colors hover:text-white">
              Projects
            </a>
            <a href="#skills" className="text-xs text-zinc-500 transition-colors hover:text-white">
              Skills
            </a>
            <a href="#about" className="text-xs text-zinc-500 transition-colors hover:text-white">
              About
            </a>
            <a href="#contact" className="text-xs text-zinc-500 transition-colors hover:text-white">
              Contact
            </a>
          </div>
        </div>
      </footer>

      <a
        href={profile.whatsapp_url || fallbackProfile.whatsapp_url}
        target="_blank"
        rel="noreferrer"
        id="whatsappBtn"
        className={`fixed bottom-6 left-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg transition-all hover:scale-110 ${
          showWhatsapp ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        style={{ boxShadow: "0 4px 20px rgba(16,185,129,0.4)" }}
        aria-label="Open WhatsApp"
      >
        <MessageCircle className="h-[22px] w-[22px]" />
      </a>

      <style jsx global>{`
        html {
          scroll-behavior: smooth;
        }

        .portfolio-page section[id] {
          scroll-margin-top: 96px;
        }

        body {
          background: #09090b;
          color: #ffffff;
        }

        .portfolio-page {
          background: #09090b;
          color: #ffffff;
        }

        .portfolio-page ::-webkit-scrollbar {
          width: 6px;
        }

        .portfolio-page ::-webkit-scrollbar-track {
          background: #09090b;
        }

        .portfolio-page ::-webkit-scrollbar-thumb {
          background: #27272a;
          border-radius: 3px;
        }

        .portfolio-page ::-webkit-scrollbar-thumb:hover {
          background: #3f3f46;
        }

        .glass-panel {
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.08);
        }

        .glass-card {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          transition: all 200ms ease;
        }

        .glass-card:hover {
          border-color: rgba(255, 255, 255, 0.2);
          transform: translateY(-4px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
        }

        .gradient-text {
          background: linear-gradient(135deg, #ffffff 0%, #a1a1aa 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .accent-gradient {
          background: linear-gradient(135deg, #8b5cf6, #6366f1);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .btn-primary {
          background: #ffffff;
          color: #000000;
          transition: all 150ms ease;
        }

        .btn-primary:hover {
          transform: scale(1.05);
          box-shadow: 0 0 20px rgba(255, 255, 255, 0.2);
        }

        .btn-outline {
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: #ffffff;
          transition: all 200ms ease;
        }

        .btn-outline:hover {
          background: #ffffff;
          color: #000000;
          border-color: #ffffff;
        }

        .fade-up {
          opacity: 0;
          transform: translateY(30px);
          transition: opacity 600ms ease, transform 600ms ease;
        }

        .fade-up.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .fade-in {
          opacity: 0;
          transition: opacity 800ms ease;
        }

        .fade-in.visible {
          opacity: 1;
        }

        .stagger-1 {
          transition-delay: 100ms;
        }

        .stagger-2 {
          transition-delay: 200ms;
        }

        .stagger-3 {
          transition-delay: 300ms;
        }

        .stagger-4 {
          transition-delay: 400ms;
        }

        .stagger-5 {
          transition-delay: 500ms;
        }

        .stagger-6 {
          transition-delay: 600ms;
        }

        .skill-bar {
          height: 4px;
          background: rgba(255, 255, 255, 0.08);
          border-radius: 2px;
          overflow: hidden;
        }

        .skill-bar-fill {
          height: 100%;
          background: linear-gradient(90deg, #8b5cf6, #6366f1);
          border-radius: 2px;
          width: 0;
          transition: width 1200ms ease;
        }

        .project-image {
          overflow: hidden;
        }

        .project-image img {
          transition: transform 500ms ease;
        }

        .glass-card:hover .project-image img {
          transform: scale(1.05);
        }

        .toast {
          position: fixed;
          bottom: 24px;
          right: 24px;
          padding: 16px 24px;
          border-radius: 8px;
          z-index: 100;
          transform: translateY(100px);
          opacity: 0;
          transition: all 300ms ease;
          pointer-events: none;
        }

        .toast.show {
          transform: translateY(0);
          opacity: 1;
        }

        .toast-success {
          background: rgba(34, 197, 94, 0.15);
          border: 1px solid rgba(34, 197, 94, 0.3);
          color: #22c55e;
        }

        .toast-error {
          background: rgba(239, 68, 68, 0.15);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #ef4444;
        }

        @keyframes float {
          0%,
          100% {
            transform: translateY(0px);
          }

          50% {
            transform: translateY(-10px);
          }
        }

        .float {
          animation: float 6s ease-in-out infinite;
        }

        @keyframes pulse-glow {
          0%,
          100% {
            opacity: 0.5;
          }

          50% {
            opacity: 1;
          }
        }

        .pulse-glow {
          animation: pulse-glow 3s ease-in-out infinite;
        }

        .portfolio-page input:focus,
        .portfolio-page textarea:focus,
        .portfolio-page select:focus {
          outline: none;
          border-color: rgba(139, 92, 246, 0.5);
          box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
        }

        @keyframes scroll-dot {
          0%,
          100% {
            transform: translateY(0);
            opacity: 1;
          }

          50% {
            transform: translateY(8px);
            opacity: 0.3;
          }
        }

        .scroll-dot {
          animation: scroll-dot 2s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          html {
            scroll-behavior: auto;
          }

          .fade-up,
          .fade-in,
          .float,
          .pulse-glow,
          .scroll-dot,
          .skill-bar-fill,
          .glass-card,
          .project-image img,
          .btn-primary,
          .btn-outline,
          .toast {
            animation: none !important;
            transition: none !important;
          }

          .fade-up,
          .fade-in {
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}</style>
    </main>
  );
}
