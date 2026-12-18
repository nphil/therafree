"""Usage accounting: last session, last used and used today.

Pure: every method takes the current local time, so tests drive the clock.

A *session* is the running time within one switched-on period; a pause shorter than
``PAUSE_MERGE`` seconds does not split it. Used today counts running seconds per local day and
starts again at local midnight (time that spans midnight is split at it).
"""

from __future__ import annotations

from datetime import date, datetime, time, timedelta

PAUSE_MERGE = 30.0


class UsageTracker:
    """Accumulates running time from a stream of (running, now) observations."""

    def __init__(self) -> None:
        self.day: date | None = None
        self.today_seconds = 0.0
        self.last_session_seconds: float | None = None
        self.last_used: datetime | None = None
        self._run_since: datetime | None = None
        self._session_seconds = 0.0
        self._session_active = False
        self._gap_since: datetime | None = None

    @property
    def running(self) -> bool:
        return self._run_since is not None

    # -- restore -----------------------------------------------------------------------
    def restore_today(self, seconds: float, day: date) -> None:
        """Seed used-today from the last stored value (only if nothing was counted yet)."""
        if self.day is None and self.today_seconds == 0:
            self.day = day
            self.today_seconds = float(seconds)

    def restore_last_session(self, seconds: float) -> None:
        if self.last_session_seconds is None:
            self.last_session_seconds = float(seconds)

    def restore_last_used(self, when: datetime) -> None:
        if self.last_used is None:
            self.last_used = when

    # -- observations ------------------------------------------------------------------
    def update(self, running: bool, now: datetime) -> None:
        """Record that the gun is (not) running at ``now``."""
        self._accrue(now)
        if self.day != now.date():
            self.day = now.date()
            self.today_seconds = 0.0
        if running:
            if self._run_since is None:
                self._run_since = now
                if not self._session_active:
                    self._session_active = True
                    self._session_seconds = 0.0
                self._gap_since = None
                self.last_used = now
        else:
            if self._run_since is not None:
                self._run_since = None
                self._gap_since = now
                self.last_used = now
            if (
                self._session_active
                and self._gap_since is not None
                and (now - self._gap_since).total_seconds() >= PAUSE_MERGE
            ):
                self._close()

    def end(self, now: datetime) -> None:
        """The gun switched off (link ended by the device): close the session now."""
        self.update(False, now)
        if self._session_active:
            self._close()

    # -- internals ---------------------------------------------------------------------
    def _close(self) -> None:
        self.last_session_seconds = self._session_seconds
        if self._gap_since is not None:
            self.last_used = self._gap_since
        self._session_active = False
        self._gap_since = None

    def _accrue(self, now: datetime) -> None:
        start = self._run_since
        if start is None:
            return
        while start.date() < now.date():
            midnight = datetime.combine(start.date() + timedelta(days=1), time.min, tzinfo=start.tzinfo)
            self._add(start.date(), (midnight - start).total_seconds())
            start = midnight
        self._add(now.date(), max((now - start).total_seconds(), 0.0))
        self._run_since = now

    def _add(self, day: date, seconds: float) -> None:
        if self.day != day:
            self.day = day
            self.today_seconds = 0.0
        self.today_seconds += seconds
        self._session_seconds += seconds
