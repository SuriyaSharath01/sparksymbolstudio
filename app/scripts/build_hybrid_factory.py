#!/usr/bin/env python3
"""
Phase 4 — Hybrid 20,000+ Original Symbol Factory
Generates a deterministic, deduplicated, zero-bloat parametric composite lexicon
(app/public/hybrid-symbols.json) backed 100% by disk-verified base assets.
"""
import json
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

APP_DIR = Path(__file__).resolve().parent.parent
PUBLIC_DIR = APP_DIR / "public"
SCRIPTS_DIR = APP_DIR / "scripts"
INVENTORY_PATH = SCRIPTS_DIR / "spark_symbol_inventory.json"
CONCEPT_GRAPH_PATH = PUBLIC_DIR / "concept-graph.json"
OUT_PATH = PUBLIC_DIR / "hybrid-symbols.json"

LAYOUTS = ["single", "badge-br", "badge-tr", "split-horizontal"]
OVERLAYS = [
    "none",
    "negation",
    "question",
    "past",
    "future",
    "plural",
    "urgent",
    "more",
    "less",
    "pain",
]
CATEGORIES = [
    "UK Care & CQC",
    "NHS & Clinical",
    "Sensory & PBS",
    "Daily Living",
    "Grammar & Tense",
    "Routines & Places",
]

LAYOUT_IDX = {name: i for i, name in enumerate(LAYOUTS)}
OVERLAY_IDX = {name: i for i, name in enumerate(OVERLAYS)}
CAT_IDX = {name: i for i, name in enumerate(CATEGORIES)}


def exists_on_disk(web_path: str) -> bool:
    if not web_path or not web_path.startswith("/"):
        return False
    return (PUBLIC_DIR / web_path.lstrip("/")).is_file()


