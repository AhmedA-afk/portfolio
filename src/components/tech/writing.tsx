"use client";

import { TitleBlock } from "./title-block";
import { OutlineWord } from "./outline-word";
import { Decode } from "@/components/decode";
import { useState } from "react";
import { tick } from "@/lib/sound";
import t from "./tech.module.css";
import w from "./writing.module.css";

// Writing, as a document register: numbered, dated, with a status. Published essays are on Medium;
// the drafts are the two "coming soon" posts from the old blog page, with his own titles and excerpts.
type Post = {
  id: string;
  date: string;
  title: string;
  status: "Published" | "In draft";
  href?: string;
  where: string;
  abstract: string;
  tags: string[];
};

const posts: Post[] = [
  {
    id: "002",
    date: "10 Jun 2026",
    title:
      "Context Is Commoditized: Tokens Are the Currency, Context Is the Gold.",
    status: "Published",
    href: "https://medium.com/@ahmedraza1ansari/context-is-commoditized-tokens-are-the-currency-context-is-the-gold-43f54dad7266",
    where: "Medium",
    abstract:
      "Context, not models or prompts, is the thing being bought and sold in AI. From Reuters’ carrier pigeons and the Bloomberg Terminal to the economics of tokens.",
    tags: ["Context engineering", "LLMs"],
  },
  {
    id: "001",
    date: "2 Aug 2023",
    title:
      "How can GenAI improve and reform the education sector (instead of ruining it.)",
    status: "Published",
    href: "https://medium.com/@ahmedraza1ansari/how-can-genai-improve-and-reform-the-education-sector-instead-of-ruining-it-763cdadb5c20",
    where: "Medium · 5 min",
    abstract:
      "Exploring the potential of generative AI in education: from the fear of cheating to personalised learning, operational efficiency and creative empowerment.",
    tags: ["Education", "GenAI"],
  },
  {
    id: "003",
    date: "—",
    title:
      "Understanding LLM Quantization: GGUF & The Future of Local Inference",
    status: "In draft",
    where: "Coming later",
    abstract:
      "How quantisation techniques like GGUF recalibrate weights to run large models on consumer hardware without significant accuracy loss.",
    tags: ["Local LLMs"],
  },
  {
    id: "004",
    date: "—",
    title: "Building Agentic Workflows with LangChain",
    status: "In draft",
    where: "Coming later",
    abstract:
      "Constructing agents that can reason, plan and carry out multi-step tasks.",
    tags: ["Agents"],
  },
];

export function Writing() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <section id="writing" className={w.section} aria-labelledby="writing-title">
      <div className={w.head}>
        <OutlineWord text="Writing" />
        <TitleBlock sheet={3} title="Writing" />
        <p className={t.label} data-reveal>
          <span>03</span> <Decode text="Writing" />
        </p>
        <h2 id="writing-title" className={w.title}>
          <span className={w.mask} data-reveal="line">
            <span>Essays</span>
          </span>
        </h2>
        <p className={w.sub} data-reveal>
          Long-form, on Medium. Two out, two in draft.
        </p>
      </div>

      <div className={w.register} role="table" aria-label="Essays">
        <div className={w.cols} role="row" aria-hidden="true">
          <span role="columnheader">No.</span>
          <span role="columnheader">Date</span>
          <span role="columnheader">Title</span>
          <span role="columnheader">Status</span>
        </div>

        {posts.map((p, i) => {
          const isOpen = open === p.id;
          const Tag = p.href ? "a" : "div";
          return (
            <Tag
              key={p.id}
              role="row"
              className={w.row}
              data-reveal
              data-open={isOpen}
              data-draft={p.status !== "Published"}
              style={{ "--r": i } as React.CSSProperties}
              {...(p.href
                ? { href: p.href, target: "_blank", rel: "noreferrer" }
                : { tabIndex: 0 })}
              onPointerEnter={() => {
                setOpen(p.id);
                tick(1.35);
              }}
              onPointerLeave={() => setOpen((o) => (o === p.id ? null : o))}
              onFocus={() => setOpen(p.id)}
              onBlur={() => setOpen((o) => (o === p.id ? null : o))}
            >
              <span role="cell" className={w.no}>
                {p.id}
              </span>
              <span role="cell" className={w.date}>
                {p.date}
              </span>
              <span role="cell" className={w.titleCell}>
                <span className={w.postTitle}>{p.title}</span>
                <span className={w.more}>
                  <span className={w.moreInner}>
                    <span className={w.abstract}>{p.abstract}</span>
                    <span className={w.tags}>
                      {p.tags.map((tg) => (
                        <span key={tg}>{tg}</span>
                      ))}
                      <span className={w.where}>{p.where}</span>
                    </span>
                  </span>
                </span>
              </span>
              <span role="cell" className={w.status}>
                <i aria-hidden="true" />
                {p.status}
                {p.href && (
                  <span className={w.arrow} aria-hidden="true">
                    ↗
                  </span>
                )}
              </span>
            </Tag>
          );
        })}
      </div>

      <p className={w.all} data-reveal>
        <a
          href="https://medium.com/@ahmedraza1ansari"
          target="_blank"
          rel="noreferrer"
        >
          All writing on Medium ↗
        </a>
      </p>
    </section>
  );
}
