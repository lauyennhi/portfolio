#!/usr/bin/env python3
"""
Literary Monograph Portfolio & Author Studio Server — Claire (Lã Uyển Nhi)
Python 3.13 HTTP Server on port 8090:
  - Serves static portfolio files cleanly with UTF-8 & accurate MIME types
  - POST /api/auth/verify  (SHA-256 passcode verification -> Bearer token)
  - GET  /api/auth/verify  (Validate existing Bearer token)
  - GET  /api/posts        (Public: list all published essays)
  - GET  /api/posts/<id>   (Public: fetch single essay)
  - POST /api/posts        (Auth required: create new essay -> 401 if unauthorized)
  - PUT  /api/posts/<id>   (Auth required: update essay -> 401 if unauthorized)
  - DELETE /api/posts/<id> (Auth required: delete essay -> 401 if unauthorized)
  - POST /api/upload       (Auth required: multipart/form-data or JSON base64 -> assets/uploads/)
"""

from __future__ import annotations

import base64
import datetime as dt
import hashlib
import hmac
import json
import mimetypes
import os
import re
import sys
import threading
import time
import urllib.parse
from email.parser import BytesParser
from email.policy import default as email_default_policy
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent
DATA_DIR = ROOT_DIR / "data"
POSTS_FILE = DATA_DIR / "blog-posts.json"
UPLOADS_DIR = ROOT_DIR / "assets" / "uploads"

MAX_BODY_BYTES = 20 * 1024 * 1024  # 20 MB upload ceiling
ALLOWED_IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"}
MIME_TO_EXT = {
    "image/png": ".png",
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/webp": ".webp",
    "image/gif": ".gif",
    "image/svg+xml": ".svg",
}

_DATA_LOCK = threading.Lock()

# Register crisp UTF-8 / modern web MIME mappings
mimetypes.init()
mimetypes.add_type("application/javascript; charset=utf-8", ".js")
mimetypes.add_type("application/javascript; charset=utf-8", ".mjs")
mimetypes.add_type("text/css; charset=utf-8", ".css")
mimetypes.add_type("text/html; charset=utf-8", ".html")
mimetypes.add_type("application/json; charset=utf-8", ".json")
mimetypes.add_type("image/svg+xml", ".svg")
mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("application/pdf", ".pdf")


def get_expected_passcode_hash() -> str:
    passcode = os.environ.get("CLAIRE_BLOG_PASSCODE", "claire2026")
    return hashlib.sha256(passcode.encode("utf-8")).hexdigest()


def get_valid_tokens() -> tuple[str, str]:
    """
    Returns (derived_session_token, raw_passcode_sha256).
    Accepting both ensures deterministic SHA-256 token validation across restarts.
    """
    pass_hash = get_expected_passcode_hash()
    session_token = hashlib.sha256(
        f"claire-monograph-studio:v1:{pass_hash}".encode("utf-8")
    ).hexdigest()
    return session_token, pass_hash


def is_authorized_headers(headers: Any) -> bool:
    auth_header = (headers.get("Authorization") or "").strip()
    if not auth_header.lower().startswith("bearer "):
        return False
    candidate = auth_header[7:].strip()
    if not candidate:
        return False
    session_token, pass_hash = get_valid_tokens()
    return hmac.compare_digest(candidate, session_token) or hmac.compare_digest(
        candidate, pass_hash
    )


def slugify(text: str) -> str:
    lowered = text.strip().lower()
    # Normalize common Vietnamese characters to ASCII for clean URLs
    replacements = {
        "àáạảãâầấậẩẫăằắặẳẵ": "a",
        "èéẹẻẽêềếệểễ": "e",
        "ìíịỉĩ": "i",
        "òóọỏõôồốộổỗơờớợởỡ": "o",
        "ùúụủũưừứựửữ": "u",
        "ỳýỵỷỹ": "y",
        "đ": "d",
    }
    for chars, target in replacements.items():
        for ch in chars:
            lowered = lowered.replace(ch, target)
    cleaned = re.sub(r"[^a-z0-9]+", "-", lowered).strip("-")
    return cleaned[:72] or f"essay-{int(time.time())}"


