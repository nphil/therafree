"""Usage accounting with a driven clock."""

from datetime import datetime, timedelta, timezone

from custom_components.therafree.usage import UsageTracker

TZ = timezone(timedelta(hours=2))
T0 = datetime(2026, 12, 17, 10, 0, 0, tzinfo=TZ)


def at(seconds: float) -> datetime:
    return T0 + timedelta(seconds=seconds)


def test_session_and_today():
    u = UsageTracker()
    u.update(False, at(0))
    u.update(True, at(5))
    u.update(True, at(65))
    u.update(False, at(125))
    assert u.today_seconds == 120
    assert u.last_session_seconds is None  # a pause that may still resume
    u.update(False, at(125 + 31))
    assert u.last_session_seconds == 120
    assert u.last_used == at(125)


def test_short_pause_merges_into_one_session():
    u = UsageTracker()
    u.update(True, at(0))
    u.update(False, at(60))
    u.update(True, at(80))  # 20 s pause
    u.update(False, at(140))
    u.end(at(145))
    assert u.last_session_seconds == 120 and u.today_seconds == 120


def test_long_pause_splits_sessions():
    u = UsageTracker()
    u.update(True, at(0))
    u.update(False, at(10))
    u.update(False, at(50))
    assert u.last_session_seconds == 10
    u.update(True, at(60))
    u.update(False, at(100))
    u.end(at(101))
    assert u.last_session_seconds == 40 and u.today_seconds == 50


def test_switch_off_closes_running_session():
    u = UsageTracker()
    u.update(True, at(0))
    u.end(at(90))
    assert u.last_session_seconds == 90 and u.last_used == at(90)


def test_midnight_reset_and_split():
    u = UsageTracker()
    start = datetime(2026, 12, 17, 23, 59, 0, tzinfo=TZ)
    u.update(True, start)
    u.update(True, start + timedelta(seconds=30))
    # a tick after midnight splits the running stretch at midnight
    u.update(True, datetime(2026, 12, 18, 0, 0, 20, tzinfo=TZ))
    assert u.day.isoformat() == "2026-12-18"
    assert u.today_seconds == 20
    u.end(datetime(2026, 12, 18, 0, 0, 50, tzinfo=TZ))
    assert u.today_seconds == 50
    assert u.last_session_seconds == 110


def test_idle_midnight_resets_today():
    u = UsageTracker()
    u.update(True, at(0))
    u.update(False, at(600))
    assert u.today_seconds == 600
    u.update(False, datetime(2026, 12, 18, 0, 0, 0, tzinfo=TZ))
    assert u.today_seconds == 0


def test_restore_only_when_empty():
    u = UsageTracker()
    u.restore_today(300, at(0).date())
    u.restore_last_session(42)
    u.update(False, at(10))
    assert u.today_seconds == 300 and u.last_session_seconds == 42
    u.restore_today(5, at(0).date())
    assert u.today_seconds == 300
