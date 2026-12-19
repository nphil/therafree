"""The pressure smoother against force readings recorded from the real gun (2026-12-18, firmware 3.2.3)."""

from custom_components.therafree.pressure import ForceSmoother

# One reading per status reply, unloaded, then a light press, a hard press, and the head lifted off.
UNLOADED = [0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1]
LIGHT = [6, 6, 10, 6, 8, 10, 10, 8, 6, 8, 6, 5, 7, 7, 9]
HARD = [11, 7, 9, 10, 13, 14, 14, 11, 13, 11, 11, 11, 13, 14]
RELEASED = [8, 8, 0, 0, 0, 0]


def run(readings: list[int], smoother: ForceSmoother) -> list[int]:
    return [smoother.add(force) for force in readings]


def test_steady_hand_reads_steady():
    smoother = ForceSmoother()
    assert set(run(UNLOADED, smoother)) == {0}
    light = run(LIGHT, smoother)
    hard = run(HARD, smoother)
    # Raw light readings span 5 to 10 lb and hard ones 7 to 14 lb; once settled the shown value stays within 2 lb.
    assert max(light[6:]) - min(light[6:]) <= 2
    assert max(hard[7:]) - min(hard[7:]) <= 2
    assert 6 <= light[-1] <= 8 and 11 <= hard[-1] <= 13


def test_lifting_the_head_shows_zero_at_once():
    smoother = ForceSmoother()
    run(HARD, smoother)
    shown = run(RELEASED, smoother)
    assert shown[2] > 0 and shown[3] == 0  # the second zero in a row


def test_pressing_shows_within_a_second():
    smoother = ForceSmoother()
    run(UNLOADED, smoother)
    shown = run([12] * 5, smoother)
    assert shown[2] > 0 and shown[4] >= 8  # something after 0.75 s, most of it after 1.25 s


def test_small_change_follows_within_a_second():
    smoother = ForceSmoother()
    run([9] * 12, smoother)
    shown = run([12] * 5, smoother)
    assert shown[1] > 9 and shown[4] == 12  # moving after two replies (0.5 s), there after five (1.25 s)


def test_reset_forgets_everything():
    smoother = ForceSmoother()
    run(HARD, smoother)
    smoother.reset()
    assert smoother.value is None
    assert smoother.add(5) == 5
