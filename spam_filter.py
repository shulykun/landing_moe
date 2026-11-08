#!/usr/bin/env python3
"""Антиспам-фильтр Climate Hall — порт spam_filter.php на Python.

Оценка: score >= 3 → спам (молчаливый success, как в PHP-версии).
"""
import hashlib
import os
import re
import time

SPAM_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "storage", "spam")

# Tier A (+3): фразы, которые в заявке на кондиционеры могут быть только спамом
BAD_A = (
    "продам базу", "база клиентов", "базу клиентов", "базы клиентов",
    "база телефонов", "базу телефонов", "лидогенерац", "рассылк",
    "создание сайт", "продвижение сайт", "сайт под ключ", "накрутк",
    "микрозайм", "диплом", "аттестат", "реферат", "больничн",
    "казино", "букмекер", "заработ", "эскорт", "интим", "знакомств", "спам",
)

# Tier B (+2): подозрительные темы; одиночное совпадение заявку не роняет
BAD_B = (
    "кредит", "займ", "деньги под", "инвест", "крипт", "биткоин", "трейдинг",
    "ставки на спорт", "seo", "смм", "таргет", "контекстн", "раскрутк",
    "продвижени", "агентств", "курсов", "контрольн", "лиды", "лидов", "отзыв",
)

URL_RE = re.compile(r"https?://|www\.", re.I)
EMAIL_RE = re.compile(r"[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}", re.I)
PHONE_IN_MSG_RE = re.compile(r"\d[\d\s\-()]{9,}\d")
DIGITS_RE = re.compile(r"\d")
FAKE_PATTERNS = (
    re.compile(r"^(\d)\1+$"),                                        # 77777777777
    re.compile(r"^(7|8)?(0123456789|1234567890|9876543210|01234567890)$"),
    re.compile(r"^7?0{9,10}$"),                                      # нули
    re.compile(r"^7?(1000000000|9999999999)$"),                      # заглушки
)


def _log(line):
    try:
        os.makedirs(SPAM_DIR, exist_ok=True)
        with open(os.path.join(SPAM_DIR, "spam.log"), "a", encoding="utf-8") as f:
            f.write("%s %s\n" % (time.strftime("%Y-%m-%d %H:%M:%S"), line))
    except OSError:
        pass


def normalize_phone(phone):
    """Возвращает строку только из цифр."""
    return "".join(DIGITS_RE.findall(str(phone or "")))


def phone_suspicious(d):
    return any(p.match(d) for p in FAKE_PATTERNS)


def _ip_log(ip, now):
    """Лимит частоты: <=5 POST/час, интервал >=10 сек."""
    os.makedirs(SPAM_DIR, exist_ok=True)
    path = os.path.join(SPAM_DIR, "ip_%s.log" % hashlib.md5(ip.encode()).hexdigest())
    times = []
    if os.path.isfile(path):
        try:
            with open(path, encoding="utf-8") as f:
                for line in f:
                    line = line.strip()
                    if line.isdigit() and now - int(line) < 3600:
                        times.append(int(line))
        except OSError:
            pass
    last = times[-1] if times else 0
    times.append(now)
    try:
        with open(path, "w", encoding="utf-8") as f:
            f.write("\n".join(str(t) for t in times[-100:]) + "\n")
    except OSError:
        pass
    return len(times), last


def _phone_log(phone_digits, now):
    """Возвращает True, если этот телефон уже был за 24 ч."""
    os.makedirs(SPAM_DIR, exist_ok=True)
    path = os.path.join(SPAM_DIR, "phones.log")
    seen = {}
    if os.path.isfile(path):
        try:
            with open(path, encoding="utf-8") as f:
                for line in f:
                    parts = line.strip().split("|", 1)
                    if len(parts) == 2 and parts[0].isdigit() and now - int(parts[0]) < 86400:
                        seen[parts[1]] = int(parts[0])
        except OSError:
            pass
    dup = phone_digits in seen
    seen[phone_digits] = now
    try:
        with open(path, "w", encoding="utf-8") as f:
            f.write("\n".join("%d|%s" % (t, p) for p, t in list(seen.items())[-2000:]) + "\n")
    except OSError:
        pass
    return dup


def check_spam(post, ip="0.0.0.0", now=None):
    """Возвращает (is_spam: bool, reasons: str)."""
    now = int(time.time()) if now is None else now

    # 1. Honeypot
    if str(post.get("website") or "").strip():
        _log("honeypot ip=%s" % ip)
        return True, "honeypot"

    # 2. Тайминг: страница должна прожить >= 2 сек
    try:
        ts = int(post.get("ts") or 0)
    except (TypeError, ValueError):
        ts = 0
    if ts > 0 and (now * 1000 - ts) < 2000:
        _log("too_fast ip=%s ts=%s" % (ip, ts))
        return True, "too_fast"

    score = 0
    reasons = []

    # 3. Телефон
    phone = str(post.get("phone") or "").strip()
    d = normalize_phone(phone)
    phone_ok = (len(d) == 11 and d[0] == "7") or len(d) == 10
    if not phone_ok:
        score += 4
        reasons.append("phone_format")
    elif phone_suspicious(d):
        score += 4
        reasons.append("phone_fake")

    # 4. Сообщение
    msg = str(post.get("message") or "").strip().lower()
    if msg:
        if URL_RE.search(msg):
            score += 3
            reasons.append("url")
        if EMAIL_RE.search(msg):
            score += 3
            reasons.append("email")
        if PHONE_IN_MSG_RE.search(msg):
            score += 2
            reasons.append("phone_in_msg")
        for w in BAD_A:
            if w in msg:
                score += 3
                reasons.append("word:" + w)
        for w in BAD_B:
            if w in msg:
                score += 2
                reasons.append("word:" + w)

    # 5. Лимит частоты по IP
    count, last = _ip_log(ip, now)
    if count > 5:
        score += 5
        reasons.append("rate_ip")
    elif last > 0 and now - last < 10:
        score += 2
        reasons.append("burst")

    # 6. Дубли телефона за 24 ч (мягко +2)
    if phone_ok and _phone_log(d, now):
        score += 2
        reasons.append("dup_phone")

    is_spam = score >= 3
    if is_spam:
        _log("reject ip=%s score=%d reasons=%s phone=%s msg=%s" % (
            ip, score, ",".join(reasons), d if phone_ok else "bad", msg[:60]))
    return is_spam, ",".join(reasons)
