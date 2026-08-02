import logging
import xml.etree.ElementTree as ET
from datetime import datetime
from typing import List, Dict, Optional

from scrapers.utils import safe_request

logger = logging.getLogger("labhghar.scraper.rss")


def parse_rss_feed(url: str, source_name: str, max_items: int = 20) -> List[Dict]:
    resp = safe_request(url, timeout=20)
    if not resp:
        logger.warning(f"[{source_name}] Failed to fetch RSS feed: {url}")
        return []

    items = []
    try:
        xml_text = resp.content.decode("utf-8", errors="replace").lstrip("\ufeff")
        root = ET.fromstring(xml_text)
        channel = root.find("channel")
        if channel is None:
            logger.warning(f"[{source_name}] No <channel> found in RSS")
            return []

        for item in channel.findall("item")[:max_items]:
            title = _get_text(item, "title")
            link = _get_text(item, "link")
            description = _get_text(item, "description")
            pub_date = _get_text(item, "pubDate")

            if not title:
                continue

            parsed_date = _parse_rss_date(pub_date)

            items.append({
                "title": title[:150],
                "link": link,
                "description": _clean_html(description)[:200] if description else "",
                "pub_date": parsed_date or datetime.now().strftime("%Y-%m-%d"),
                "source": source_name,
            })

        logger.info(f"[{source_name}] Parsed {len(items)} items from RSS")
    except ET.ParseError as e:
        logger.error(f"[{source_name}] RSS XML parse error: {e}")
    except Exception as e:
        logger.error(f"[{source_name}] RSS parsing error: {e}")

    return items


def parse_pib_rss(category: str = "6", lang: str = "1", region: str = "3", max_items: int = 20) -> List[Dict]:
    url = f"https://pib.gov.in/RssMain.aspx?ModId={category}&Lang={lang}&Regid={region}"
    return parse_rss_feed(url, "PIB", max_items)


def parse_upsc_rss(max_items: int = 20) -> List[Dict]:
    return parse_rss_feed("https://www.upsc.gov.in/rss.php", "UPSC", max_items)


def _get_text(element: ET.Element, tag: str) -> Optional[str]:
    child = element.find(tag)
    if child is not None and child.text:
        return child.text.strip()
    return None


def _clean_html(text: str) -> str:
    import re
    clean = re.sub(r"<[^>]+>", "", text)
    clean = re.sub(r"\s+", " ", clean).strip()
    return clean


def _parse_rss_date(date_str: Optional[str]) -> Optional[str]:
    if not date_str:
        return None
    formats = [
        "%a, %d %b %Y %H:%M:%S %z",
        "%a, %d %b %Y %H:%M:%S %Z",
        "%Y-%m-%dT%H:%M:%S%z",
        "%Y-%m-%dT%H:%M:%SZ",
        "%Y-%m-%d %H:%M:%S",
        "%Y-%m-%d",
    ]
    for fmt in formats:
        try:
            dt = datetime.strptime(date_str.strip(), fmt)
            return dt.strftime("%Y-%m-%d")
        except ValueError:
            continue
    return None
