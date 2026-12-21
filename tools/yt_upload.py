#!/usr/bin/env python3
"""Upload a delivered short to YouTube (YouTube Data API v3).

    npm run yt -- <folder-or-slug> [--public | --private | --unlisted | --at 2026-12-21T18:00]
    npm run yt -- --login        one-time sign-in (opens the browser)
    npm run yt -- --check        show which channel the saved sign-in posts to

Reads ~/Desktop/Work/Vids/<YYYY-MM>/<folder>/<folder>.mp4, thumbnail.jpg and upload.txt
(**Title:**, **Description:**, **Hashtags (YouTube...):**, **Tags field:**).
Default privacy: public. --at schedules: uploads private with publishAt (time is local, ISO).

Secrets live OUTSIDE the repo: ~/.config/toonout/client_secret.json (from Google Cloud)
and ~/.config/toonout/yt_token.json (written by --login). Never commit them.

Note: until the Google Cloud project passes YouTube's API audit, YouTube may lock API
uploads as private. The script reports the privacy YouTube actually applied.
"""
import argparse, datetime, json, re, sys
from pathlib import Path

CFG = Path.home() / ".config/toonout"
SECRET = CFG / "client_secret.json"
TOKEN = CFG / "yt_token.json"
VIDS = Path.home() / "Desktop/Work/Vids"
REPO = Path(__file__).resolve().parent.parent
SCOPES = ["https://www.googleapis.com/auth/youtube.upload",
          "https://www.googleapis.com/auth/youtube.readonly"]
CATEGORY = "28"  # Science & Technology


# posting comments needs youtube.force-ssl: kept in its own token so the upload sign-in is never disturbed
COMMENT_TOKEN = CFG / "yt_token_comment.json"
COMMENT_SCOPES = ["https://www.googleapis.com/auth/youtube.force-ssl"]


def creds(login=False, token=None, scopes=None):
    token, scopes = token or TOKEN, scopes or SCOPES
    from google.oauth2.credentials import Credentials
    from google.auth.transport.requests import Request
    from google_auth_oauthlib.flow import InstalledAppFlow
    c = Credentials.from_authorized_user_file(str(token), scopes) if token.exists() and not login else None
    if c and c.expired and c.refresh_token:
        try:
            c.refresh(Request())
        except Exception:
            c = None
    if not c or not c.valid:
        if not SECRET.exists():
            sys.exit(f"Missing {SECRET}. Download the OAuth client (Desktop app) JSON from Google Cloud and save it there.")
        c = InstalledAppFlow.from_client_secrets_file(str(SECRET), scopes).run_local_server(port=0, prompt="consent")
        CFG.mkdir(parents=True, exist_ok=True)
        token.write_text(c.to_json())
        token.chmod(0o600)
    return c


def yt(login=False, comment=False):
    from googleapiclient.discovery import build
    c = creds(login, COMMENT_TOKEN, COMMENT_SCOPES) if comment else creds(login)
    return build("youtube", "v3", credentials=c, cache_discovery=False)


def post_comment(d, f):
    """post upload.txt's pinned-comment text on the uploaded video (the API cannot pin: pin it in the YouTube app)"""
    text = f.get("Pinned comment / question", "").strip()
    log = d / "posted.json"
    rec = json.loads(log.read_text()) if log.exists() else {}
    vid = rec.get("youtube", {}).get("id")
    if not text or not vid:
        sys.exit("need **Pinned comment / question:** in upload.txt and an uploaded video in posted.json")
    if rec["youtube"].get("comment_id"):
        sys.exit(f"Comment already posted ({rec['youtube']['comment_id']}).")
    y = yt(comment=True)
    _, cid = channel(y)
    r = y.commentThreads().insert(part="snippet", body={"snippet": {"channelId": cid, "videoId": vid,
        "topLevelComment": {"snippet": {"textOriginal": text}}}}).execute()
    rec["youtube"]["comment_id"] = r["id"]
    log.write_text(json.dumps(rec, indent=2))
    print(f"Comment posted: {text}\nPin it: YouTube app -> the Short -> comments -> ⋮ on the comment -> Pin.")


def channel(y):
    r = y.channels().list(part="snippet", mine=True).execute()
    it = r.get("items", [])
    return (it[0]["snippet"]["title"], it[0]["id"]) if it else ("(no channel)", "")


def fields(text):
    parts = re.split(r"^\*\*(.+?):\*\*[ \t]*", text, flags=re.M)
    return {parts[i].strip(): parts[i + 1].strip() for i in range(1, len(parts) - 1, 2)}