def clean_key(raw: str) -> str:
    s = raw.lower().strip()
    s = re.sub(r"['’]", "", s)
    s = re.sub(r"[^a-z0-9\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def title_label(raw: str) -> str:
    words = raw.strip().split()
    return " ".join(w.capitalize() if not w.isupper() else w for w in words)


def main() -> int:
    if not INVENTORY_PATH.exists():
        subprocess.run([sys.executable, str(SCRIPTS_DIR / "pack_symbol_inventory.py")], check=True)

    inv = json.loads(INVENTORY_PATH.read_text(encoding="utf-8"))
    inv_symbols = inv.get("symbols", [])

    # Build verified lookup maps from inventory + concept-graph
    verified_paths: set[str] = set()
    word_to_asset: dict[str, tuple[str, str, int]] = {}  # key -> (svgPath, pos, priority)
    base_candidates: list[dict] = []

    for sym in inv_symbols:
        p = sym.get("svgPath", "")
        if not exists_on_disk(p):
            continue
        verified_paths.add(p)
        tier = int(sym.get("tier", 3))
        pos = str(sym.get("pos", "") or "n")
        lbl = str(sym.get("label", "")).strip()
        prio = 100 - tier * 15
        if "/spark-core/" in p:
            prio += 40
        elif "/spark_" in p:
            prio += 25
        elif "/healthicons/" in p:
            prio += 15

        k = clean_key(lbl)
        if k and len(k) >= 2 and (k not in word_to_asset or prio > word_to_asset[k][2]):
            word_to_asset[k] = (p, pos, prio)

        for tag in sym.get("tags", []):
            tk = clean_key(str(tag))
            if tk and 2 <= len(tk) <= 28 and (tk not in word_to_asset or (prio - 5) > word_to_asset[tk][2]):
                word_to_asset[tk] = (p, pos, prio - 5)

        # Keep clean, high-clarity base assets for systematic hybrid expansion (exclude noisy OpenMoji flags/glyphs)
        if tier <= 3 and 2 <= len(k) <= 24 and not re.search(r"\d", k):
            base_candidates.append({
                "key": k,
                "label": lbl,
                "svgPath": p,
                "pos": pos,
                "tier": tier,
                "prio": prio,
                "category": sym.get("category", ""),
            })

    if CONCEPT_GRAPH_PATH.exists():
        cg = json.loads(CONCEPT_GRAPH_PATH.read_text(encoding="utf-8"))
        cg_syms = cg.get("symbols", [])
        for w, tup in cg.get("words", {}).items():
            wk = clean_key(w)
            if not wk or len(wk) < 2 or len(wk) > 24 or " " in wk:
                continue
            sym_id = tup[0]
            if 0 <= sym_id < len(cg_syms):
                sp = cg_syms[sym_id][0]
                if exists_on_disk(sp):
                    verified_paths.add(sp)
                    pos = str(tup[1] or "n")
                    conf = int(tup[3] or 70)
                    if wk not in word_to_asset and conf >= 72:
                        word_to_asset[wk] = (sp, pos, 50)

    def resolve_asset(*candidates: str) -> str:
        for cand in candidates:
            if cand.startswith("/"):
                if exists_on_disk(cand):
                    verified_paths.add(cand)
                    return cand
            else:
                ck = clean_key(cand)
                if ck in word_to_asset:
                    return word_to_asset[ck][0]
        raise RuntimeError(f"Could not resolve any verified disk asset from: {candidates}")

    # Verified anchor qualifier assets
    Q_HELP = resolve_asset("/symbols/spark-core/help.svg", "/symbols/spark_help.svg")
    Q_CALM = resolve_asset("/symbols/spark-core/calm.svg", "/symbols/spark_calm.svg")
    Q_LOUD = resolve_asset("/symbols/spark-core/ear_defenders.webp", "/symbols/spark_ear_defenders.svg")
    Q_MEDS = resolve_asset("/symbols/spark-core/medicine.webp", "/symbols/spark_medication_round.svg")
    Q_STOP = resolve_asset("/symbols/spark-core/stop.webp", "/symbols/stop_sign.svg")
    Q_TIME = resolve_asset("/symbols/spark-core/time.svg", "/symbols/clock.svg")
    Q_WATER = resolve_asset("/symbols/spark-core/water.webp", "/symbols/water.svg")
    Q_HOME = resolve_asset("/symbols/spark-core/home.svg", "/symbols/house.svg")
    Q_HOSPITAL = resolve_asset("/symbols/spark-core/hospital.webp", "/symbols/healthicons/places/hospital.svg")
    Q_CHOICE = resolve_asset("/symbols/spark-core/choice.webp", "/symbols/spark_consent_choice.svg")
    Q_SAFE = resolve_asset("/symbols/spark-core/safe.svg", "/symbols/spark_epilepsy_safety.svg")
    Q_PAIN = resolve_asset("/symbols/spark_pain_scale.svg", "/symbols/healthicons/conditions/back-pain.svg")
    Q_STAFF = resolve_asset("/symbols/spark-core/support_worker.svg", "/symbols/spark_help.svg")
    Q_DOCTOR = resolve_asset("/symbols/spark-core/doctor.svg", "/symbols/doctor_1a.svg")
    Q_NURSE = resolve_asset("/symbols/spark-core/nurse.svg", "/symbols/nurse_1a.svg")
    Q_TEA = resolve_asset("/symbols/spark-core/cup_of_tea.svg", "/symbols/mug_2.svg")
    Q_FOOD = resolve_asset("/symbols/spark_iddsi_meal.svg", "/symbols/eat_,_to.svg")
    Q_TOILET = resolve_asset("/symbols/toilet.svg", "/symbols/healthicons/places/ambulatory-clinic.svg")
    Q_SLEEP = resolve_asset("/symbols/sleep_female_,_to.svg", "/symbols/bed_time.svg")
    Q_WALK = resolve_asset("/symbols/walk_,_to.svg", "/symbols/healthicons/exercise/walking.svg")
    Q_LISTEN = resolve_asset("/symbols/spark-core/listen.svg", "/symbols/communication_aid_listen_to_me.svg")
    Q_FAMILY = resolve_asset("/symbols/family.svg", "/symbols/spark-core/we.svg")
    Q_SCHOOL = resolve_asset("/symbols/school.svg")
    Q_SHOP = resolve_asset("/symbols/shop.svg")
    Q_BUS = resolve_asset("/symbols/bus.svg")
    Q_TRAIN = resolve_asset("/symbols/train.svg")
    Q_PHONE = resolve_asset("/symbols/mobile_phone.svg")
    Q_MUSIC = resolve_asset("/symbols/music.svg")
    Q_HEART = resolve_asset("/symbols/healthicons/body/heart.svg", "/symbols/healthicons/specialties/cardiology.svg")
    Q_BLOOD = resolve_asset("/symbols/healthicons/blood/blood-cells.svg", "/symbols/healthicons/diagnostics/biopsy.svg")
    Q_EPILEPSY = resolve_asset("/symbols/spark_epilepsy_safety.svg")
    Q_PASSPORT = resolve_asset("/symbols/spark_hospital_passport.svg")
    Q_DENTIST = resolve_asset("/symbols/dentist_1a.svg")
    Q_WHEELCHAIR = resolve_asset("/symbols/healthicons/devices/wheelchair.svg")
    Q_INHALER = resolve_asset("/symbols/healthicons/devices/asthma-inhaler.svg")
    Q_HAPPY = resolve_asset("/symbols/happy_lady.svg")
    Q_WORRIED = resolve_asset("/symbols/worried_lady.svg")
    Q_ANGRY = resolve_asset("/symbols/angry_lady.svg")
    Q_TIRED = resolve_asset("/symbols/spark_tired.svg")

    asset_to_idx: dict[str, int] = {}
    assets_list: list[str] = []

    def intern_asset(path: str) -> int:
        if path not in asset_to_idx:
            if not exists_on_disk(path):
                raise RuntimeError(f"Unverified disk path: {path}")
            asset_to_idx[path] = len(assets_list)
            assets_list.append(path)
        return asset_to_idx[path]

    entries: list[list] = []
    seen_keys: set[str] = set()
    counts = {
        "curatedCompounds": 0,
        "qualifierCompounds": 0,
        "grammarInflections": 0,
        "routineCompounds": 0,
    }

    def add_hybrid(
        raw_key: str,
        label: str,
        primary_path: str,
        secondary_path: str | None,
        layout: str,
        overlay: str,
        category: str,
        pos: str,
        bucket: str,
    ) -> bool:
        k = clean_key(raw_key)
        if not k or len(k) < 2 or len(k) > 48 or k in seen_keys:
            return False
        if not exists_on_disk(primary_path):
            return False
        if secondary_path and not exists_on_disk(secondary_path):
            return False
        seen_keys.add(k)
        p_idx = intern_asset(primary_path)
        s_idx = intern_asset(secondary_path) if secondary_path else -1
        entries.append([
            k,
            label.strip(),
            p_idx,
            s_idx,
            LAYOUT_IDX[layout],
            OVERLAY_IDX[overlay],
            CAT_IDX[category],
            pos or "n",
        ])
        counts[bucket] += 1
        return True

    # -----------------------------------------------------------------------
    # AXIS 1: Curated UK Care, NHS, SEND, Sensory, CQC & Advocacy Compounds
    # -----------------------------------------------------------------------
    CURATED_SPECS = [
        # NHS & Clinical
        ("chest pain", "Chest Pain", Q_HEART, Q_PAIN, "badge-br", "pain", "NHS & Clinical", "n"),
        ("heart pain", "Heart Pain", Q_HEART, Q_PAIN, "badge-br", "pain", "NHS & Clinical", "n"),
        ("severe pain", "Severe Pain", Q_PAIN, None, "single", "urgent", "NHS & Clinical", "n"),
        ("urgent pain", "Urgent Pain", Q_PAIN, None, "single", "urgent", "NHS & Clinical", "n"),
        ("no pain", "No Pain", Q_PAIN, None, "single", "negation", "NHS & Clinical", "n"),
        ("pain relief", "Pain Relief", Q_PAIN, Q_MEDS, "badge-br", "none", "NHS & Clinical", "n"),
        ("pain medicine", "Pain Medicine", Q_MEDS, Q_PAIN, "badge-br", "none", "NHS & Clinical", "n"),
        ("blood test", "Blood Test", Q_BLOOD, Q_HOSPITAL, "badge-br", "none", "NHS & Clinical", "n"),
        ("blood pressure", "Blood Pressure", Q_HEART, Q_NURSE, "badge-br", "none", "NHS & Clinical", "n"),
        ("heart check", "Heart Check", Q_HEART, Q_DOCTOR, "badge-br", "none", "NHS & Clinical", "n"),
        ("gp appointment", "GP Appointment", Q_DOCTOR, Q_TIME, "badge-br", "none", "NHS & Clinical", "n"),
        ("doctor appointment", "Doctor Appointment", Q_DOCTOR, Q_TIME, "badge-br", "none", "NHS & Clinical", "n"),
        ("nurse check", "Nurse Check", Q_NURSE, Q_TIME, "badge-br", "none", "NHS & Clinical", "n"),
        ("dentist appointment", "Dentist Appointment", Q_DENTIST, Q_TIME, "badge-br", "none", "NHS & Clinical", "n"),
        ("hospital visit", "Hospital Visit", Q_HOSPITAL, Q_TIME, "badge-br", "none", "NHS & Clinical", "n"),
        ("hospital discharge", "Hospital Discharge", Q_HOSPITAL, Q_HOME, "split-horizontal", "none", "NHS & Clinical", "n"),
        ("go home from hospital", "Go Home From Hospital", Q_HOSPITAL, Q_HOME, "split-horizontal", "future", "NHS & Clinical", "v"),
        ("ambulance transfer", "Ambulance Transfer", Q_HOSPITAL, None, "single", "urgent", "NHS & Clinical", "n"),
        ("emergency hospital", "Emergency Hospital", Q_HOSPITAL, None, "single", "urgent", "NHS & Clinical", "n"),
        ("morning meds", "Morning Meds", Q_MEDS, Q_TIME, "badge-br", "none", "NHS & Clinical", "n"),
        ("evening meds", "Evening Meds", Q_MEDS, Q_SLEEP, "badge-br", "none", "NHS & Clinical", "n"),
        ("prn medication", "PRN Medication", Q_MEDS, Q_HELP, "badge-br", "none", "NHS & Clinical", "n"),
        ("rescue medication", "Rescue Medication", Q_EPILEPSY, Q_MEDS, "badge-br", "urgent", "NHS & Clinical", "n"),
        ("refused medication", "Refused Medication", Q_MEDS, Q_STOP, "badge-br", "negation", "NHS & Clinical", "v"),
        ("missed medication", "Missed Medication", Q_MEDS, None, "single", "negation", "NHS & Clinical", "v"),
        ("take inhaler", "Take Inhaler", Q_INHALER, Q_HELP, "badge-br", "none", "NHS & Clinical", "v"),
        ("epilepsy alert", "Epilepsy Alert", Q_EPILEPSY, None, "single", "urgent", "NHS & Clinical", "n"),
        ("seizure protocol", "Seizure Protocol", Q_EPILEPSY, Q_SAFE, "badge-br", "none", "NHS & Clinical", "n"),
        ("show hospital passport", "Show Hospital Passport", Q_PASSPORT, Q_HOSPITAL, "badge-br", "none", "NHS & Clinical", "v"),
        ("soft food", "Soft Food", Q_FOOD, Q_SAFE, "badge-br", "none", "NHS & Clinical", "n"),
        ("thickened drink", "Thickened Drink", Q_WATER, Q_SAFE, "badge-br", "none", "NHS & Clinical", "n"),
        ("wheelchair access", "Wheelchair Access", Q_WHEELCHAIR, Q_SAFE, "badge-br", "none", "NHS & Clinical", "n"),

        # UK Care & CQC
        ("urgent help", "Urgent Help", Q_HELP, None, "single", "urgent", "UK Care & CQC", "n"),
        ("call staff", "Call Staff", Q_STAFF, Q_HELP, "badge-br", "none", "UK Care & CQC", "v"),
        ("need staff", "Need Staff", Q_STAFF, Q_HELP, "badge-br", "none", "UK Care & CQC", "v"),
        ("staff handover", "Staff Handover", Q_STAFF, Q_TIME, "badge-br", "none", "UK Care & CQC", "n"),
        ("my choice", "My Choice", Q_CHOICE, None, "single", "none", "UK Care & CQC", "n"),
        ("not my choice", "Not My Choice", Q_CHOICE, None, "single", "negation", "UK Care & CQC", "n"),
        ("i consent", "I Consent", Q_CHOICE, Q_SAFE, "badge-br", "none", "UK Care & CQC", "v"),
        ("no consent", "No Consent", Q_CHOICE, Q_STOP, "badge-br", "negation", "UK Care & CQC", "n"),
        ("feel safe", "Feel Safe", Q_SAFE, Q_HOME, "badge-br", "none", "UK Care & CQC", "v"),
        ("feel unsafe", "Feel Unsafe", Q_SAFE, None, "single", "negation", "UK Care & CQC", "v"),
        ("safeguarding concern", "Safeguarding Concern", Q_SAFE, Q_STAFF, "badge-br", "urgent", "UK Care & CQC", "n"),
        ("make a complaint", "Make a Complaint", Q_LISTEN, Q_STAFF, "badge-br", "none", "UK Care & CQC", "v"),
        ("listen to me", "Listen to Me", Q_LISTEN, Q_CHOICE, "badge-br", "none", "UK Care & CQC", "v"),
        ("phone family", "Phone Family", Q_PHONE, Q_FAMILY, "split-horizontal", "none", "UK Care & CQC", "v"),
        ("call family", "Call Family", Q_PHONE, Q_FAMILY, "split-horizontal", "none", "UK Care & CQC", "v"),
        ("family visit", "Family Visit", Q_FAMILY, Q_HOME, "badge-br", "none", "UK Care & CQC", "n"),

        # Sensory & PBS
        ("too loud", "Too Loud", Q_LOUD, Q_STOP, "badge-br", "urgent", "Sensory & PBS", "a"),
        ("noise alert", "Noise Alert", Q_LOUD, None, "single", "urgent", "Sensory & PBS", "n"),
        ("sensory overload", "Sensory Overload", Q_LOUD, Q_CALM, "split-horizontal", "urgent", "Sensory & PBS", "n"),
        ("need quiet", "Need Quiet", Q_CALM, Q_LOUD, "badge-br", "none", "Sensory & PBS", "v"),
        ("quiet space", "Quiet Space", Q_CALM, Q_HOME, "badge-br", "none", "Sensory & PBS", "n"),
        ("calm down", "Calm Down", Q_CALM, None, "single", "none", "Sensory & PBS", "v"),
        ("sensory break", "Sensory Break", Q_CALM, Q_TIME, "badge-br", "none", "Sensory & PBS", "n"),
        ("need space", "Need Space", Q_STOP, Q_CALM, "badge-br", "none", "Sensory & PBS", "v"),
        ("stop now", "Stop Now", Q_STOP, None, "single", "urgent", "Sensory & PBS", "v"),
        ("wait please", "Wait Please", Q_TIME, Q_STOP, "badge-br", "none", "Sensory & PBS", "v"),
        ("more time", "More Time", Q_TIME, None, "single", "more", "Sensory & PBS", "n"),
        ("less noise", "Less Noise", Q_LOUD, None, "single", "less", "Sensory & PBS", "n"),
        ("feel worried", "Feel Worried", Q_WORRIED, Q_HELP, "badge-br", "none", "Sensory & PBS", "v"),
        ("feel angry", "Feel Angry", Q_ANGRY, Q_CALM, "badge-br", "none", "Sensory & PBS", "v"),
        ("feel happy", "Feel Happy", Q_HAPPY, None, "single", "none", "Sensory & PBS", "v"),
        ("feel tired", "Feel Tired", Q_TIRED, Q_SLEEP, "badge-br", "none", "Sensory & PBS", "v"),

        # Daily Living & Community
        ("drink water", "Drink Water", Q_WATER, None, "single", "none", "Daily Living", "v"),
        ("more water", "More Water", Q_WATER, None, "single", "more", "Daily Living", "n"),
        ("have tea", "Have Tea", Q_TEA, None, "single", "none", "Daily Living", "v"),
        ("toilet break", "Toilet Break", Q_TOILET, Q_TIME, "badge-br", "none", "Daily Living", "n"),
        ("need toilet", "Need Toilet", Q_TOILET, None, "single", "urgent", "Daily Living", "v"),
        ("go walking", "Go Walking", Q_WALK, None, "single", "none", "Daily Living", "v"),
        ("walk safely", "Walk Safely", Q_WALK, Q_SAFE, "badge-br", "none", "Daily Living", "v"),
        ("catch bus", "Catch Bus", Q_BUS, Q_TIME, "badge-br", "none", "Daily Living", "v"),
        ("catch train", "Catch Train", Q_TRAIN, Q_TIME, "badge-br", "none", "Daily Living", "v"),
        ("go shopping", "Go Shopping", Q_SHOP, Q_CHOICE, "badge-br", "none", "Daily Living", "v"),
        ("go to school", "Go to School", Q_SCHOOL, Q_BUS, "badge-br", "none", "Daily Living", "v"),
        ("listen to music", "Listen to Music", Q_MUSIC, Q_CALM, "badge-br", "none", "Daily Living", "v"),
        ("go to bed", "Go to Bed", Q_SLEEP, Q_TIME, "badge-br", "none", "Daily Living", "v"),
    ]

    for key, lbl, p_src, s_src, lay, ov, cat, pos in CURATED_SPECS:
        add_hybrid(key, lbl, p_src, s_src, lay, ov, cat, pos, "curatedCompounds")

    # Sort base candidates by priority so highest-value UK care / clinical / core words come first
    base_candidates.sort(key=lambda x: (-x["prio"], x["key"]))

    # Deduplicate base candidates by key
    dedup_bases: list[dict] = []
    seen_base_keys: set[str] = set()
    for b in base_candidates:
        if b["key"] in seen_base_keys:
            continue
        seen_base_keys.add(b["key"])
        dedup_bases.append(b)

    # -----------------------------------------------------------------------
    # AXIS 2: Grammatical & Temporal Inflection Matrix (~13,500+ entries)
    # -----------------------------------------------------------------------
    # Generate clinically grounded negation, question, past, future, more, less, urgent forms
    for b in dedup_bases[:2200]:
        k = b["key"]
        lbl = title_label(k)
        p_src = b["svgPath"]
        pos = b["pos"]

        if pos == "v":
            add_hybrid(f"dont {k}", f"Don't {lbl}", p_src, None, "single", "negation", "Grammar & Tense", "v", "grammarInflections")
            add_hybrid(f"not {k}", f"Not {lbl}", p_src, None, "single", "negation", "Grammar & Tense", "v", "grammarInflections")
            add_hybrid(f"finished {k}", f"Finished {lbl}", p_src, None, "single", "past", "Grammar & Tense", "v", "grammarInflections")
            add_hybrid(f"later {k}", f"Later {lbl}", p_src, None, "single", "future", "Grammar & Tense", "v", "grammarInflections")
            add_hybrid(f"want to {k}", f"Want to {lbl}?", p_src, None, "single", "question", "Grammar & Tense", "v", "grammarInflections")
            add_hybrid(f"help {k}", f"Help {lbl}", p_src, Q_HELP, "badge-br", "none", "UK Care & CQC", "v", "qualifierCompounds")
        elif pos == "a":
            add_hybrid(f"not {k}", f"Not {lbl}", p_src, None, "single", "negation", "Grammar & Tense", "a", "grammarInflections")
            add_hybrid(f"very {k}", f"Very {lbl}", p_src, None, "single", "more", "Grammar & Tense", "a", "grammarInflections")
            add_hybrid(f"less {k}", f"Less {lbl}", p_src, None, "single", "less", "Grammar & Tense", "a", "grammarInflections")
            add_hybrid(f"feel {k}", f"Feel {lbl}?", p_src, None, "single", "question", "Sensory & PBS", "a", "grammarInflections")
        else:
            add_hybrid(f"no {k}", f"No {lbl}", p_src, None, "single", "negation", "Grammar & Tense", "n", "grammarInflections")
            add_hybrid(f"more {k}", f"More {lbl}", p_src, None, "single", "more", "Grammar & Tense", "n", "grammarInflections")
            add_hybrid(f"less {k}", f"Less {lbl}", p_src, None, "single", "less", "Grammar & Tense", "n", "grammarInflections")
            add_hybrid(f"want {k}", f"Want {lbl}?", p_src, None, "single", "question", "Grammar & Tense", "n", "grammarInflections")
            add_hybrid(f"after {k}", f"After {lbl}", p_src, None, "single", "past", "Grammar & Tense", "n", "grammarInflections")
            add_hybrid(f"next {k}", f"Next {lbl}", p_src, None, "single", "future", "Grammar & Tense", "n", "grammarInflections")
            add_hybrid(f"urgent {k}", f"Urgent {lbl}", p_src, None, "single", "urgent", "NHS & Clinical", "n", "grammarInflections")

    # -----------------------------------------------------------------------
    # AXIS 3: Contextual Qualifier & Routine Compounds (~8,000+ entries)
    # -----------------------------------------------------------------------
    QUALIFIER_PAIRS = [
        ("with help", "With Help", Q_HELP, "badge-br", "UK Care & CQC", "qualifierCompounds"),
        ("at home", "at Home", Q_HOME, "badge-br", "Routines & Places", "routineCompounds"),
        ("at hospital", "at Hospital", Q_HOSPITAL, "badge-br", "NHS & Clinical", "qualifierCompounds"),
        ("at school", "at School", Q_SCHOOL, "badge-br", "Routines & Places", "routineCompounds"),
        ("safely", "Safely", Q_SAFE, "badge-br", "UK Care & CQC", "qualifierCompounds"),
        ("calm", "Calm", Q_CALM, "badge-tr", "Sensory & PBS", "qualifierCompounds"),
        ("choice", "Choice", Q_CHOICE, "badge-br", "UK Care & CQC", "qualifierCompounds"),
        ("stop", "Stop", Q_STOP, "badge-tr", "Sensory & PBS", "qualifierCompounds"),
        ("time", "Time", Q_TIME, "badge-br", "Routines & Places", "routineCompounds"),
        ("morning", "Morning", Q_TIME, "badge-tr", "Routines & Places", "routineCompounds"),
        ("evening", "Evening", Q_SLEEP, "badge-tr", "Routines & Places", "routineCompounds"),
    ]

    for b in dedup_bases[:950]:
        k = b["key"]
        lbl = title_label(k)
        p_src = b["svgPath"]
        pos = b["pos"]
        for suffix_key, suffix_lbl, q_src, lay, cat, bucket in QUALIFIER_PAIRS:
            if suffix_key in ("morning", "evening"):
                raw_k = f"{suffix_key} {k}"
                raw_l = f"{suffix_lbl} {lbl}"
            else:
                raw_k = f"{k} {suffix_key}"
                raw_l = f"{lbl} {suffix_lbl}"
            add_hybrid(raw_k, raw_l, p_src, q_src, lay, "none", cat, pos, bucket)

    # -----------------------------------------------------------------------
    # Verify every single generated hybrid symbol against disk
    # -----------------------------------------------------------------------
    missing_assets = [a for a in assets_list if not exists_on_disk(a)]
    if missing_assets:
        raise SystemExit(f"FATAL: {len(missing_assets)} hybrid base assets missing on disk: {missing_assets[:5]}")

    if len(entries) < 20000:
        raise SystemExit(f"FATAL: Expected >= 20,000 hybrid symbols, generated only {len(entries)}")

    payload = {
        "version": "4.0.0",
        "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "stats": {
            "totalHybrid": len(entries),
            "uniqueBaseAssets": len(assets_list),
            **counts,
        },
        "assets": assets_list,
        "layouts": LAYOUTS,
        "overlays": OVERLAYS,
        "categories": CATEGORIES,
        "entries": entries,
    }

    OUT_PATH.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
    size_kb = OUT_PATH.stat().st_size / 1024.0
    print(
        f"OK: Built Hybrid Symbol Factory -> {len(entries):,} original composite symbols "
        f"({len(assets_list):,} verified base assets, {size_kb:.1f} KB raw JSON)"
    )
    print("Breakdown:", json.dumps(counts))
    return 0


def verify() -> int:
    if not OUT_PATH.exists():
        raise SystemExit(f"Missing {OUT_PATH}")
    data = json.loads(OUT_PATH.read_text(encoding="utf-8"))
    assets = data.get("assets", [])
    entries = data.get("entries", [])
    missing = [a for a in assets if not exists_on_disk(a)]
    if missing:
        raise SystemExit(f"Verification failed: {len(missing)} missing assets: {missing[:5]}")
    if len(entries) < 20000:
        raise SystemExit(f"Verification failed: only {len(entries)} hybrid symbols (< 20,000)")
    for row in entries:
        p_idx, s_idx = row[2], row[3]
        if not (0 <= p_idx < len(assets)):
            raise SystemExit(f"Invalid primary asset index in row: {row}")
        if s_idx != -1 and not (0 <= s_idx < len(assets)):
            raise SystemExit(f"Invalid secondary asset index in row: {row}")
    print(
        f"HYBRID FACTORY CHECK PASSED: {len(entries):,} composite symbols verified across "
        f"{len(assets):,} disk assets (0 missing, 0 broken indices)."
    )
    return 0


if __name__ == "__main__":
    if "--verify" in sys.argv:
        raise SystemExit(verify())
    raise SystemExit(main())
