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
    """Scrape new events and upsert into database."""
    try:
        scraped = scrape_all_calendar_events()
        added = 0
        updated = 0

        for e in scraped:
            try:
                existing = (
                    supabase.table("calendar_events")
                    .select("id")
                    .eq("title", e["title"])
                    .eq("start_date", e["start_date"])
                    .execute()
                )
                if existing.data:
                    supabase.table("calendar_events").update({
                        "description": e.get("description", ""),
                        "description_hi": e.get("description_hi", ""),
                        "end_date": e.get("end_date"),
                        "last_date": e.get("last_date"),
                        "status": e.get("status", "upcoming"),
                        "department": e.get("department", ""),
                        "department_hi": e.get("department_hi", ""),
                        "organization": e.get("organization", ""),
                        "source": e.get("source", ""),
                        "source_url": e.get("source_url", ""),
                        "official_link": e.get("official_link", ""),
                        "apply_link": e.get("apply_link", ""),
                        "result_link": e.get("result_link", ""),
                        "eligibility": e.get("eligibility", ""),
                        "eligibility_hi": e.get("eligibility_hi", ""),
                        "venue": e.get("venue", ""),
                        "venue_hi": e.get("venue_hi", ""),
                        "source_updated_at": "now()",
                    }).eq("id", existing.data[0]["id"]).execute()
                    updated += 1
                else:
                    supabase.table("calendar_events").insert({
                        "title": e["title"],
                        "title_hi": e.get("title_hi", ""),
                        "description": e.get("description", ""),
                        "description_hi": e.get("description_hi", ""),
                        "event_type": e["event_type"],
                        "category": e.get("category", "General"),
                        "sub_type": e.get("sub_type", ""),
                        "sub_type_hi": e.get("sub_type_hi", ""),
                        "start_date": e["start_date"],
                        "end_date": e.get("end_date"),
                        "last_date": e.get("last_date"),
                        "event_time": e.get("event_time", ""),
                        "status": e.get("status", "upcoming"),
                        "department": e.get("department", ""),
                        "department_hi": e.get("department_hi", ""),
                        "organization": e.get("organization", ""),
                        "source": e.get("source", ""),
                        "source_url": e.get("source_url", ""),
                        "eligibility": e.get("eligibility", ""),
                        "eligibility_hi": e.get("eligibility_hi", ""),
                        "documents": e.get("documents", []),
                        "official_link": e.get("official_link", ""),
                        "apply_link": e.get("apply_link", ""),
                        "result_link": e.get("result_link", ""),
                        "notification_link": e.get("notification_link", ""),
                        "venue": e.get("venue", ""),
                        "venue_hi": e.get("venue_hi", ""),
                        "latitude": e.get("latitude"),
                        "longitude": e.get("longitude"),
                        "state": e.get("state", "national"),
                        "district": e.get("district", ""),
                        "target_audience": e.get("target_audience", ["all"]),
                        "is_active": True,
                        "is_featured": e.get("is_featured", False),
                        "priority": e.get("priority", 0),
                    }).execute()
                    added += 1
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

        notifications_sent = 0
        for event in tomorrow_events.data:
            for user in users.data:
                try:
                    supabase.table("notifications").insert({
                        "user_id": user["id"],
                        "title": f"Tomorrow: {event['title'][:80]}",
                        "message": f"A {event.get('category', 'government')} event is happening tomorrow. Don't miss it!",
                        "type": "calendar_event",
                    }).execute()
                    notifications_sent += 1
                except Exception:
                    continue

        logger.info(f"Sent {notifications_sent} upcoming event notifications")
        return notifications_sent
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
