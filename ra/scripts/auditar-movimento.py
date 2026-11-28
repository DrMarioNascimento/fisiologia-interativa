#!/usr/bin/env python3
"""Auditoria de movimento da RA: todo ciclo publicado tem de MEXER, no iPhone (USDZ) e no Android (GLB).

Por que existe: em 28/11/2026 os corações chegaram parados a uma demonstração. O iPhone (AR Quick Look) só toca
animação por transformação ou por esqueleto — blend shape/morph não toca. Este script lê os arquivos publicados e
falha se algum ciclo não tiver movimento gravado. Uso: python ra/scripts/auditar-movimento.py   (precisa de usd-core)
"""
import glob, json, os, struct, sys, tempfile, zipfile
from pxr import Usd, UsdGeom, UsdSkel

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
EXTRAS_USDZ = ["biceps-braquial/modelo.usdz"] + [os.path.relpath(x, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")) for x in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "celula", "*", "*v[0-9]*.usdz")) + glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "celula", "*", "assets", "*.usdz")))]
EXTRAS_GLB = ["biceps-braquial/modelo.glb", "potencial-membrana/impulso-nervoso.glb"]


def glb_info(caminho):
    b = open(caminho, "rb").read()
    n = struct.unpack("<I", b[12:16])[0]
    j = json.loads(b[20:20 + n])
    anims = j.get("animations", [])
    return {"animacoes": len(anims), "canais": sum(len(a["channels"]) for a in anims)}


def usdz_info(caminho):
    d = tempfile.mkdtemp()
    with zipfile.ZipFile(caminho) as z:
        z.extractall(d)
        raiz = next(n for n in z.namelist() if n.endswith((".usd", ".usda", ".usdc")))
    st = Usd.Stage.Open(os.path.join(d, raiz))
    esqueleto = xf = juntas = 0
    for p in st.Traverse():
        if p.IsA(UsdSkel.Animation):
            a = UsdSkel.Animation(p)
            if max(a.GetTranslationsAttr().GetNumTimeSamples(), a.GetRotationsAttr().GetNumTimeSamples()) > 1:
                esqueleto += 1
            juntas = max(juntas, len(a.GetJointsAttr().Get() or []))
        if p.IsA(UsdGeom.Xformable) and any(op.GetAttr().GetNumTimeSamples() > 1 for op in UsdGeom.Xformable(p).GetOrderedXformOps()):
            xf += 1
    return {"esqueletoAnimado": esqueleto, "transformacaoAnimada": xf, "maxJuntas": juntas,
            "fim": st.GetEndTimeCode(), "tcps": st.GetTimeCodesPerSecond()}


def main():
    falhas, avisos = [], []
    usdz = sorted(glob.glob(os.path.join(RAIZ, "*/ciclos/*.usdz"))) + [os.path.join(RAIZ, p) for p in EXTRAS_USDZ]
    glbs = sorted(glob.glob(os.path.join(RAIZ, "*/ciclos/*.glb"))) + [os.path.join(RAIZ, p) for p in EXTRAS_GLB]
    for c in usdz:
        r, rel = usdz_info(c), os.path.relpath(c, RAIZ)
        mov = r["esqueletoAnimado"] + r["transformacaoAnimada"]
        print(f"USDZ {rel}: {r}")
        if mov == 0: falhas.append(f"{rel}: iPhone sem movimento gravado (nem esqueleto nem transformação)")
        if r["fim"] <= 0: falhas.append(f"{rel}: sem linha do tempo")
        if r["maxJuntas"] > 65: falhas.append(f"{rel}: {r['maxJuntas']} articulações por peça (o Quick Look já deixou de tocar com 128)")
    for c in glbs:
        r, rel = glb_info(c), os.path.relpath(c, RAIZ)
        print(f"GLB  {rel}: {r}")
        if r["animacoes"] == 0 or r["canais"] == 0: falhas.append(f"{rel}: GLB sem animação")
    print(f"\n{len(usdz)} USDZ e {len(glbs)} GLB conferidos.")
    for f in falhas: print("FALHA:", f)
    print("RESULTADO:", "tudo se move" if not falhas else f"{len(falhas)} falha(s)")
    sys.exit(1 if falhas else 0)


if __name__ == "__main__":
    main()
