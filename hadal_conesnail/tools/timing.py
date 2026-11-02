"""Match scene CUEs (in order) to word timestamps -> scene start/end table."""
import json, re, sys, difflib
CUES = ["Picture this","You've done your homework","Then something bumps your leg","You can't see it","But it can tell",
"When most people think","But the bull shark","And it can leave","So let's talk about","First, the body",
"That's where the name comes from","And then there's the bite","For the biggest bull shark","And here's the strange part","One idea",
"Which raises the obvious question","Shallow coasts","For almost every shark","The bull shark has a workaround","In other words",
"And it uses that switch","In South America","In Central America","And in Australia","They lived in that lake",
"So it can follow rivers inland","Because it doesn't need to see","In murky water","Remember that bump","That bump was a question",
"And that's the real danger","Which brings us to","Most likely, yes","The first attacks happened on beaches","A local sea captain",
"Two days later","To be fair","So I know the question","You could swim away","You could stay perfectly still",
"You could fight","Or you could get out","That's the real answer","It's easy to look at all this","It's not hunting you",
"Now flip it around","One hundred million. Against","And there's one more thing","So that dark, quiet river","And today, those nurseries",
"We tell ourselves","But somewhere","If you ever feel a bump","Anyway, thanks for watching"]
NUM = {"one":"1","hundred":"100","million":"1000000"}
def norm(s):
    s = re.sub(r"[^a-z0-9']", "", s.lower().replace("’","'"))
    return NUM.get(s, s)
def cues_from_script(path, n=4):
    """first n words of each `[Sxx]` paragraph of the numbered script"""
    out = []
    for m in re.finditer(r"`\[S(\d\d)\]`\s*(.+)", open(path, encoding="utf-8").read()):
        out.append(" ".join(m.group(2).split()[:n]))
    return out

def main(words_path, out_path, script=None):
    global CUES
    if script: CUES = cues_from_script(script)
    W = json.load(open(words_path)); toks = [norm(w["w"]) for w in W]
    # whisper writes "100 million" as one or two tokens; expand cue numbers likewise
    pos, res, log = 0, [], []
    for i, cue in enumerate(CUES):
        c = [norm(x) for x in cue.split()]
        if c[:3] == ["1","100","1000000"]: c = ["100","million"] + c[3:]
        c = [x for x in c if x]
        best, bi = 0, None
        for j in range(pos, len(toks) - len(c) + 1):
            r = difflib.SequenceMatcher(None, c, toks[j:j+len(c)]).ratio()
            if r > best + 1e-9: best, bi = r, j
            if r == 1: break
        if best < 0.6: res.append(None); log.append(f"S{i+1:02d} MISSING cue '{cue}' (best {best:.2f})"); continue
        res.append(bi); pos = bi + len(c)
    starts = [0.0 if i == 0 else (W[j]["s"] - 0.15 if j is not None else None) for i, j in enumerate(res)]
    for i, s in enumerate(starts):  # interpolate missing
        if s is None:
            a = max(k for k in range(i) if starts[k] is not None); b = min(k for k in range(i+1, len(starts)) if starts[k] is not None)
            starts[i] = starts[a] + (starts[b]-starts[a])*(i-a)/(b-a)
    audio_end = W[-1]["e"]
    ends = starts[1:] + [max(audio_end + 1.0, starts[-1] + float(__import__("os").environ.get("MIN_LAST", "12")))]
    table = [{"id": f"S{i+1:02d}", "start": round(s,3), "end": round(e,3), "dur": round(e-s,3), "cueIndex": res[i]} for i,(s,e) in enumerate(zip(starts, ends))]
    json.dump({"scenes": table, "audioEnd": audio_end, "log": log}, open(out_path, "w"), indent=1)
    print(f"{'ID':4s} {'start':>8s} {'end':>8s} {'dur':>6s}  flag")
    for t in table:
        f = "SHORT<1.5" if t["dur"] < 1.5 else ("LONG>15" if t["dur"] > 15 else ("beat>7" if t["dur"] > 7 else ""))
        print(f"{t['id']:4s} {t['start']:8.2f} {t['end']:8.2f} {t['dur']:6.2f}  {f}")
    for l in log: print(l)
if __name__ == "__main__": main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None)