def estimate_reading_time(content: str) -> str:
    # Strip markdown data URIs before counting words so base64/SVG strings don't inflate word count
    cleaned = re.sub(r"\(data:[^)]+\)", "()", content or "")
    cleaned = re.sub(r"<[^>]+>", " ", cleaned)
    words = [w for w in re.split(r"\s+", cleaned.strip()) if w]
    minutes = max(1, round(len(words) / 210))
    return f"{minutes} min read"


def load_posts() -> list[dict[str, Any]]:
    if not POSTS_FILE.exists():
        return []
    try:
        raw = POSTS_FILE.read_text(encoding="utf-8")
        parsed = json.loads(raw)
        if isinstance(parsed, dict) and isinstance(parsed.get("posts"), list):
            return parsed["posts"]
        if isinstance(parsed, list):
            return parsed
    except Exception:
        pass
    return []


def save_posts(posts: list[dict[str, Any]]) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    tmp_path = POSTS_FILE.with_suffix(".json.tmp")
    payload = json.dumps({"posts": posts}, ensure_ascii=False, indent=2) + "\n"
    tmp_path.write_text(payload, encoding="utf-8")
    os.replace(tmp_path, POSTS_FILE)


def sanitize_upload_filename(original_name: str, fallback_ext: str = ".png") -> str:
    stem = Path(original_name or "plate").stem
    ext = Path(original_name or "").suffix.lower()
    if ext not in ALLOWED_IMAGE_EXTS:
        ext = fallback_ext if fallback_ext in ALLOWED_IMAGE_EXTS else ".png"
    clean_stem = slugify(stem)[:40] or "plate"
    stamp = dt.datetime.now(dt.timezone.utc).strftime("%Y%m%d-%H%M%S-%f")[:21]
    return f"{stamp}-{clean_stem}{ext}"


