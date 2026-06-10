/* =========================================================
   HVAC Replacement Planner — calculation engine
   Power Mitigation and Restoration Company LLC (metro Atlanta, GA)

   ALL FIGURES VERIFIED JUNE 2026. Sources in comments below.
   These are ESTIMATES for lead-gen, not quotes. Update ASSUMPTIONS
   when programs or pricing change. Keep the disclaimer in sync.
   ========================================================= */
(function () {
  "use strict";

  /* ---------------------------------------------------------
     ASSUMPTIONS — edit here, nowhere else.
     --------------------------------------------------------- */
  var A = {
    // Sizing: sq ft per ton of cooling. Atlanta is IECC zone 3A (milder
    // than coastal FL). ~500 sq ft/ton is a reasonable rough rule.
    // A real Manual J load calc is required for an actual install.
    sqftPerTon: 500,
    minTons: 1.5,
    maxTons: 5,

    // Install cost = baseFixed + perTon * tons (+ furnace adder for dual fuel).
    // Calibrated to metro Atlanta 2026 installed prices (before incentives):
    //   Central AC $4,200-$7,500 | Heat pump $8,000-$14,800 (3-ton avg ~$11,400)
    //   Gas furnace + AC / dual fuel $7,000-$13,200 | Mini-split ductless premium.
    // Sources: hvacprojectcost.com (GA, May 2026), heatpumppricing.com (Atlanta,
    // Apr 2026), Angi Atlanta (2026). baseFixed covers permit, line set, coil/air
    // handler, removal, misc. Replace with the company's real pricing if available.
    baseFixed: 3000,
    perTon: { ac: 1100, hp: 2500, mini: 2850, dual: 2500 },
    dualFurnaceAdder: 2000,

    // New equipment efficiency (SEER2-equivalent) by type, for savings math.
    newSeer: { ac: 16, hp: 16, mini: 18, dual: 16 },

    // Cooling-season energy model (Atlanta): months of meaningful cooling
    // and the share of the summer monthly bill that is cooling.
    coolingMonths: 5,
    coolingShare: 0.55,
    // Heating savings only apply to heat-pump-type systems (electrification).
    heatingMonths: 3,
    heatingShare: 0.5,
    heatPumpHeatingSaveFraction: 0.4,

    // ---- FEDERAL (2026) ----
    // 25C Energy Efficient Home Improvement Credit EXPIRED 2025-12-31 under
    // the One Big Beautiful Bill Act. Not available for 2026 installs.
    // Sources: Rewiring America, IRS FS-2025-05, Elephant Energy (Feb 2026).
    federalCredit: 0,

    // ---- GEORGIA STATE: GEFA Home Energy Rebates (live in 2026) ----
    // HEAR (Home Electrification & Appliance Rebates) — heat pumps only,
    // point-of-sale, income-gated, cap $8,000.
    //   <=80% AMI: up to 100% of project cost (cap $8,000)
    //   80-150% AMI: up to 50% of project cost (cap $8,000)
    //   >150% AMI: not eligible for HEAR
    // HER (Home Efficiency Rebates) — whole-home, modeled savings:
    //   >80% AMI: $2,000-$4,000 ; <=80% AMI: $10,000-$16,000
    // Source: GEFA energyrebates.georgia.gov; Home Energy Basics (2026).
    hearCap: 8000,
    hearRateLow: 1.0,    // <=80% AMI
    hearRateMod: 0.5,    // 80-150% AMI
    // Conservative HER estimate for above-median heat-pump installs that
    // bundle efficiency work. Shown as a floor; real HER depends on a
    // modeled-savings assessment by an approved contractor.
    herHighAmiEstimate: 2000,

    // ---- LOCAL UTILITY (metro Atlanta), heat-pump systems ----
    // Georgia Power HEIP: up to ~$1,000, program-dependent.
    // Jackson EMC: $400 verified (ENERGY STAR, 16 SEER / 15.2 SEER2 min).
    // Other metro EMCs (Cobb, Sawnee, GreyStone, Coweta-Fayette): $100-$600,
    //   set independently by each co-op board — VERIFY before relying on it.
    // Source: Georgia Power HEIP, Jackson EMC, Home Energy Basics (2026).
    utility: {
      gapower: { amt: 500, note: "Georgia Power pays about $500 for a qualifying ENERGY STAR heat pump; HEIP conversions can reach $1,000. We confirm the exact amount at assessment." },
      jackson: { amt: 400, note: "Jackson EMC pays $400 for an ENERGY STAR heat pump (16 SEER / 15.2 SEER2 minimum)." },
      emc:     { amt: 300, note: "Metro EMC rebates run $100–$600 and are set per co-op. Shown as a midpoint — verify with your co-op." },
      other:   { amt: 0,   note: "Tell us your provider and we will check the current rebate for you." }
    }
  };

  /* ---------------------------------------------------------
     ELEMENTS
     --------------------------------------------------------- */
  var $ = function (id) { return document.getElementById(id); };
  var sqft = $("sqft"), seer = $("seer"), bill = $("bill"), utility = $("utility");
  if (!sqft) return; // not on planner page

  function systemType() { var r = document.querySelector('input[name="system"]:checked'); return r ? r.value : "ac"; }
  function incomeTier() { var r = document.querySelector('input[name="income"]:checked'); return r ? r.value : "high"; }
  var usd = function (n) { return "$" + Math.round(n).toLocaleString("en-US"); };

  /* ---------------------------------------------------------
     CALCULATION
     --------------------------------------------------------- */
  function calc() {
    var sf = +sqft.value, oldSeer = +seer.value, monthly = +bill.value;
    var sys = systemType(), inc = incomeTier();
    var isHeatPump = (sys === "hp" || sys === "mini" || sys === "dual");

    // Sizing
    var tons = Math.round((sf / A.sqftPerTon) * 2) / 2;
    tons = Math.min(A.maxTons, Math.max(A.minTons, tons));

    // Install cost
    var install = A.baseFixed + A.perTon[sys] * tons + (sys === "dual" ? A.dualFurnaceAdder : 0);

    // Federal — expired
    var federal = A.federalCredit;

    // Georgia state rebate
    var state = 0, stateLabel = "Georgia HEAR/HER rebate";
    if (isHeatPump) {
      if (inc === "low") { state = Math.min(install * A.hearRateLow, A.hearCap); stateLabel = "Georgia HEAR rebate (≤80% AMI)"; }
      else if (inc === "mod") { state = Math.min(install * A.hearRateMod, A.hearCap); stateLabel = "Georgia HEAR rebate (80–150% AMI)"; }
      else { state = A.herHighAmiEstimate; stateLabel = "Georgia HER rebate (est., above 150% AMI)"; }
    } else {
      state = 0; stateLabel = "Georgia rebate (AC not HEAR-eligible)";
    }

    // Utility rebate — heat-pump electrification programs only.
    // AC-only swaps do not qualify for heat-pump rebates.
    var u = A.utility[utility.value] || A.utility.other;
    var util = isHeatPump ? u.amt : 0;
    var utilLabel = "Utility rebate";

    var net = Math.max(0, install - federal - state - util);

    // Savings (energy only)
    var newSeer = A.newSeer[sys];
    var annualCooling = monthly * A.coolingMonths * A.coolingShare;
    var coolingSave = annualCooling * Math.max(0, 1 - oldSeer / newSeer);
    var heatingSave = 0;
    if (isHeatPump) {
      var annualHeating = monthly * A.heatingMonths * A.heatingShare;
      heatingSave = annualHeating * A.heatPumpHeatingSaveFraction;
    }
    var annualSave = coolingSave + heatingSave;
    var payback = annualSave > 0 ? net / annualSave : Infinity;

    return {
      tons: tons, install: install, federal: federal, state: state, stateLabel: stateLabel,
      util: util, utilLabel: utilLabel, utilNote: u.note, net: net,
      annualSave: annualSave, payback: payback, isHeatPump: isHeatPump
    };
  }

  /* ---------------------------------------------------------
     RENDER
     --------------------------------------------------------- */
  function render() {
    // input labels
    $("sqftVal").textContent = (+sqft.value).toLocaleString("en-US") + " sq ft";
    $("seerVal").textContent = "SEER " + seer.value;
    $("billVal").textContent = "$" + bill.value + "/mo";

    var r = calc();

    $("netCost").textContent = usd(r.net);
    $("sizeVal").textContent = r.tons + "-ton";
    $("installAmt").textContent = usd(r.install);
    $("fedAmt").textContent = "$0";
    $("stateLabel").textContent = r.stateLabel;
    $("stateAmt").textContent = r.state > 0 ? "−" + usd(r.state) : "$0";
    $("utilLabel").textContent = r.utilLabel;
    $("utilAmt").textContent = r.util > 0 ? "−" + usd(r.util) : "$0";
    $("netLine").textContent = usd(r.net);
    $("utilityNote").textContent = r.utilNote;

    // payback + savings
    if (!isFinite(r.payback) || r.payback > 25) {
      $("payback").innerHTML = "20+ yrs<span class='meta-sub'>on energy alone</span>";
      $("paybackSub")?.remove?.();
    } else {
      $("payback").innerHTML = r.payback.toFixed(1) + " yrs<span class='meta-sub'>energy only</span>";
    }
    $("savings").innerHTML = usd(r.annualSave) + "<span class='meta-sub'>per year, estimated</span>";

    // 10-year projection bars
    var proj = $("proj");
    var rows = "";
    var max = r.annualSave * 10 || 1;
    [1, 3, 5, 7, 10].forEach(function (yr) {
      var cum = r.annualSave * yr;
      var pct = Math.min(100, (cum / max) * 100);
      rows += '<div class="proj-row"><span>Yr ' + yr + '</span><div class="proj-bar"><i style="width:' + pct + '%"></i></div><span>' + usd(cum) + '</span></div>';
    });
    var beats = (r.annualSave * 10 >= r.net && r.annualSave > 0)
      ? "Energy savings cover the net cost within 10 years."
      : "On energy alone, savings do not fully cover the net cost in 10 years. The real value is reliability and comfort.";
    proj.innerHTML = rows + '<p class="result-note">' + beats + '</p>';
  }

  /* ---------------------------------------------------------
     EVENTS
     --------------------------------------------------------- */
  [sqft, seer, bill, utility].forEach(function (el) {
    el.addEventListener("input", render);
    el.addEventListener("change", render);
  });
  document.querySelectorAll('input[name="system"], input[name="income"]').forEach(function (el) {
    el.addEventListener("change", render);
  });

  var projToggle = $("projToggle"), projBox = $("proj");
  projToggle.addEventListener("click", function () {
    var open = projBox.classList.toggle("is-open");
    projToggle.setAttribute("aria-expanded", String(open));
    projToggle.firstChild.textContent = open ? "Hide 10-year savings projection " : "Show 10-year savings projection ";
  });

  render();
})();
