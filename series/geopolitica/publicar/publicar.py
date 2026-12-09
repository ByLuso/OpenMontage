#!/usr/bin/env python3
"""Publica un vídeo del canal en YouTube Shorts y/o Instagram Reels con las APIs oficiales (gratis).

Uso (desde series/geopolitica/publicar/):
    python publicar.py ../videos/2026-12-10_tema                 # YouTube + Instagram
    python publicar.py ../videos/2026-12-10_tema --solo youtube
    python publicar.py ../videos/2026-12-10_tema --solo instagram
    python publicar.py ../videos/2026-12-10_tema --prueba         # comprueba todo sin subir nada
    python publicar.py --login-youtube                            # solo autoriza YouTube (1.ª vez)
    python publicar.py --renovar-token-ig                         # alarga el token de Instagram

La carpeta del vídeo debe tener final.mp4 y publicacion.json (ver ejemplo_publicacion.json).
Las claves van en credenciales/ (ver CONFIGURAR.md). El resultado se anota en publicado.json.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import sys
import time
from pathlib import Path

AQUI = Path(__file__).resolve().parent
CRED = AQUI / "credenciales"
YT_SECRET = CRED / "client_secret.json"
YT_TOKEN = CRED / "youtube.token.json"
YT_SCOPES = ["https://www.googleapis.com/auth/youtube.upload",
             "https://www.googleapis.com/auth/youtube.readonly"]


# ----------------------------------------------------------------- utilidades
def log(msg: str) -> None:
    print(f"[{dt.datetime.now():%H:%M:%S}] {msg}", flush=True)


def cargar_env() -> None:
    try:
        from dotenv import load_dotenv
    except ImportError:
        sys.exit("Falta python-dotenv. Ejecuta: pip install -r requirements.txt")
    load_dotenv(CRED / ".env")


def leer_publicacion(carpeta: Path) -> dict:
    video = carpeta / "final.mp4"
    meta = carpeta / "publicacion.json"
    if not video.is_file():
        sys.exit(f"No encuentro {video}")
    if not meta.is_file():
        sys.exit(f"No encuentro {meta} (copia ejemplo_publicacion.json y rellénalo)")
    datos = json.loads(meta.read_text(encoding="utf-8"))
    for campo in ("titulo", "descripcion"):
        if not datos.get(campo):
            sys.exit(f"publicacion.json: falta '{campo}'")
    if len(datos["titulo"]) > 100:
        sys.exit("publicacion.json: el título de YouTube no puede pasar de 100 caracteres")
    datos["_video"] = video
    return datos


def hashtags_texto(datos: dict) -> str:
    tags = [t if t.startswith("#") else f"#{t}" for t in datos.get("hashtags", [])]
    return " ".join(tags)


def anotar(carpeta: Path, plataforma: str, resultado: dict) -> None:
    f = carpeta / "publicado.json"
    hist = json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {}
    resultado["fecha"] = dt.datetime.now().isoformat(timespec="seconds")
    hist[plataforma] = resultado
    f.write_text(json.dumps(hist, ensure_ascii=False, indent=2), encoding="utf-8")


def ya_publicado(carpeta: Path, plataforma: str) -> dict | None:
    f = carpeta / "publicado.json"
    if f.is_file():
        return json.loads(f.read_text(encoding="utf-8")).get(plataforma)
    return None


# ----------------------------------------------------------------- YouTube
def youtube_servicio():
    try:
        from google.auth.transport.requests import Request
        from google.oauth2.credentials import Credentials
        from google_auth_oauthlib.flow import InstalledAppFlow
        from googleapiclient.discovery import build
    except ImportError:
        sys.exit("Faltan librerías de Google. Ejecuta: pip install -r requirements.txt")

    creds = None
    if YT_TOKEN.is_file():
        creds = Credentials.from_authorized_user_file(str(YT_TOKEN), YT_SCOPES)
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            if not YT_SECRET.is_file():
                sys.exit(f"Falta {YT_SECRET}. Mira CONFIGURAR.md, paso YouTube.")
            flow = InstalledAppFlow.from_client_secrets_file(str(YT_SECRET), YT_SCOPES)
            log("Se abre el navegador para autorizar tu canal de YouTube…")
            creds = flow.run_local_server(port=0, prompt="consent")
        CRED.mkdir(exist_ok=True)
        YT_TOKEN.write_text(creds.to_json(), encoding="utf-8")
    return build("youtube", "v3", credentials=creds, cache_discovery=False)


def youtube_publicar(carpeta: Path, datos: dict, prueba: bool) -> None:
    from googleapiclient.errors import HttpError
    from googleapiclient.http import MediaFileUpload

    yt = youtube_servicio()
    canal = yt.channels().list(part="snippet", mine=True).execute()
    nombre = canal["items"][0]["snippet"]["title"] if canal.get("items") else "?"
    log(f"YouTube: conectado al canal «{nombre}»")

    cfg = datos.get("youtube", {})
    titulo = datos["titulo"]
    if "#shorts" not in titulo.lower() and cfg.get("anadir_shorts_al_titulo", False):
        titulo = (titulo + " #Shorts")[:100]
    descripcion = f"{datos['descripcion']}\n\n{hashtags_texto(datos)}"
    if datos.get("fuentes"):
        descripcion += "\n\nFuentes:\n" + "\n".join(f"- {u}" for u in datos["fuentes"])
    cuerpo = {
        "snippet": {
            "title": titulo,
            "description": descripcion[:5000],
            "tags": [t.lstrip("#") for t in datos.get("hashtags", [])] + cfg.get("etiquetas", []),
            "categoryId": str(cfg.get("categoria", 25)),  # 25 = Noticias y política; 27 = Educación
            "defaultLanguage": "es",
            "defaultAudioLanguage": "es-ES",
        },
        "status": {
            "privacyStatus": cfg.get("privacidad", "public"),
            "selfDeclaredMadeForKids": False,
            # Contenido alterado o sintético (ilustraciones IA): YouTube pide declararlo.
            "containsSyntheticMedia": bool(datos.get("contiene_ia", True)),
        },
    }
    if cfg.get("programar"):  # ISO 8601 UTC, p. ej. 2026-12-10T18:00:00Z (requiere privacidad private)
        cuerpo["status"]["privacyStatus"] = "private"
        cuerpo["status"]["publishAt"] = cfg["programar"]

    if prueba:
        log("YouTube (prueba): se subiría con estos datos:")
        print(json.dumps(cuerpo, ensure_ascii=False, indent=2))
        return

    media = MediaFileUpload(str(datos["_video"]), mimetype="video/mp4",
                            chunksize=8 * 1024 * 1024, resumable=True)
    req = yt.videos().insert(part="snippet,status", body=cuerpo, media_body=media)
    respuesta, intentos = None, 0
    while respuesta is None:
        try:
            estado, respuesta = req.next_chunk()
            if estado:
                log(f"YouTube: subido {int(estado.progress() * 100)} %")
        except HttpError as e:
            if e.resp.status in (500, 502, 503, 504) and intentos < 5:
                intentos += 1
                time.sleep(2 ** intentos)
                continue
            raise
    vid = respuesta["id"]
    url = f"https://youtube.com/shorts/{vid}"
    estado = respuesta.get("status", {}).get("privacyStatus")
    log(f"YouTube: publicado → {url} (privacidad: {estado})")
    if estado == "private" and cfg.get("privacidad", "public") == "public":
        log("  Aviso: YouTube lo ha dejado en PRIVADO. Es lo normal hasta que Google apruebe tu "
            "proyecto (auditoría gratuita, ver CONFIGURAR.md). Puedes pasarlo a público a mano en YouTube Studio.")

    portada = carpeta / "portada.png"
    if portada.is_file() and cfg.get("subir_portada", True):
        try:
            yt.thumbnails().set(videoId=vid, media_body=MediaFileUpload(str(portada))).execute()
            log("YouTube: portada subida")
        except HttpError as e:
            log(f"YouTube: no se pudo subir la portada ({e.resp.status}). En Shorts a veces no se permite; no pasa nada.")
    anotar(carpeta, "youtube", {"id": vid, "url": url, "privacidad": estado})


# ----------------------------------------------------------------- Instagram
def ig_cfg() -> tuple[str, str, str]:
    token = os.environ.get("IG_ACCESS_TOKEN", "").strip()
    user = os.environ.get("IG_USER_ID", "").strip()
    if not token or not user:
        sys.exit("Faltan IG_ACCESS_TOKEN o IG_USER_ID en credenciales/.env. Mira CONFIGURAR.md, paso Instagram.")
    host = os.environ.get("IG_GRAPH_HOST", "graph.facebook.com").strip()
    ver = os.environ.get("IG_API_VERSION", "v23.0").strip()
    return token, user, f"https://{host}/{ver}"


def ig_check(r) -> dict:
    try:
        j = r.json()
    except ValueError:
        j = {"raw": r.text}
    if r.status_code >= 400 or "error" in j:
        sys.exit(f"Instagram respondió con error {r.status_code}: {json.dumps(j, ensure_ascii=False)}")
    return j


def instagram_publicar(carpeta: Path, datos: dict, prueba: bool) -> None:
    import requests

    token, user, base = ig_cfg()
    yo = ig_check(requests.get(f"{base}/{user}", params={"fields": "username", "access_token": token}, timeout=30))
    log(f"Instagram: conectado a @{yo.get('username', '?')}")

    cfg = datos.get("instagram", {})
    caption = f"{datos.get('texto_corto') or datos['descripcion']}\n\n{hashtags_texto(datos)}"[:2200]
    if prueba:
        log("Instagram (prueba): se subiría con este texto:")
        print(caption)
        return

    video: Path = datos["_video"]
    tam = video.stat().st_size

    # 1) Crear el contenedor del Reel con subida directa (resumable).
    params = {"media_type": "REELS", "upload_type": "resumable", "caption": caption,
              "share_to_feed": "true" if cfg.get("compartir_en_feed", True) else "false",
              "access_token": token}
    if cfg.get("segundo_portada") is not None:
        params["thumb_offset"] = int(float(cfg["segundo_portada"]) * 1000)
    cont = ig_check(requests.post(f"{base}/{user}/media", data=params, timeout=60))
    cid, uri = cont["id"], cont.get("uri") or f"https://rupload.facebook.com/ig-api-upload/{base.rsplit('/', 1)[1]}/{cont['id']}"
    log(f"Instagram: contenedor {cid} creado, subiendo {tam / 1e6:.1f} MB…")

    # 2) Subir el archivo local.
    with open(video, "rb") as fh:
        r = requests.post(uri, data=fh, timeout=600, headers={
            "Authorization": f"OAuth {token}", "offset": "0", "file_size": str(tam)})
    ig_check(r)

    # 3) Esperar a que Instagram procese el vídeo.
    for _ in range(60):
        st = ig_check(requests.get(f"{base}/{cid}", params={"fields": "status_code,status", "access_token": token}, timeout=30))
        codigo = st.get("status_code")
        if codigo == "FINISHED":
            break
        if codigo in ("ERROR", "EXPIRED"):
            sys.exit(f"Instagram no pudo procesar el vídeo: {st}")
        log(f"Instagram: procesando ({codigo})…")
        time.sleep(10)
    else:
        sys.exit("Instagram tarda demasiado en procesar el vídeo; vuelve a intentarlo más tarde.")

    # 4) Publicar.
    pub = ig_check(requests.post(f"{base}/{user}/media_publish",
                                 data={"creation_id": cid, "access_token": token}, timeout=60))
    mid = pub["id"]
    info = ig_check(requests.get(f"{base}/{mid}", params={"fields": "permalink", "access_token": token}, timeout=30))
    url = info.get("permalink", "")
    log(f"Instagram: publicado → {url}")
    anotar(carpeta, "instagram", {"id": mid, "url": url})


def instagram_renovar_token() -> None:
    """Alarga el token de Instagram otros 60 días (hazlo antes de que caduque)."""
    import requests

    token = os.environ.get("IG_ACCESS_TOKEN", "").strip()
    host = os.environ.get("IG_GRAPH_HOST", "graph.facebook.com").strip()
    if host == "graph.instagram.com":
        r = requests.get("https://graph.instagram.com/refresh_access_token",
                         params={"grant_type": "ig_refresh_token", "access_token": token}, timeout=30)
    else:
        app_id, secret = os.environ.get("META_APP_ID"), os.environ.get("META_APP_SECRET")
        if not app_id or not secret:
            sys.exit("Para renovar con graph.facebook.com añade META_APP_ID y META_APP_SECRET a credenciales/.env")
        ver = os.environ.get("IG_API_VERSION", "v23.0")
        r = requests.get(f"https://graph.facebook.com/{ver}/oauth/access_token", params={
            "grant_type": "fb_exchange_token", "client_id": app_id,
            "client_secret": secret, "fb_exchange_token": token}, timeout=30)
    nuevo = ig_check(r)["access_token"]
    env = CRED / ".env"
    lineas = [f"IG_ACCESS_TOKEN={nuevo}" if l.startswith("IG_ACCESS_TOKEN=") else l
              for l in env.read_text(encoding="utf-8").splitlines()]
    env.write_text("\n".join(lineas) + "\n", encoding="utf-8")
    log("Token de Instagram renovado y guardado en credenciales/.env")


# ----------------------------------------------------------------- main
def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("carpeta", nargs="?", help="carpeta del vídeo (videos/AAAA-MM-DD_tema)")
    ap.add_argument("--solo", choices=["youtube", "instagram"])
    ap.add_argument("--prueba", action="store_true", help="comprueba credenciales y datos sin subir nada")
    ap.add_argument("--forzar", action="store_true", help="vuelve a subir aunque ya conste como publicado")
    ap.add_argument("--login-youtube", action="store_true")
    ap.add_argument("--renovar-token-ig", action="store_true")
    a = ap.parse_args()
    cargar_env()

    if a.login_youtube:
        youtube_servicio()
        log("YouTube autorizado. Token guardado en credenciales/.")
        return
    if a.renovar_token_ig:
        instagram_renovar_token()
        return
    if not a.carpeta:
        ap.error("indica la carpeta del vídeo")

    carpeta = Path(a.carpeta).resolve()
    datos = leer_publicacion(carpeta)
    plataformas = [a.solo] if a.solo else ["youtube", "instagram"]
    fallos = []
    for p in plataformas:
        previo = ya_publicado(carpeta, p)
        if previo and not a.forzar and not a.prueba:
            log(f"{p}: ya publicado ({previo.get('url')}). Usa --forzar para repetir.")
            continue
        try:
            (youtube_publicar if p == "youtube" else instagram_publicar)(carpeta, datos, a.prueba)
        except SystemExit as e:
            log(f"{p}: {e}")
            fallos.append(p)
        except Exception as e:  # noqa: BLE001 — que un fallo no impida la otra plataforma
            log(f"{p}: error inesperado: {e!r}")
            fallos.append(p)
    if fallos:
        sys.exit(f"Terminado con fallos en: {', '.join(fallos)}")
    log("Listo.")


if __name__ == "__main__":
    main()
