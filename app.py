#!/usr/bin/env python3
"""Climate Hall — Flask-приложение: лендинги + приём заявок.

Структура:
  site/                статика (лендинги как есть)
  storage/leads/       заявки: leads.csv + leads.jsonl
  storage/spam/        лог антиспама + счётчики по IP
  .env                 TG_TOKEN, TG_CHAT_IDS, LEADS_PASSWORD

Эндпоинты:
  GET  /                    -> index.html
  GET  /<path>              -> файл из site/
  POST /sendmail.php        -> приём заявки (контракт старого лендинга)
  POST /api/lead            -> то же
  GET  /admin/leads         -> дашборд заявок (Basic Auth)
  GET  /admin/leads.csv     -> экспорт (Basic Auth)
  GET  /healthz             -> healthcheck
"""
import csv
import base64
import hashlib
import json
import os
import re
import secrets
import time
from datetime import datetime, timezone

import requests
from flask import Flask, Response, jsonify, request, send_from_directory

from spam_filter import check_spam, normalize_phone

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(ROOT, "site")
LEADS = os.path.join(ROOT, "storage", "leads")

MAX_FIELD = 2000
MAX_BODY = 64 * 1024
CTRL_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")


# ---------------------------------------------------------------- .env

def load_env(path=None):
    path = path or os.path.join(ROOT, ".env")
    if not os.path.isfile(path):
        return
    with open(path, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


load_env()

TG_TOKEN = os.environ.get("TG_TOKEN", "")
TG_CHAT_IDS = [c.strip() for c in os.environ.get("TG_CHAT_IDS", "").split(",") if c.strip()]
LEADS_USER = os.environ.get("LEADS_USER", "admin")
LEADS_PASSWORD = os.environ.get("LEADS_PASSWORD", "")

app = Flask(__name__, static_folder=None)
app.config["MAX_CONTENT_LENGTH"] = MAX_BODY

# Логи -> stdout (gunicorn ловит их в journald)
import logging  # noqa: E402
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(message)s",
    stream=__import__("sys").stdout,
)
app.logger.setLevel(logging.INFO)


# ---------------------------------------------------------------- helpers

def _clean(v, limit=MAX_FIELD):
    if v is None:
        return ""
    return CTRL_RE.sub("", str(v)).strip()[:limit]


def _client_ip():
    fwd = request.headers.get("X-Forwarded-For", "")
    if fwd:
        return fwd.split(",")[0].strip()
    return request.remote_addr or "-"


def _save_lead(lead):
    os.makedirs(LEADS, exist_ok=True)
    day = lead["created_at"][:10]
    lead_id = "%s-%06d" % (day.replace("-", ""), int(time.time() * 1000) % 1000000)
    lead["id"] = lead_id

    with open(os.path.join(LEADS, "leads.jsonl"), "a", encoding="utf-8") as f:
        f.write(json.dumps(lead, ensure_ascii=False) + "\n")

    csv_path = os.path.join(LEADS, "leads.csv")
    new_file = not os.path.exists(csv_path)
    cols = ["id", "created_at", "phone", "message", "page", "source", "model",
            "utm", "ip", "ua", "referer"]
    with open(csv_path, "a", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=cols, extrasaction="ignore")
        if new_file:
            w.writeheader()
        w.writerow(lead)
    return lead_id


def _tg_notify(lead):
    """Отправляем уведомление в Telegram. Ошибки не роняют заявку."""
    if not TG_TOKEN or not TG_CHAT_IDS:
        app.logger.warning("tg: не настроен (нет TG_TOKEN/TG_CHAT_IDS)")
        return
    text = "<b>🔔 Новая заявка с Climate Hall</b>\n"
    text += "\n📞 <b>Телефон:</b> " + lead["phone"]
    if lead["message"]:
        text += "\n💬 <b>Сообщение:</b> " + lead["message"][:500]
    if lead["page"]:
        text += "\n📄 <b>Страница:</b> " + lead["page"][:200]
    if lead["source"]:
        text += "\n🔗 <b>Источник:</b> " + lead["source"]
    text += "\n🕐 <b>Дата:</b> " + datetime.now(timezone.utc).strftime("%d.%m.%Y %H:%M UTC")
    text += "\n\nID: <code>" + lead["id"] + "</code>"

    url = "https://api.telegram.org/bot%s/sendMessage" % TG_TOKEN
    for chat_id in TG_CHAT_IDS:
        try:
            requests.post(url, data={
                "chat_id": chat_id,
                "text": text,
                "parse_mode": "HTML",
                "disable_web_page_preview": True,
            }, timeout=10)
        except Exception as e:
            app.logger.error("tg: ошибка отправки %s: %s", chat_id, e)


