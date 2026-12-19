"""Steady pressure from a noisy force reading.

The gun reports the force on the head about four times a second, and under a steady hand the reading jumps by
2 to 4 lb from one reply to the next (measured live: 11, 13, 14, 14, 11, 13, 11, 8 lb pressing hard and still).
Shown raw, the meter flickers. The Therabody app hides most of it behind six coarse segments; the card also shows
the number, so the reading is smoothed here:

1. the median of the last three readings (about 0.75 s) drops single spikes;
2. an exponential average of that median settles the rest;
3. the shown value moves only when the average is at least 0.75 lb away from it, so it does not flip between
   neighbouring values, yet a 2 to 3 lb change shows within about a second;
4. two zero readings in a row (the head lifted off) show 0 at once, without waiting for the average.
"""

from __future__ import annotations

from collections import deque
from statistics import median

WINDOW = 3
ALPHA = 0.5  # weight of each new median; at four readings a second this settles in about a second
DEADBAND = 0.75  # pounds the average must move before the shown value follows
RELEASE_ZEROS = 2


class ForceSmoother:
    """Feed every raw reading while the motor runs; read ``value``. ``reset`` when it stops."""

    def __init__(self) -> None:
        self._window: deque[int] = deque(maxlen=WINDOW)
        self._average: float | None = None
        self._zeros = 0
        self.value: int | None = None

    def reset(self) -> None:
        self._window.clear()
        self._average = None
        self._zeros = 0
        self.value = None

    def add(self, force: int) -> int:
        """Add one reading and return the value to show (whole pounds)."""
        force = max(force, 0)
        self._window.append(force)
        self._zeros = self._zeros + 1 if force == 0 else 0
        if self._zeros >= RELEASE_ZEROS:
            self._window.clear()
            self._window.append(0)
            self._average = 0.0
            self.value = 0
            return 0
        middle = float(median(self._window))
        self._average = middle if self._average is None else self._average + ALPHA * (middle - self._average)
        if self.value is None or abs(self._average - self.value) >= DEADBAND:
            self.value = round(self._average)
        return self.value
