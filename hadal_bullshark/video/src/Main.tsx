import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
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

export const Main: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {SCENES.map((s) => {
      const from = Math.round(s.start * FPS);
      const to = Math.round(s.end * FPS);
      return (
        <Sequence key={s.id} from={from} durationInFrames={to - from} name={s.id}>
          <SceneHost id={s.id} />
        </Sequence>
      );
    })}
  </AbsoluteFill>
);

export const OneScene: React.FC<{ id: string }> = ({ id }) => <SceneHost id={id} />;
