import React from "react";
import { Composition } from "remotion";
import { FPS, H, SCENES, W } from "./lib";
import { Main, OneScene } from "./Main";
import { loadFonts } from "./fonts";
import { ThumbShark } from "./Thumb";

loadFonts();
const total = Math.ceil(SCENES[SCENES.length - 1].end * FPS);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Main" component={Main} durationInFrames={total} fps={FPS} width={W} height={H} />
    <Composition id="ThumbShark" component={ThumbShark} durationInFrames={1} fps={FPS} width={1280} height={720} />
    {SCENES.map((s) => (
      <Composition key={s.id} id={s.id} component={OneScene} defaultProps={{ id: s.id }} durationInFrames={Math.ceil((s.end - s.start) * FPS)} fps={FPS} width={W} height={H} />
    ))}
  </>
);