def _check_auth():
    """Basic Auth для админки. Возвращает Response если не авторизован, иначе None."""
    if not LEADS_PASSWORD:
        return Response("админка отключена: не задан LEADS_PASSWORD", 503,
                        {"Content-Type": "text/plain; charset=utf-8"})
    auth = request.headers.get("Authorization", "")
    if auth.startswith("Basic "):
        try:
            decoded = base64.b64decode(auth[6:]).decode("utf-8")
            user, _, pwd = decoded.partition(":")
            if user == LEADS_USER and secrets.compare_digest(pwd, LEADS_PASSWORD):
                return None
        except Exception:
            pass
    return Response("Требуется авторизация", 401,
                    {"WWW-Authenticate": 'Basic realm="Climate Hall"'})


# ---------------------------------------------------------------- routes

@app.route("/healthz")
def healthz():
    return jsonify(status="ok", ts=datetime.now(timezone.utc).isoformat())


@app.route("/sendmail.php", methods=["POST", "OPTIONS"])
@app.route("/api/lead", methods=["POST", "OPTIONS"])
@app.route("/<path:subdir>/sendmail.php", methods=["POST", "OPTIONS"])
def sendmail(subdir=None):
    if request.method == "OPTIONS":
        r = Response("", 204)
        r.headers["Access-Control-Allow-Origin"] = "*"
        r.headers["Access-Control-Allow-Headers"] = "Content-Type"
        r.headers["Access-Control-Allow-Methods"] = "POST, OPTIONS"
        return r

    ip = _client_ip()
    data = request.form if request.form else (request.get_json(silent=True) or {})
    post = {k: data.get(k) for k in ("website", "ts", "phone", "message")}

    is_spam, reason = check_spam(post, ip)
    if is_spam:
        app.logger.info("lead: спам отсечён ip=%s reason=%s", ip, reason)
        return jsonify(success=True)

    phone_digits = normalize_phone(post.get("phone"))
    if len(phone_digits) == 11 and phone_digits[0] in "78":
        phone = "+7" + phone_digits[1:]
    elif len(phone_digits) == 10:
        phone = "+7" + phone_digits
    else:
        return jsonify(success=False, error="Укажите телефон"), 400

    page = _clean(data.get("page"), 500)
    lead = {
        "created_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "phone": phone,
        "message": _clean(data.get("message")),
        "page": page,
        "source": _clean(data.get("source"), 100),
        "model": _clean(data.get("model"), 100),
        "utm": _clean(data.get("utm"), 500),
        "ip": ip,
        "ua": _clean(request.headers.get("User-Agent"), 300),
        "referer": _clean(request.headers.get("Referer"), 500),
    }

    lead_id = _save_lead(lead)
    app.logger.info("lead: %s %s src=%s", lead_id, phone, lead["source"])
    _tg_notify(lead)

    resp = jsonify(success=True, id=lead_id)
    resp.headers["Access-Control-Allow-Origin"] = "*"
    return resp


# ---------------------------------------------------------------- admin

ADMIN_HTML = """<!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Заявки — Climate Hall</title>
<style>
body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;margin:0;background:#f4f7fa;color:#12222e}
.wrap{max-width:1200px;margin:0 auto;padding:20px}
h1{font-size:22px;margin:0 0 4px}
.sub{color:#6b7b88;font-size:14px;margin-bottom:18px}
.stats{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:18px}
.stat{background:#fff;border:1px solid #dbe6ef;border-radius:10px;padding:12px 18px;min-width:120px}
.stat b{display:block;font-size:22px;color:#0b3a5b}
.stat span{font-size:12px;color:#6b7b88;text-transform:uppercase;letter-spacing:.04em}
table{width:100%;border-collapse:collapse;background:#fff;border-radius:10px;overflow:hidden;font-size:14px}
th,td{padding:10px 12px;text-align:left;border-bottom:1px solid #eef3f8;vertical-align:top}
th{background:#eaf4fb;font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:#0b3a5b}
tr:last-child td{border-bottom:none}
tr:hover td{background:#fafcfe}
.phone{font-weight:700;white-space:nowrap;color:#0b3a5b}
.msg{max-width:340px;color:#3d4f5c}
.src{font-size:12px;color:#6b7b88;background:#f0f5f9;padding:2px 8px;border-radius:6px;display:inline-block}
.date{font-size:12px;color:#6b7b88;white-space:nowrap}
.tools{margin-bottom:14px;display:flex;gap:10px;flex-wrap:wrap}
.btn{display:inline-block;background:#0f6fb8;color:#fff;text-decoration:none;padding:9px 16px;border-radius:8px;font-weight:600;font-size:14px}
.btn.alt{background:#fff;color:#0f6fb8;border:1px solid #0f6fb8}
.empty{text-align:center;padding:40px;color:#6b7b88;background:#fff;border-radius:10px}
</style></head><body><div class="wrap">
<h1>Заявки с сайта</h1>
<div class="sub">Climate Hall · обновлено __NOW__</div>
<div class="stats">
  <div class="stat"><b>__TOTAL__</b><span>всего</span></div>
  <div class="stat"><b>__TODAY__</b><span>сегодня</span></div>
  <div class="stat"><b>__WEEK__</b><span>за 7 дней</span></div>
</div>
<div class="tools">
  <a class="btn" href="/admin/leads.csv">Скачать CSV</a>
  <a class="btn alt" href="/admin/leads">Обновить</a>
</div>
__BODY__
</div></body></html>"""