class PortfolioRequestHandler(SimpleHTTPRequestHandler):
    server_version = "ClaireMonographServer/2.0"

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, directory=str(ROOT_DIR), **kwargs)

    # Quiet standard logs while still reporting errors cleanly
    def log_message(self, fmt: str, *args: Any) -> None:
        sys.stderr.write(
            "[%s] %s\n" % (self.log_date_time_string(), fmt % args)
        )

    def end_headers(self) -> None:
        if self.path.startswith("/api/"):
            self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header(
            "Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS"
        )
        self.send_header(
            "Access-Control-Allow-Headers", "Content-Type, Authorization"
        )
        super().end_headers()

    def _send_json(
        self,
        status: int | HTTPStatus,
        payload: dict[str, Any],
        extra_headers: dict[str, str] | None = None,
    ) -> None:
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(int(status))
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        if extra_headers:
            for k, v in extra_headers.items():
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(raw)

    def _send_unauthorized(self, message: str = "Unauthorized: valid Bearer token required.") -> None:
        self._send_json(
            HTTPStatus.UNAUTHORIZED,
            {"ok": False, "error": message},
            extra_headers={"WWW-Authenticate": 'Bearer realm="ClaireAuthorStudio"'},
        )

    def _read_body_bytes(self) -> bytes | None:
        try:
            length = int(self.headers.get("Content-Length") or "0")
        except ValueError:
            length = 0
        if length < 0 or length > MAX_BODY_BYTES:
            self._send_json(
                HTTPStatus.REQUEST_ENTITY_TOO_LARGE,
                {"ok": False, "error": "Payload exceeds maximum allowed size."},
            )
            return None
        return self.rfile.read(length) if length > 0 else b""

    def _read_json_body(self) -> dict[str, Any] | None:
        raw = self._read_body_bytes()
        if raw is None:
            return None
        if not raw:
            return {}
        try:
            data = json.loads(raw.decode("utf-8"))
            if isinstance(data, dict):
                return data
            self._send_json(
                HTTPStatus.BAD_REQUEST,
                {"ok": False, "error": "Expected a JSON object body."},
            )
            return None
        except Exception:
            self._send_json(
                HTTPStatus.BAD_REQUEST,
                {"ok": False, "error": "Malformed JSON payload."},
            )
            return None

    def do_OPTIONS(self) -> None:
        self.send_response(HTTPStatus.NO_CONTENT)
        self.end_headers()

    def _send_favicon(self, head_only: bool = False) -> None:
        svg = (
            b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">'
            b'<circle cx="16" cy="16" r="14" fill="#141312"/>'
            b'<text x="16" y="21" text-anchor="middle" fill="#F7F4EE" '
            b'font-family="Georgia,serif" font-size="15">C</text></svg>'
        )
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "image/svg+xml")
        self.send_header("Content-Length", str(len(svg)))
        self.send_header("Cache-Control", "public, max-age=86400")
        self.end_headers()
        if not head_only:
            self.wfile.write(svg)

    def do_HEAD(self) -> None:
        parsed = urllib.parse.urlsplit(self.path)
        route = parsed.path.rstrip("/") or "/"
        if route == "/favicon.ico":
            self._send_favicon(head_only=True)
            return
        super().do_HEAD()

    def do_GET(self) -> None:
        parsed = urllib.parse.urlsplit(self.path)
        route = parsed.path.rstrip("/") or "/"

        if route == "/favicon.ico":
            self._send_favicon(head_only=False)
            return

        if route == "/api/auth/verify":
            if is_authorized_headers(self.headers):
                self._send_json(
                    HTTPStatus.OK,
                    {"ok": True, "authenticated": True, "author": "Claire (Lã Uyển Nhi)"},
                )
            else:
                self._send_unauthorized("Session invalid or expired.")
            return

        if route == "/api/posts":
            with _DATA_LOCK:
                posts = load_posts()
            self._send_json(HTTPStatus.OK, {"ok": True, "posts": posts})
            return

        if route.startswith("/api/posts/"):
            post_id = urllib.parse.unquote(route[len("/api/posts/") :]).strip()
            with _DATA_LOCK:
                posts = load_posts()
            found = next((p for p in posts if str(p.get("id")) == post_id), None)
            if not found:
                self._send_json(
                    HTTPStatus.NOT_FOUND, {"ok": False, "error": "Essay not found."}
                )
                return
            self._send_json(HTTPStatus.OK, {"ok": True, "post": found})
            return

        if route.startswith("/api/"):
            self._send_json(
                HTTPStatus.NOT_FOUND, {"ok": False, "error": "API endpoint not found."}
            )
            return

        # Clean static file serving
        super().do_GET()

    def do_POST(self) -> None:
        parsed = urllib.parse.urlsplit(self.path)
        route = parsed.path.rstrip("/")

        if route == "/api/auth/verify":
            self._handle_auth_verify()
            return

        if route == "/api/posts":
            if not is_authorized_headers(self.headers):
                self._send_unauthorized()
                return
            self._handle_create_post()
            return

        if route == "/api/upload":
            if not is_authorized_headers(self.headers):
                self._send_unauthorized()
                return
            self._handle_upload()
            return

        self._send_json(
            HTTPStatus.NOT_FOUND, {"ok": False, "error": "API endpoint not found."}
        )

    def do_PUT(self) -> None:
        parsed = urllib.parse.urlsplit(self.path)
        route = parsed.path.rstrip("/")

        if route == "/api/posts" or route.startswith("/api/posts/"):
            if not is_authorized_headers(self.headers):
                self._send_unauthorized()
                return
            post_id = ""
            if route.startswith("/api/posts/"):
                post_id = urllib.parse.unquote(route[len("/api/posts/") :]).strip()
            self._handle_update_post(post_id)
            return

        self._send_json(
            HTTPStatus.NOT_FOUND, {"ok": False, "error": "API endpoint not found."}
        )

    def do_DELETE(self) -> None:
        parsed = urllib.parse.urlsplit(self.path)
        route = parsed.path.rstrip("/")

        if route == "/api/posts" or route.startswith("/api/posts/"):
            if not is_authorized_headers(self.headers):
                self._send_unauthorized()
                return
            post_id = ""
            if route.startswith("/api/posts/"):
                post_id = urllib.parse.unquote(route[len("/api/posts/") :]).strip()
            if not post_id:
                qs_map = urllib.parse.parse_qs(parsed.query)
                post_id = (qs_map.get("id") or [""])[0].strip()
            self._handle_delete_post(post_id)
            return

        self._send_json(
            HTTPStatus.NOT_FOUND, {"ok": False, "error": "API endpoint not found."}
        )

    # ------------------------------------------------------------------
    # Route Handlers
    # ------------------------------------------------------------------
    def _handle_auth_verify(self) -> None:
        body = self._read_json_body()
        if body is None:
            return

        # Allow checking existing Bearer token via POST as well
        if not body and is_authorized_headers(self.headers):
            session_token, _ = get_valid_tokens()
            self._send_json(
                HTTPStatus.OK,
                {
                    "ok": True,
                    "token": session_token,
                    "author": "Claire (Lã Uyển Nhi)",
                },
            )
            return

        raw_passcode = str(body.get("passcode") or "")
        provided_hash = str(body.get("passcodeHash") or "").strip().lower()

        expected_hash = get_expected_passcode_hash()
        candidate_hash = (
            hashlib.sha256(raw_passcode.encode("utf-8")).hexdigest()
            if raw_passcode
            else provided_hash
        )

        if not candidate_hash or not hmac.compare_digest(candidate_hash, expected_hash):
            self._send_unauthorized("Invalid author passcode.")
            return

        session_token, _ = get_valid_tokens()
        self._send_json(
            HTTPStatus.OK,
            {
                "ok": True,
                "token": session_token,
                "author": "Claire (Lã Uyển Nhi)",
            },
        )

    def _handle_create_post(self) -> None:
        body = self._read_json_body()
        if body is None:
            return

        title = str(body.get("title") or "").strip()
        if not title:
            self._send_json(
                HTTPStatus.BAD_REQUEST,
                {"ok": False, "error": "Essay title is required."},
            )
            return

        content = str(body.get("content") or "").strip()
        subtitle = str(body.get("subtitle") or "").strip()
        excerpt = str(body.get("excerpt") or "").strip()
        if not excerpt:
            plain = re.sub(r"!\[[^\]]*\]\([^)]+\)", "", content)
            plain = re.sub(r"[#>*_`~-]+", " ", plain)
            plain = re.sub(r"\s+", " ", plain).strip()
            excerpt = (subtitle or plain)[:220].strip()

        raw_tags = body.get("tags") or []
        if isinstance(raw_tags, str):
            tags = [t.strip() for t in raw_tags.split(",") if t.strip()]
        elif isinstance(raw_tags, list):
            tags = [str(t).strip() for t in raw_tags if str(t).strip()]
        else:
            tags = []

        now_utc = dt.datetime.now(dt.timezone.utc)
        date_display = str(body.get("dateDisplay") or now_utc.strftime("%B %d, %Y"))
        iso_now = now_utc.isoformat()

        with _DATA_LOCK:
            posts = load_posts()
            existing_ids = {str(p.get("id")) for p in posts}
            requested_id = slugify(str(body.get("id") or body.get("slug") or title))
            post_id = requested_id
            suffix = 2
            while post_id in existing_ids:
                post_id = f"{requested_id}-{suffix}"
                suffix += 1

            new_post: dict[str, Any] = {
                "id": post_id,
                "slug": post_id,
                "title": title,
                "subtitle": subtitle,
                "category": str(body.get("category") or "Essay & Reflection").strip(),
                "excerpt": excerpt,
                "content": content,
                "coverImage": str(body.get("coverImage") or "").strip(),
                "coverCaption": str(body.get("coverCaption") or "").strip(),
                "tags": tags,
                "readingTime": str(body.get("readingTime") or "").strip()
                or estimate_reading_time(content),
                "dateDisplay": date_display,
                "publishedAt": str(body.get("publishedAt") or iso_now),
                "updatedAt": iso_now,
                "author": "Claire (Lã Uyển Nhi)",
            }
            posts.insert(0, new_post)
            save_posts(posts)

        self._send_json(HTTPStatus.CREATED, {"ok": True, "post": new_post})

    def _handle_update_post(self, route_post_id: str) -> None:
        body = self._read_json_body()
        if body is None:
            return

        target_id = route_post_id or str(body.get("id") or "").strip()
        if not target_id:
            self._send_json(
                HTTPStatus.BAD_REQUEST,
                {"ok": False, "error": "Missing post id for update."},
            )
            return

        with _DATA_LOCK:
            posts = load_posts()
            idx = next(
                (i for i, p in enumerate(posts) if str(p.get("id")) == target_id),
                -1,
            )
            if idx < 0:
                self._send_json(
                    HTTPStatus.NOT_FOUND,
                    {"ok": False, "error": f"Essay '{target_id}' not found."},
                )
                return

            current = dict(posts[idx])
            if "title" in body:
                new_title = str(body.get("title") or "").strip()
                if not new_title:
                    self._send_json(
                        HTTPStatus.BAD_REQUEST,
                        {"ok": False, "error": "Essay title cannot be empty."},
                    )
                    return
                current["title"] = new_title

            for field in (
                "subtitle",
                "category",
                "excerpt",
                "content",
                "coverImage",
                "coverCaption",
                "dateDisplay",
            ):
                if field in body and body[field] is not None:
                    current[field] = str(body[field]).strip()

            if "tags" in body:
                raw_tags = body["tags"]
                if isinstance(raw_tags, str):
                    current["tags"] = [
                        t.strip() for t in raw_tags.split(",") if t.strip()
                    ]
                elif isinstance(raw_tags, list):
                    current["tags"] = [
                        str(t).strip() for t in raw_tags if str(t).strip()
                    ]

            current["readingTime"] = (
                str(body.get("readingTime") or "").strip()
                or estimate_reading_time(str(current.get("content") or ""))
            )
            if not current.get("excerpt"):
                plain = re.sub(
                    r"!\[[^\]]*\]\([^)]+\)", "", str(current.get("content") or "")
                )
                plain = re.sub(r"[#>*_`~-]+", " ", plain)
                plain = re.sub(r"\s+", " ", plain).strip()
                current["excerpt"] = (
                    str(current.get("subtitle") or "") or plain
                )[:220].strip()

            current["updatedAt"] = dt.datetime.now(dt.timezone.utc).isoformat()
            posts[idx] = current
            save_posts(posts)

        self._send_json(HTTPStatus.OK, {"ok": True, "post": current})

    def _handle_delete_post(self, route_post_id: str) -> None:
        target_id = route_post_id
        if not target_id:
            body = self._read_json_body()
            if body is None:
                return
            target_id = str(body.get("id") or "").strip()

        if not target_id:
            self._send_json(
                HTTPStatus.BAD_REQUEST,
                {"ok": False, "error": "Missing post id for deletion."},
            )
            return

        with _DATA_LOCK:
            posts = load_posts()
            remaining = [p for p in posts if str(p.get("id")) != target_id]
            if len(remaining) == len(posts):
                self._send_json(
                    HTTPStatus.NOT_FOUND,
                    {"ok": False, "error": f"Essay '{target_id}' not found."},
                )
                return
            save_posts(remaining)

        self._send_json(
            HTTPStatus.OK, {"ok": True, "deletedId": target_id}
        )

    def _handle_upload(self) -> None:
        content_type = (self.headers.get("Content-Type") or "").strip()
        raw = self._read_body_bytes()
        if raw is None:
            return
        if not raw:
            self._send_json(
                HTTPStatus.BAD_REQUEST,
                {"ok": False, "error": "Empty upload body."},
            )
            return

        file_bytes: bytes | None = None
        original_name = "image.png"
        detected_ext = ".png"

        if content_type.lower().startswith("multipart/form-data"):
            # Parse multipart/form-data cleanly using Python 3.13 stdlib email.parser
            header_block = (
                f"Content-Type: {content_type}\r\nMIME-Version: 1.0\r\n\r\n".encode(
                    "utf-8"
                )
            )
            msg = BytesParser(policy=email_default_policy).parsebytes(
                header_block + raw
            )
            if msg.is_multipart():
                for part in msg.iter_parts():
                    disp = part.get_content_disposition()
                    filename = part.get_filename()
                    part_ctype = (part.get_content_type() or "").lower()
                    if disp == "form-data" and (
                        filename or part_ctype.startswith("image/")
                    ):
                        payload = part.get_payload(decode=True)
                        if payload:
                            file_bytes = payload
                            original_name = filename or "upload"
                            detected_ext = MIME_TO_EXT.get(part_ctype, ".png")
                            break
        else:
            # JSON base64 upload: { "filename": "...", "dataUrl": "data:image/png;base64,..." }
            try:
                data = json.loads(raw.decode("utf-8"))
            except Exception:
                data = None
            if isinstance(data, dict):
                original_name = str(data.get("filename") or "upload.png")
                b64_str = str(
                    data.get("dataUrl") or data.get("data") or data.get("base64") or ""
                ).strip()
                if b64_str.startswith("data:"):
                    header, _, encoded = b64_str.partition(",")
                    mime_match = re.match(r"data:([^;]+)", header, re.IGNORECASE)
                    if mime_match:
                        detected_ext = MIME_TO_EXT.get(
                            mime_match.group(1).lower(), ".png"
                        )
                    b64_str = encoded
                if b64_str:
                    try:
                        file_bytes = base64.b64decode(b64_str, validate=False)
                    except Exception:
                        file_bytes = None

        if not file_bytes:
            self._send_json(
                HTTPStatus.BAD_REQUEST,
                {
                    "ok": False,
                    "error": "No valid image payload found in upload request.",
                },
            )
            return

        ext_candidate = Path(original_name).suffix.lower() or detected_ext
        if ext_candidate not in ALLOWED_IMAGE_EXTS:
            self._send_json(
                HTTPStatus.BAD_REQUEST,
                {
                    "ok": False,
                    "error": f"Unsupported image extension '{ext_candidate}'. Allowed: {', '.join(sorted(ALLOWED_IMAGE_EXTS))}.",
                },
            )
            return

        UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
        saved_name = sanitize_upload_filename(original_name, fallback_ext=ext_candidate)
        dest_path = UPLOADS_DIR / saved_name
        dest_path.write_bytes(file_bytes)

        public_url = f"./assets/uploads/{saved_name}"
        self._send_json(
            HTTPStatus.CREATED,
            {
                "ok": True,
                "url": public_url,
                "filename": saved_name,
                "size": len(file_bytes),
            },
        )


def run_server(port: int = 8090) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    server_address = ("", port)
    httpd = ThreadingHTTPServer(server_address, PortfolioRequestHandler)
    print(
        f"Claire Literary Monograph Server listening on http://localhost:{port} "
        f"(root: {ROOT_DIR})",
        flush=True,
    )
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        httpd.server_close()


if __name__ == "__main__":
    cli_port = int(os.environ.get("PORT", "8090"))
    if len(sys.argv) > 1:
        try:
            cli_port = int(sys.argv[1])
        except ValueError:
            pass
    run_server(cli_port)
