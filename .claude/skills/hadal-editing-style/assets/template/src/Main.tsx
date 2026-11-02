import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { FPS, makeCtx, SceneContext, SCENES } from "./lib";
import { SCENE_MAP } from "./scenes";

const Placeholder: React.FC<{ id: string }> = ({ id }) => (
  <AbsoluteFill style={{ background: "#111", color: "#666", fontSize: 80, alignItems: "center", justifyContent: "center" }}>{id}</AbsoluteFill>
);

const SceneHost: React.FC<{ id: string }> = ({ id }) => {
  const sc = SCENES.find((s) => s.id === id)!;
  const Comp = SCENE_MAP[id];
  return (
    <SceneContext.Provider value={makeCtx(sc)}>
      <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>{Comp ? <Comp /> : <Placeholder id={id} />}</AbsoluteFill>
    </SceneContext.Provider>
  );
};

/** short cross-dissolve between scenes (user fix #4: no abrupt jumps); the outgoing scene keeps playing underneath */
const XFADE = Math.round(0.35 * FPS);
const FadeIn: React.FC<React.PropsWithChildren<{ on: boolean }>> = ({ on, children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: on ? Math.min(1, f / XFADE) : 1 }}>{children}</AbsoluteFill>;
};

export const Main: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {SCENES.map((s, i) => {
      const from = Math.round(s.start * FPS);
      const to = Math.round(s.end * FPS);
      const last = i === SCENES.length - 1;
      return (
        <Sequence key={s.id} from={from} durationInFrames={to - from + (last ? 0 : XFADE)} name={s.id}>
          <FadeIn on={i > 0}>
            <SceneHost id={s.id} />
          </FadeIn>
        </Sequence>
      );
    })}
  </AbsoluteFill>
);

export const OneScene: React.FC<{ id: string }> = ({ id }) => <SceneHost id={id} />;
