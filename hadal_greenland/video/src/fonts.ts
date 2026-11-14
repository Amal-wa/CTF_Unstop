import { continueRender, delayRender, staticFile } from "remotion";

const FACES: [string, string, string][] = [
  ["Archivo Black", "fonts/ArchivoBlack-Regular.ttf", "400"],
  ["Cairo", "fonts/Cairo.ttf", "200 1000"],
  ["Tajawal", "fonts/Tajawal-Bold.ttf", "700"],
  ["Tajawal", "fonts/Tajawal-Black.ttf", "900"],
  ["Poppins", "fonts/Poppins-SemiBold.ttf", "600"],
  ["Poppins", "fonts/Poppins-Bold.ttf", "700"],
  ["Noto Sans Math", "fonts/NotoSansMath-Regular.ttf", "400"],
  ["Old Standard TT", "fonts/OldStandard-Bold.ttf", "700"],
];

let started = false;
export const loadFonts = () => {
  if (started || typeof document === "undefined") return;
  started = true;
  const h = delayRender("fonts");
  Promise.all(
    FACES.map(([fam, url, weight]) => {
      const f = new FontFace(fam, `url(${staticFile(url)})`, { weight });
      return f.load().then((ff) => document.fonts.add(ff));
    }),
  )
    .then(() => continueRender(h))
    .catch((e) => {
      console.error(e);
      continueRender(h);
    });
};
