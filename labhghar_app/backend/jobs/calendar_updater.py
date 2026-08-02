"""
Background job that automatically updates the government events calendar.
Runs every 24 hours to:
1. Scrape new events from government sources
2. Auto-expire past events
3. Update event statuses based on dates
4. Notify users about upcoming events
"""
import logging
from datetime import date, datetime, timedelta
from database import supabase
from scrapers.calendar_events import scrape_all_calendar_events

logger = logging.getLogger("calendar_updater")


def auto_expire_events():
    """Mark past events as completed and deactivate them."""
    today = str(date.today())
    try:
        result = (
            supabase.table("calendar_events")
            .update({"status": "completed", "is_active": False})
            .lt("end_date", today)
            .eq("is_active", True)
            .execute()
        )
        count = len(result.data) if result.data else 0
        if count > 0:
            logger.info(f"Auto-expired {count} calendar events")
        return count
    except Exception as e:
        logger.error(f"Error auto-expiring events: {e}")
        return 0


def update_event_statuses():
    """Update event statuses based on current date."""
    today = date.today()
    today_str = str(today)
    tomorrow_str = str(today + timedelta(days=1))
    three_days = str(today + timedelta(days=3))

    updated = 0

    try:
        result = (
            supabase.table("calendar_events")
            .update({"status": "closing_soon"})
            .not_.is_("last_date", "null")
            .lte("last_date", three_days)
            .gte("last_date", today_str)
            .eq("is_active", True)
            .execute()
        )
        updated += len(result.data) if result.data else 0
    except Exception as e:
        logger.error(f"Error marking closing_soon: {e}")

    try:
        result = (
            supabase.table("calendar_events")
            .update({"status": "starting_soon"})
            .eq("start_date", tomorrow_str)
            .eq("is_active", True)
            .execute()
        )
        updated += len(result.data) if result.data else 0
    except Exception as e:
        logger.error(f"Error marking starting_soon: {e}")

    try:
        result = (
            supabase.table("calendar_events")
            .update({"status": "open"})
            .lte("start_date", today_str)
            .neq("status", "closing_soon")
            .neq("status", "completed")
            .eq("is_active", True)
            .execute()
        )
        updated += len(result.data) if result.data else 0
    except Exception as e:
        logger.error(f"Error marking open: {e}")

    if updated > 0:
        logger.info(f"Updated {updated} event statuses")
    return updated


def scrape_and_update_events():
    """Scrape new events and upsert into database using batch operations."""
    try:
        scraped = scrape_all_calendar_events()
        if not scraped:
            return {"added": 0, "updated": 0, "total_scraped": 0}

        existing_titles = set()
        try:
            existing = (
                supabase.table("calendar_events")
                .select("title, start_date")
                .execute()
            )
            if existing.data:
                existing_titles = {
                    (e["title"], e.get("start_date")) for e in existing.data
                }
        except Exception as e:
            logger.warning(f"Could not fetch existing events: {e}")

        added = 0
        updated = 0

        batch_insert = []
        batch_update = []

        for e in scraped:
            key = (e["title"], e.get("start_date"))
            row = {
                "title": e["title"],
                "title_hi": e.get("title_hi", ""),
                "description": e.get("description", ""),
                "description_hi": e.get("description_hi", ""),
                "event_type": e["event_type"],
                "category": e.get("category", "General"),
                "start_date": e["start_date"],
                "end_date": e.get("end_date"),
                "status": e.get("status", "upcoming"),
                "source": e.get("source", ""),
                "official_link": e.get("official_link", ""),
                "is_active": True,
            }

            if key in existing_titles:
                batch_update.append(row)
            else:
                batch_insert.append(row)

        for row in batch_insert:
            try:
                supabase.table("calendar_events").insert(row).execute()
                added += 1
            except Exception:
                continue

        for row in batch_update:
            try:
                supabase.table("calendar_events").update({
                    "description": row["description"],
                    "description_hi": row["description_hi"],
                    "status": row["status"],
                    "source": row["source"],
                    "official_link": row["official_link"],
                }).eq("title", row["title"]).eq("start_date", row["start_date"]).execute()
                updated += 1
            except Exception:
                continue

        logger.info(f"Calendar scrape: {len(scraped)} total, {added} added, {updated} updated")
        return {"added": added, "updated": updated, "total_scraped": len(scraped)}
    except Exception as e:
        logger.error(f"Error scraping calendar events: {e}")
        return {"added": 0, "updated": 0, "error": str(e)}


def notify_upcoming_events():
    """Send notifications for events happening soon."""
    today = date.today()
    tomorrow = today + timedelta(days=1)

    try:
        tomorrow_events = (
            supabase.table("calendar_events")
            .select("id, title, title_hi, event_type, category")
            .eq("is_active", True)
            .eq("start_date", str(tomorrow))
            .execute()
        )
        if not tomorrow_events.data:
            return 0

        users = supabase.table("users").select("id").execute()
        if not users.data:
            return 0

        notifications = []
        for event in tomorrow_events.data:
            for user in users.data:
                notifications.append({
                    "user_id": user["id"],
                    "title": f"Tomorrow: {event['title'][:80]}",
                    "message": f"A {event.get('category', 'government')} event is happening tomorrow. Don't miss it!",
                    "type": "calendar_event",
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

        logger.info(f"Sent {sent} upcoming event notifications")
        return sent
    except Exception as e:
        logger.error(f"Error sending event notifications: {e}")
        return 0


def run_calendar_update():
    """Run the complete calendar update cycle."""
    logger.info("Starting scheduled calendar update...")

    expired = auto_expire_events()
    statuses = update_event_statuses()
    scrape_result = scrape_and_update_events()
    notified = notify_upcoming_events()

    summary = {
        "expired": expired,
        "statuses_updated": statuses,
        "scraped": scrape_result,
        "notifications_sent": notified,
    }
    logger.info(f"Calendar update complete: {summary}")
    return summary
