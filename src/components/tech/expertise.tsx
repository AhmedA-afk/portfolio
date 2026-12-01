"use client";

import { AgentStack } from "./agent-stack";
import { TitleBlock } from "./title-block";
import { OutlineWord } from "./outline-word";
import { Decode } from "@/components/decode";
import x from "./expertise.module.css";
import t from "./tech.module.css";

/** How I build agents, as an exploded view of the stack. */
export function Expertise() {
  return (
    <section
      id="expertise"
      className={x.section}
      aria-labelledby="expertise-title"
    >
      <div className={x.head}>
        <OutlineWord text="Expertise" />
        <TitleBlock sheet={4} title="Expertise" />
        <p className={t.label} data-reveal>
          <span>04</span> <Decode text="Expertise" />
        </p>
        <h2 id="expertise-title" className={x.title}>
          <span className={x.mask} data-reveal="line">
            <span>The agent stack</span>
          </span>
        </h2>
        <p className={x.sub} data-reveal>
          How I build agents, drawn as an exploded view. Pick a layer to lift
          it out and see where it shows up in my work.
        </p>
      </div>

      {/* ------------------------------------------------ the agent stack */}
      <AgentStack />
    </section>
  );
}
