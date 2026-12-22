import json
import pathlib
import random
import shutil
import subprocess

import pytest

from parainlet import metrics

ROOT = pathlib.Path(__file__).parents[1]


@pytest.mark.req("PI-01")
def test_ke_efficiency_from_first_principles(evidence):
    # Expand the exit air back to ambient pressure and compare speeds squared
    rnd, worst = random.Random(4), 0
    for _ in range(200):
        g, M0, recovery = rnd.uniform(1.2, 1.67), rnd.uniform(1.5, 8), rnd.uniform(.3, 1)
        tt = 1 + (g - 1) / 2 * M0 ** 2                   # total over ambient temperature
        pt = recovery * tt ** (g / (g - 1))              # exit total over ambient pressure
        Tx = tt / pt ** ((g - 1) / g)                    # temperature after the expansion
        worst = max(worst, abs((tt - Tx) / (tt - 1) - metrics.ke_efficiency(M0, recovery, g)))
    assert worst < 1e-9
    evidence(f"200 random inlets against the energy balance: largest difference {worst:.0e}")


@pytest.mark.req("PI-01")
def test_perfect_inlet_has_no_loss():
    assert metrics.ke_efficiency(3, 1.0) == 1


def run_js(tmp_path, **jobs):
    if not shutil.which("node"):
        pytest.skip("Node.js is not installed")
    f = tmp_path / "jobs.json"
    f.write_text(json.dumps(jobs), encoding="utf-8")
    out = subprocess.check_output(["node", str(ROOT / "tools/run_js.js"), str(f)])
    return json.loads(out.decode("utf-8"))


FIELDS = "gamma mach pr_th pt_i pt_e pt_max pt_min pt_avg tt_i tt_e t_i t_e".split()
DEMO = dict(zip(FIELDS, (1.4, 3, .9, 101325, 84000, 87500, 80500, 84000, 300, 300, 107.1, 285.7)))


@pytest.mark.req("PI-02")
def test_comparison_matches_python(evidence, tmp_path):
    rnd, sets = random.Random(7), []
    for _ in range(200):
        t, p = rnd.uniform(200, 400), rnd.uniform(1e4, 2e5)
        sets.append(dict(gamma=rnd.uniform(1.2, 1.67), mach=rnd.uniform(.5, 8), pr_th=rnd.uniform(.5, 1),
                         pt_i=p, pt_e=p * rnd.uniform(.1, 1), pt_max=1.1 * p, pt_min=.9 * p, pt_avg=p,
                         tt_i=t, tt_e=t * rnd.uniform(1, 1.3), t_i=t / 3, t_e=t * .9))
    worst = 0
    for d, w in zip(sets, run_js(tmp_path, calc=sets)["calc"]):
        rec, tt = d["pt_e"] / d["pt_i"], d["tt_e"] / d["tt_i"]
        ke = metrics.ke_efficiency(d["mach"], rec, d["gamma"], tt)
        comp = metrics.compression_efficiency(d["mach"], rec, d["t_e"] / d["t_i"], d["gamma"], tt)
        score = 100 * (.4 * rec + .3 * min(1, max(0, ke)) + .3 * .8)
        pairs = ((rec, "recovery"), (ke, "ke"), (comp, "comp"), (metrics.mil_e_5008b(d["mach"]), "mil"),
                 (rec / d["pr_th"], "shock"), (.2, "distortion"), (score, "score"))
        worst = max(worst, *(abs(a - w[k]) for a, k in pairs))
    assert worst < 1e-9
    evidence(f"200 random results: largest difference {worst:.0e}")


@pytest.mark.req("PI-03")
def test_missing_values_leave_results_empty(evidence, tmp_path):
    needs = dict(recovery="pt_i pt_e", ke="mach gamma pt_i pt_e", comp="mach gamma pt_i pt_e t_i t_e",
                 shock="pt_i pt_e pr_th", distortion="pt_max pt_min pt_avg",
                 score="mach gamma pt_i pt_e pt_max pt_min pt_avg")
    out = run_js(tmp_path, calc=[dict(DEMO, **{f: None}) for f in FIELDS])["calc"]
    for f, r in zip(FIELDS, out):
        for k, used in needs.items():
            assert (r[k] is None) == (f in used.split()), (f, k)
    evidence("Each of the 12 inputs removed in turn: only the results that need it go empty")


def test_corrected_formula_and_warnings(tmp_path):
    hot = dict(DEMO, t_e=350)
    r = run_js(tmp_path, calc=[dict(DEMO, mach=5, pt_i=1, pt_e=.2791, t_i=50), hot, DEMO])["calc"]
    assert round(r[0]["ke"], 4) == .9120
    assert len(r[1]["problems"]) == 1 and not r[2]["problems"]


@pytest.mark.req("PI-04")
def test_csv_round_trip(evidence, tmp_path):
    inlets = [dict(DEMO, name='Ramp, "sharp" lip'), dict(DEMO, name="Größe", pt_max=None, mach=2.25)]
    text = run_js(tmp_path, trip=inlets)["trip"]
    v2 = "name," + ",".join(FIELDS) + "\nA,1.4,2.0,0.98,101325.0,95000.0,98000.0,92000.0,95000.0,300.0,300.0,166.7,285.7\n"
    out = run_js(tmp_path, csv=[text, v2, v2.replace(",", ";"), v2.replace("0.98", "x"), "name\nA\n"])["csv"]
    assert out[0] == inlets
    assert out[1] == out[2] and out[1][0]["pt_e"] == 95000
    assert "not a number" in out[3] and "missing" in out[4]
    evidence("Names with commas, quotes and accents, and empty cells, survive export and import")
    evidence("A version 2 file opens, and a broken file is refused with the reason")


def test_old_address_points_to_the_new_one():
    testing = pytest.importorskip("streamlit.testing.v1")
    assert not testing.AppTest.from_file(str(ROOT / "inlet.py"), default_timeout=30).run().exception
