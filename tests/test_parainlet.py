import json
import math
import pathlib
import random
import shutil
import subprocess

import pytest
from scipy.optimize import minimize

from parainlet import gas, inlet, metrics
from parainlet.atmosphere import atmosphere

ROOT = pathlib.Path(__file__).parents[1]


def cases(n, seed, mode, low=1.8, high=8):
    """Random inlets whose shocks all stay attached."""
    rnd, out = random.Random(seed), []
    while len(out) < n:
        M = round(rnd.uniform(low, high), 3)
        ramps = [round(rnd.uniform(2, 14), 2) for _ in range(rnd.randint(1, 4))]
        try:
            out.append((M, ramps, inlet.analyse(M, ramps, mode)))
        except gas.Detached:
            pass
    return out


# NACA Report 1135, Table II: M1, M2, p2/p1, T2/T1, pt2/pt1
NORMAL = [(1.5, .7011, 2.458, 1.320, .9298), (2, .5774, 4.500, 1.687, .7209),
          (3, .4752, 10.33, 2.679, .3283), (5, .4152, 29.00, 5.800, .06172)]


@pytest.mark.req("PI-01")
@pytest.mark.req("PI-02")
def test_normal_shock_table(evidence):
    err = max(abs(got / ref - 1) for row in NORMAL
              for got, ref in zip(gas.normal_shock(row[0]), row[1:]))
    assert err < 1e-3
    evidence(f"Normal shock tables, Mach 1.5 to 5: largest difference {err:.2%}")


@pytest.mark.req("PI-02")
def test_oblique_shock_limits(evidence):
    # Maximum turning angles for attached shocks, gamma = 1.4
    ref = {2: 22.97, 3: 34.07, 5: 41.12}
    err = max(abs(gas.theta(M, gas.beta_max(M)) / t - 1) for M, t in ref.items())
    b, M2, p, T, pt = gas.oblique_shock(3, 20)
    err = max(err, *(abs(a / r - 1) for a, r in ((b, 37.76), (M2, 1.994), (p, 3.771), (pt, .7960))))
    assert err < 1e-3
    evidence(f"Oblique shock charts: largest difference {err:.2%}")


@pytest.mark.req("PI-01")
def test_total_quantities_are_consistent(evidence):
    worst = 0
    for mode in ("ramjet", "scramjet"):
        for M, _, r in cases(150, 1, mode, 1.5):
            for s in r["stations"]:
                worst = max(worst, abs(s["T"] * gas.tt_t(s["M"]) / gas.tt_t(M) - 1),
                            abs(s["p"] * gas.pt_p(s["M"]) / gas.pt_p(M) / s["pt"] - 1))
    assert worst < 1e-9
    evidence("Total temperature conserved at every station of 300 random inlets")


@pytest.mark.req("PI-03")
def test_atmosphere(evidence):
    ref = {0: (288.15, 101325), 11000: (216.65, 22632), 20000: (216.65, 5474.9),
           32000: (228.65, 868.02), 47000: (270.65, 110.91)}
    err = max(abs(g / r - 1) for h, v in ref.items() for g, r in zip(atmosphere(h), v))
    assert err < 1e-3
    evidence(f"Five layer boundaries: largest difference {err:.3%}")


@pytest.mark.req("PI-04")
def test_every_shock_meets_the_lip(evidence):
    worst = 0
    for mode in ("ramjet", "scramjet"):
        for _, _, r in cases(150, 2, mode):
            g, st = r["geometry"], r["stations"]
            for i, (x, y) in enumerate(g["corners"]):
                wave = math.radians(st[i]["angle"] + st[i + 1]["beta"])
                miss = (g["lip"][0] - x) * math.sin(wave) - (g["lip"][1] - y) * math.cos(wave)
                worst = max(worst, abs(miss))
    assert worst < 1e-9
    evidence("300 random inlets: every ramp shock passes through the lip")


@pytest.mark.req("PI-05")
def test_throat_conserves_mass(evidence):
    worst = 0
    for mode in ("ramjet", "scramjet"):
        for M, _, r in cases(150, 3, mode):
            flux = r["M2"] * r["p"] / math.sqrt(r["T"]) / M
            worst = max(worst, abs(flux * r["geometry"]["throat"] - 1))
    assert worst < 1e-4
    evidence(f"300 random inlets: largest mass imbalance {worst:.0e}")


@pytest.mark.req("PI-06")
def test_optimum_against_direct_search(evidence):
    worst = 0
    for M, n in ((1.8, 1), (2, 2), (2.5, 2), (3, 3), (4, 3)):
        best = inlet.analyse(M, inlet.optimum_ramps(M, n))["recovery"]

        def loss(x):
            try:
                return -inlet.march(M, list(x), "ramjet")[-1]["pt"] if min(x) > 0 else 0
            except gas.Detached:
                return 0
        direct = -min(minimize(loss, [s] * n, method="Nelder-Mead",
                               options=dict(xatol=1e-7, fatol=1e-12, maxiter=9000)).fun
                      for s in (5, 8, 11))
        worst = max(worst, abs(direct / best - 1))
    assert worst < 1e-4
    evidence(f"Free search over every ramp angle, 5 inlets: largest gap {worst:.0e}")