def _read_leads():
    path = os.path.join(LEADS, "leads.jsonl")
    if not os.path.isfile(path):
        return []
    out = []
    with open(path, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            try:
                out.append(json.loads(line))
            except json.JSONDecodeError:
                continue
    out.reverse()          # новые сверху
    return out


def _esc(s):
    return (str(s or "").replace("&", "&amp;").replace("<", "&lt;")
            .replace(">", "&gt;").replace('"', "&quot;"))


@app.route("/admin/leads")
def admin_leads():
    denied = _check_auth()
    if denied:
        return denied

    leads = _read_leads()
    now = datetime.now(timezone.utc)
    today = now.strftime("%Y-%m-%d")
    week_ts = time.time() - 7 * 86400

    def _ts(l):
        try:
            return datetime.fromisoformat(l["created_at"]).timestamp()
        except Exception:
            return 0

    stats = {
        "total": len(leads),
        "today": sum(1 for l in leads if l.get("created_at", "").startswith(today)),
        "week": sum(1 for l in leads if _ts(l) >= week_ts),
    }

    rows = []
    for l in leads[:500]:
        created = l.get("created_at", "")[:16].replace("T", " ")
        rows.append(
            '<tr><td class="date">%s</td><td class="phone">%s</td>'
            '<td class="msg">%s</td><td><span class="src">%s</span></td>'
            '<td class="date">%s</td></tr>' % (
                _esc(created), _esc(l.get("phone")), _esc(l.get("message")) or
                '<span style="color:#aab">—</span>',
                _esc(l.get("source")) or "—", _esc(l.get("page", ""))[:70]))

    if rows:
        body = ('<table><thead><tr><th>Дата</th><th>Телефон</th><th>Сообщение</th>'
                '<th>Источник</th><th>Страница</th></tr></thead><tbody>'
                + "".join(rows) + "</tbody></table>")
    else:
        body = '<div class="empty">Заявок пока нет</div>'

    html = (ADMIN_HTML
            .replace("__NOW__", now.strftime("%d.%m.%Y %H:%M UTC"))
            .replace("__TOTAL__", str(stats["total"]))
            .replace("__TODAY__", str(stats["today"]))
            .replace("__WEEK__", str(stats["week"]))
            .replace("__BODY__", body))
    return Response(html, mimetype="text/html; charset=utf-8")


@app.route("/admin/leads.csv")
def admin_leads_csv():
    denied = _check_auth()
    if denied:
        return denied
    path = os.path.join(LEADS, "leads.csv")
    if not os.path.isfile(path):
        return Response("нет данных", 404, {"Content-Type": "text/plain; charset=utf-8"})
    with open(path, encoding="utf-8") as f:
        content = f.read()
    return Response("\ufeff" + content, mimetype="text/csv; charset=utf-8",
                    headers={"Content-Disposition": "attachment; filename=leads.csv"})


# ---------------------------------------------------------------- static

@app.route("/")
def root():
    return send_from_directory(SITE, "index.html")


@app.route("/<path:path>")
def static_file(path):
    if path.startswith("admin/") or path in ("sendmail.php", "healthz"):
        return jsonify(error="not found"), 404

    full = os.path.normpath(os.path.join(SITE, path))
    if not full.startswith(SITE + os.sep) and full != SITE:
        return jsonify(error="forbidden"), 403

    if os.path.isdir(full):
        idx = os.path.join(full, "index.html")
        if os.path.exists(idx):
            return send_from_directory(full, "index.html")
        return jsonify(error="not found"), 404

    if os.path.exists(full):
        return send_from_directory(os.path.dirname(full), os.path.basename(full))

    return jsonify(error="not found"), 404


@app.errorhandler(413)
def too_large(e):
    return jsonify(success=False, error="Слишком большой запрос"), 413


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5020, debug=False)