def find(name):
    hits = [d for d in VIDS.glob("*/*/") if d.name == name or d.name.endswith("_" + name)]
    if len(hits) != 1:
        sys.exit(f"Found {len(hits)} delivered folders for '{name}' in {VIDS}.")
    return hits[0]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video", nargs="?")
    g = ap.add_mutually_exclusive_group()
    g.add_argument("--public", action="store_const", dest="privacy", const="public")
    g.add_argument("--private", action="store_const", dest="privacy", const="private")
    g.add_argument("--unlisted", action="store_const", dest="privacy", const="unlisted")
    ap.add_argument("--at", help="schedule, local time ISO e.g. 2026-12-21T18:00")
    ap.add_argument("--login", action="store_true")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--comment", action="store_true", help="post upload.txt's pinned comment on the uploaded video (one-time extra sign-in)")
    a = ap.parse_args()

    if a.login or a.check:
        name, cid = channel(yt(a.login))
        print(f"Signed in. Uploads go to channel: {name}  (https://youtube.com/channel/{cid})")
        return
    if not a.video:
        ap.error("give a video folder or slug")

    d = find(a.video)
    if a.comment:
        return post_comment(d, fields((d / "upload.txt").read_text("utf-8")))
    mp4, thumb, up = d / f"{d.name}.mp4", d / "thumbnail.jpg", d / "upload.txt"
    if not mp4.exists() or not up.exists():
        sys.exit(f"{d} needs {mp4.name} and upload.txt")
    f = fields(up.read_text("utf-8"))
    title = f.get("Title", "").strip()
    if not title:
        sys.exit("upload.txt has no **Title:**")
    desc = f.get("Description", "")
    if "#shorts" not in desc.lower():
        desc += "\n#shorts"
    tags = [t.strip() for t in f.get("Tags field", "").split(",") if t.strip()]
    tags += [h.lstrip("#") for h in re.findall(r"#\w+", f.get("Hashtags (YouTube, 3-5)", ""))]
    tags = list(dict.fromkeys(tags))[:30]

    status = {"privacyStatus": a.privacy or "public", "selfDeclaredMadeForKids": False,
              "embeddable": True}
    if a.at:
        when = datetime.datetime.fromisoformat(a.at)
        if when.tzinfo is None:
            when = when.astimezone()
        status = {**status, "privacyStatus": "private",
                  "publishAt": when.astimezone(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}

    if len(title) > 100:
        sys.exit(f"Title is {len(title)} chars; YouTube allows 100.")
    from googleapiclient.http import MediaFileUpload
    y = yt()
    cname, _ = channel(y)
    print(f"Uploading '{title}' to {cname} ({status['privacyStatus']}{', at ' + status['publishAt'] if 'publishAt' in status else ''}) ...")
    body = {"snippet": {"title": title, "description": desc, "tags": tags, "categoryId": CATEGORY,
                        "defaultLanguage": "en", "defaultAudioLanguage": "en"},
            "status": status}
    req = y.videos().insert(part="snippet,status", body=body,
                            media_body=MediaFileUpload(str(mp4), mimetype="video/mp4", chunksize=8 << 20, resumable=True))
    res = None
    while res is None:
        st, res = req.next_chunk()
        if st:
            print(f"  {int(st.progress() * 100)}%")
    vid = res["id"]
    url = f"https://youtube.com/shorts/{vid}"
    print(f"Uploaded: {url}")

    if thumb.exists():
        try:
            y.thumbnails().set(videoId=vid, media_body=MediaFileUpload(str(thumb), mimetype="image/jpeg")).execute()
            print("Thumbnail set.")
        except Exception as e:
            print(f"Thumbnail not set ({e}). Custom thumbnails need a phone-verified channel; Shorts may ignore them.")

    got = y.videos().list(part="status", id=vid).execute()["items"][0]["status"]
    print(f"YouTube says: privacy={got.get('privacyStatus')} upload={got.get('uploadStatus')}"
          + (f" publishAt={got['publishAt']}" if got.get("publishAt") else ""))
    if not a.at and status["privacyStatus"] == "public" and got.get("privacyStatus") != "public":
        print("!! YouTube kept it private. The API project likely needs YouTube's API audit before uploads can be public.")

    log = d / "posted.json"
    rec = json.loads(log.read_text()) if log.exists() else {}
    rec["youtube"] = {"id": vid, "url": url, "privacy": got.get("privacyStatus"), "uploaded": datetime.datetime.now().isoformat(timespec="seconds")}
    log.write_text(json.dumps(rec, indent=2))


if __name__ == "__main__":
    main()
