import time
import logging
import re
import requests
import urllib3
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import List, Dict, Callable, Optional, Tuple

urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

logger = logging.getLogger("labhghar.scraper")

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
    "Accept-Language": "en-US,en;q=0.9,hi;q=0.8",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
}


def retry(max_attempts: int = 3, base_delay: float = 2.0, backoff: float = 2.0):
    def decorator(func):
        def wrapper(*args, **kwargs):
            last_exception = None
            for attempt in range(max_attempts):
                try:
                    return func(*args, **kwargs)
                except Exception as e:
                    last_exception = e
                    if attempt < max_attempts - 1:
                        delay = base_delay * (backoff ** attempt)
                        logger.warning(
                            f"{func.__name__} attempt {attempt + 1}/{max_attempts} failed: {e}. "
                            f"Retrying in {delay:.1f}s..."
                        )
                        time.sleep(delay)
                    else:
                        logger.error(
                            f"{func.__name__} failed after {max_attempts} attempts: {e}"
                        )
            raise last_exception
        wrapper.__name__ = func.__name__
        wrapper.__doc__ = func.__doc__
        return wrapper
    return decorator


def safe_request(url: str, timeout: int = 20, retries: int = 3) -> Optional[requests.Response]:
    for attempt in range(retries):
        try:
            resp = requests.get(url, headers=HEADERS, timeout=timeout, verify=False)
            resp.raise_for_status()
            return resp
        except requests.exceptions.Timeout:
            logger.warning(f"Timeout fetching {url} (attempt {attempt + 1}/{retries})")
        except requests.exceptions.ConnectionError:
            logger.warning(f"Connection error fetching {url} (attempt {attempt + 1}/{retries})")
        except requests.exceptions.HTTPError as e:
            logger.warning(f"HTTP {e.response.status_code} for {url} (attempt {attempt + 1}/{retries})")
            if e.response.status_code < 500:
                return None
        except Exception as e:
            logger.warning(f"Error fetching {url}: {e} (attempt {attempt + 1}/{retries})")
        if attempt < retries - 1:
            time.sleep(2.0 * (2 ** attempt))
    return None


def run_parallel(tasks: List[Tuple[str, Callable]], max_workers: int = 8) -> Dict[str, list]:
    results = {}
    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        future_to_name = {
            executor.submit(_run_task, name, func): name
            for name, func in tasks
        }
        for future in as_completed(future_to_name):
            name = future_to_name[future]
            try:
                results[name] = future.result()
            except Exception as e:
                logger.error(f"Task {name} raised exception: {e}")
                results[name] = []
    return results


def _run_task(name: str, func: Callable) -> list:
    start = time.time()
    try:
        result = func()
        duration = time.time() - start
        logger.info(f"[{name}] Scraped {len(result)} items in {duration:.1f}s")
        return result
    except Exception as e:
        duration = time.time() - start
        logger.error(f"[{name}] Failed after {duration:.1f}s: {e}")
        return []


def dedup_updates(updates: List[Dict]) -> List[Dict]:
    seen = set()
    unique = []
    for u in updates:
        key = (u.get("type", ""), u.get("source", ""), u.get("title_en", "")[:60].lower())
        if key not in seen:
            seen.add(key)
            unique.append(u)
    return unique


BOILERPLATE_KEYWORDS = (
    "loading", "skip to", "screen reader", "content sources", "india portal 2.0",
    "translationdisclaimer", "disclaimer", "contact us", "site map", "sitemap",
    "privacy", "terms & conditions", "terms and conditions", "accessibility",
    "frequently asked", "faqs", "about us", "about-us", "cookies", "visitor counter",
    "last updated", "hyperlink", "copyright", "©", "हिन्दी", "स्क्रीन रीडर",
    "के बारे में", "संपर्क", "गोपनीयता", "उपयोग संबंधी", "शर्तें",
)


def is_boilerplate(text: str) -> bool:
    t = (text or "").lower()
    return len(t) < 10 or any(k in t for k in BOILERPLATE_KEYWORDS)


SAFE_FILTER_RE = re.compile(r"^[A-Za-z0-9 _\-/]+$")


def safe_filter_value(value) -> Optional[str]:
    """Sanitize user input before embedding it in PostgREST filter strings."""
    if value is None:
        return None
    value = str(value).strip()
    if not value or not SAFE_FILTER_RE.match(value):
        return None
    return value
