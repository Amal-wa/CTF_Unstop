import React from "react";
import { Composition } from "remotion";
import { FPS, H, SCENES, W } from "./lib";
import { Main, OneScene } from "./Main";
import { loadFonts } from "./fonts";
import { ThumbShark } from "./Thumb";
import { ThumbConeLayer } from "./ThumbCone";
import { TestA, TestB, TestC } from "./Test";
import { Short, SHORTS, shortFrames } from "./Short";

loadFonts();
const total = Math.ceil(SCENES[SCENES.length - 1].end * FPS);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Main" component={Main} durationInFrames={total} fps={FPS} width={W} height={H} />
    {Object.entries(SHORTS).map(([id, p]) => (
      <Composition key={id} id={id} component={Short} defaultProps={p} durationInFrames={shortFrames(p)} fps={FPS} width={1080} height={1920} />
    ))}
    {[["TestA", TestA], ["TestB", TestB], ["TestC", TestC]].map(([id, c]) => (
      <Composition key={id as string} id={id as string} component={c as React.FC} durationInFrames={60} fps={FPS} width={W} height={H} />
    ))}
    <Composition id="ThumbShell" component={ThumbConeLayer} defaultProps={{ layer: "shell" as const }} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="ThumbHand" component={ThumbConeLayer} defaultProps={{ layer: "hand" as const }} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="ThumbShark" component={ThumbShark} durationInFrames={1} fps={FPS} width={1280} height={720} />
    {SCENES.map((s) => (
      <Composition key={s.id} id={s.id} component={OneScene} defaultProps={{ id: s.id }} durationInFrames={Math.ceil((s.end - s.start) * FPS)} fps={FPS} width={W} height={H} />
    ))}
  </>
);
