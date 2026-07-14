"""
Background job that automatically updates government schemes.
Runs every 6 hours to:
1. Auto-close expired schemes
2. Mark schemes closing soon
3. Scrape new schemes from government sources
4. Notify relevant users about new schemes
"""
import logging
from datetime import date, datetime, timedelta, timezone
from database import supabase
from scrapers.schemes import scrape_schemes

logger = logging.getLogger("scheme_updater")


def auto_close_expired_schemes():
    """Set status='closed' and is_active=false for schemes past their deadline."""
    today = str(date.today())
    try:
        result = (
            supabase.table("schemes")
            .update({"status": "closed", "is_active": False})
            .lt("last_date_to_apply", today)
            .eq("is_active", True)
            .execute()
        )
        count = len(result.data) if result.data else 0
        if count > 0:
            logger.info(f"Auto-closed {count} expired schemes")
        return count
    except Exception as e:
        logger.error(f"Error auto-closing schemes: {e}")
        return 0


def mark_closing_soon():
    """Mark schemes closing within 14 days as 'closing_soon'."""
    today = date.today()
    closing_date = str(today + timedelta(days=14))
    today_str = str(today)
    try:
        result = (
            supabase.table("schemes")
            .update({"status": "closing_soon"})
            .lte("last_date_to_apply", closing_date)
            .gte("last_date_to_apply", today_str)
            .eq("is_active", True)
            .execute()
        )
        count = len(result.data) if result.data else 0
        if count > 0:
            logger.info(f"Marked {count} schemes as closing_soon")
        return count
    except Exception as e:
        logger.error(f"Error marking closing_soon: {e}")
        return 0


def mark_recently_launched():
    """Mark schemes launched within last 30 days as 'recently_launched'."""
    today = date.today()
    thirty_days_ago = str(today - timedelta(days=30))
    today_str = str(today)
    try:
        result = (
            supabase.table("schemes")
            .update({"status": "recently_launched"})
            .gte("start_date", thirty_days_ago)
            .lte("start_date", today_str)
            .eq("is_active", True)
            .eq("status", "open")
            .execute()
        )
        count = len(result.data) if result.data else 0
        if count > 0:
            logger.info(f"Marked {count} schemes as recently_launched")
        return count
    except Exception as e:
        logger.error(f"Error marking recently_launched: {e}")
        return 0


def scrape_and_update_schemes():
    """Scrape new schemes and upsert into database using batch operations."""
    try:
        scraped = scrape_schemes(force=True)
        if not scraped:
            return {"added": 0, "updated": 0, "total_scraped": 0}

        existing_titles = set()
        try:
            existing = (
                supabase.table("schemes")
                .select("title")
                .execute()
            )
            if existing.data:
                existing_titles = {e["title"] for e in existing.data}
        except Exception as e:
            logger.warning(f"Could not fetch existing schemes: {e}")

        added = 0
        updated = 0

        for s in scraped:
            try:
                if s["title"] in existing_titles:
                    supabase.table("schemes").update({
                        "description": s.get("description", ""),
                        "description_hi": s.get("description_hi", ""),
                        "benefit": s.get("benefit", ""),
                        "benefit_hi": s.get("benefit_hi", ""),
                        "official_link": s.get("official_link", ""),
                        "apply_link": s.get("apply_link", ""),
                        "is_active": True,
                        "source": s.get("source", ""),
                        "scheme_level": s.get("scheme_level", "central"),
                        "start_date": s.get("start_date"),
                        "last_date_to_apply": s.get("last_date_to_apply"),
                    }).eq("title", s["title"]).execute()
                    updated += 1
                else:
                    supabase.table("schemes").insert({
                        "title": s["title"],
                        "title_hi": s.get("title_hi", s["title"]),
                        "category": s.get("category", "General"),
                        "state": s.get("state", "national"),
                        "benefit": s.get("benefit", ""),
                        "benefit_hi": s.get("benefit_hi", ""),
                        "department": s.get("department", ""),
                        "department_hi": s.get("department_hi", ""),
                        "max_age": s.get("max_age", 65),
                        "gender": s.get("gender", "All"),
                        "income": s.get("income", ""),
                        "education": s.get("education", ""),
                        "employment": s.get("employment", ""),
                        "scheme_type": s.get("scheme_type", ""),
                        "minority": s.get("minority", "No"),
                        "disability": s.get("disability", "Any"),
                        "marital_status": s.get("marital_status", "Any"),
                        "children": s.get("children", "Any"),
                        "family_income": s.get("family_income", "Any"),
                        "urban_rural": s.get("urban_rural", "Any"),
                        "farmer_type": s.get("farmer_type", "Any"),
                        "occupation": s.get("occupation", "Any"),
                        "description": s.get("description", ""),
                        "description_hi": s.get("description_hi", ""),
                        "documents": s.get("documents", []),
                        "official_link": s.get("official_link", ""),
                        "apply_link": s.get("apply_link", ""),
                        "is_active": True,
                        "source": s.get("source", ""),
                        "scheme_level": s.get("scheme_level", "central"),
                        "start_date": s.get("start_date"),
                        "last_date_to_apply": s.get("last_date_to_apply"),
                        "status": "recently_launched",
                    }).execute()
                    added += 1
            except Exception:
                continue

        logger.info(f"Scraped: {len(scraped)}, Added: {added}, Updated: {updated}")
        return {"added": added, "updated": updated, "total_scraped": len(scraped)}
    except Exception as e:
        logger.error(f"Error scraping schemes: {e}")
        return {"added": 0, "updated": 0, "error": str(e)}


def notify_users_new_schemes(new_count):
    """Send push notifications to relevant users about new schemes."""
    if new_count <= 0:
        return
    try:
        one_hour_ago = (datetime.now(timezone.utc) - timedelta(hours=1)).isoformat()

        recent = (
            supabase.table("schemes")
            .select("id, title, title_hi, category, state, scheme_level")
            .gte("created_at", one_hour_ago)
            .eq("is_active", True)
            .execute()
        )

        if not recent.data:
            return

        users = supabase.table("users").select("id, state, category").execute()
        if not users.data:
            return

        notifications = []
        for scheme in recent.data:
            for user in users.data:
                is_relevant = (
                    scheme.get("state") == "national"
                    or scheme.get("state") == user.get("state")
                )
                if not is_relevant:
                    continue
                notifications.append({
                    "user_id": user["id"],
                    "title": f"New Scheme: {scheme['title'][:80]}",
                    "message": f"A new {scheme.get('category', '')} scheme is now available. Check it out!",
                    "type": "scheme_update",
                })

        sent = 0
        batch_size = 50
        for i in range(0, len(notifications), batch_size):
            batch = notifications[i:i + batch_size]
            try:
                supabase.table("notifications").insert(batch).execute()
                sent += len(batch)
            except Exception:
                for n in batch:
                    try:
                        supabase.table("notifications").insert(n).execute()
                        sent += 1
                    except Exception:
                        continue

        logger.info(f"Sent {sent} scheme notifications")
    except Exception as e:
        logger.error(f"Error sending notifications: {e}")


def run_full_update():
    """Run the complete scheme update cycle."""
    logger.info("Starting scheduled scheme update...")

    closed = auto_close_expired_schemes()
    closing = mark_closing_soon()
    recent = mark_recently_launched()
    scrape_result = scrape_and_update_schemes()
    notify_users_new_schemes(scrape_result.get("added", 0))

    summary = {
        "closed": closed,
        "closing_soon": closing,
        "recently_launched": recent,
        "scraped": scrape_result,
    }
    logger.info(f"Update complete: {summary}")
    return summary