@pytest.mark.req("PI-07")
def test_ke_efficiency_from_first_principles(evidence):
    worst = 0
    for M, _, r in cases(200, 4, "scramjet"):
        # Expand from the exit state back to ambient pressure and compare speeds squared
        Mx2 = 2 / .4 * ((gas.pt_p(r["M2"]) * r["p"]) ** (.4 / 1.4) - 1)
        Tx = gas.tt_t(M) / gas.tt_t(math.sqrt(Mx2))
        worst = max(worst, abs(Mx2 * Tx / M ** 2 - r["ke"]))
    assert worst < 1e-9
    evidence("200 random inlets match a direct expansion to ambient pressure")


@pytest.mark.req("PI-07")
def test_perfect_inlet_has_no_loss():
    assert metrics.ke_efficiency(3, 1.0) == 1


@pytest.mark.req("PI-08")
def test_off_design_capture_conserves_mass(evidence):
    worst = n = 0
    for M, ramps, d in cases(150, 5, "ramjet"):
        assert abs(inlet.off_design(M, d, ramps)["capture"] - 1) < 1e-9
        for f in (.98, .95, .9, .8):
            try:
                o = inlet.off_design(M * f, d, ramps)
                s = inlet.march(M * f, ramps, "ramjet")[-2]
            except gas.Detached:
                continue
            flux = s["M"] * s["p"] / math.sqrt(s["T"]) * d["geometry"]["entry"] / (M * f)
            worst, n = max(worst, abs(flux - o["capture"])), n + 1
            assert o["capture"] < 1
    assert worst < 1e-4
    evidence(f"{n} off-design points: streamline and mass-flow captures differ by {worst:.0e}")


@pytest.mark.req("PI-09")
@pytest.mark.parametrize("M, ramps, mode", [(2, [25], "ramjet"), (1.5, [10, 10], "ramjet"),
                                            (3, [10, 10, 10], "scramjet")])
def test_detached_shocks_are_refused(M, ramps, mode, evidence):
    with pytest.raises(gas.Detached) as e:
        inlet.analyse(M, ramps, mode)
    assert str(e.value)
    if M == 2:
        evidence("Over-turned inlets raise an error that names the limit")


@pytest.mark.req("PI-10")
def test_web_version_matches(evidence, tmp_path):
    jobs = [dict(M=M, ramps=r, mode=mode) for mode in ("ramjet", "scramjet")
            for M, r, _ in cases(100, 6, mode)]
    opt = [dict(M=M, n=n) for M in (1.8, 2.5, 3, 5) for n in (1, 2, 3)]
    out = run_js(tmp_path, jobs=jobs, opt=opt)
    worst = 0
    for j, w in zip(jobs, out["jobs"]):
        r = inlet.analyse(j["M"], j["ramps"], j["mode"])
        pairs = [(r[k], w[k]) for k in ("recovery", "M2", "p", "T", "ke", "comp", "contraction")]
        try:
            pairs.append((inlet.off_design(j["M"] * .95, r, j["ramps"], j["mode"])["capture"], w["capture"]))
        except gas.Detached:
            assert w["capture"] is None
        worst = max(worst, *(abs(a / b - 1) for a, b in pairs))
    for o, w in zip(opt, out["opt"]):
        # The optimum is flat, so compare the recovery reached and allow 0.001 deg on the angles
        best = inlet.optimum_ramps(o["M"], o["n"])
        assert max(abs(a - b) for a, b in zip(best, w)) < 1e-3
        a, b = (inlet.analyse(o["M"], x)["recovery"] for x in (best, w))
        worst = max(worst, abs(a / b - 1))
    assert worst < 1e-6
    evidence(f"{len(jobs)} inlets and {len(opt)} optimisations: largest difference {worst:.0e}")


def run_js(tmp_path, **jobs):
    if not shutil.which("node"):
        pytest.skip("Node.js is not installed")
    f = tmp_path / "jobs.json"
    f.write_text(json.dumps(jobs), encoding="utf-8")
    out = subprocess.check_output(["node", str(ROOT / "tools/run_js.js"), str(f)])
    return json.loads(out.decode("utf-8"))


FIELDS = "gamma mach pr_th pt_i pt_e pt_max pt_min pt_avg tt_i tt_e t_i t_e".split()
DEMO = dict(zip(FIELDS, (1.4, 3, .9, 101325, 84000, 87500, 80500, 84000, 300, 300, 107.1, 285.7)))


@pytest.mark.req("PI-11")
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


@pytest.mark.req("PI-11")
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


@pytest.mark.req("PI-12")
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
