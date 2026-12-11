import { describe, expect, it } from "vitest";
import { getWeaponArchiveDetail } from "./weaponArchiveData";

describe("weapon archive melee baseline data", () => {
  it.each([
    ["dagger", ["Dagger", "Dagger (Alt.)", "Dagger (Alt. w/ Backstab)"]],
    ["sword", ["Sword", "Sword (Alt.)"]],
    ["sledgehammer", ["Sledgehammer", "Sledgehammer (Alt.)"]],
    ["spear", ["Spear", "Spear (Alt.)"]],
  ])(
    "includes sourced primary and alt rows for %s",
    async (slug, expectedNames) => {
      const detail = await getWeaponArchiveDetail(slug);

      expect(detail?.baselineStats.map(stat => stat.name)).toEqual(
        expectedNames
      );
      expect(
        detail?.baselineStats.every(stat => stat.weaponType === "melee")
      ).toBe(true);
    }
  );

  it.each(["dual-blades", "riot-shield"])(
    "includes sourced primary and secondary attacks for %s",
    async slug => {
      const detail = await getWeaponArchiveDetail(slug);

      expect(detail?.baselineStats).toHaveLength(2);
      expect(detail?.baselineStats[0]?.weaponType).toBe("melee");
    }
  );
});

describe("Model 1887 Season 11 archive data", () => {
  it("returns the current baseline damage and one official 11.0.0 pellet-damage buff", async () => {
    const detail = await getWeaponArchiveDetail("model-1887");

    expect(detail).not.toBeNull();
    expect(detail?.baselineStats[0]?.bodyDamage).toBe(117);

    const season11Entry = detail?.history.find(
      entry => entry.patch.versionLabel === "11.0.0"
    );
    expect(season11Entry).toBeDefined();

    const model1887PelletChanges =
      season11Entry?.changes.filter(
        change =>
          change.weaponId === "weapon_model_1887" &&
          change.statField === "pellet_damage" &&
          change.oldValue === "12" &&
          change.newValue === "13" &&
          change.changeType === "buff"
      ) ?? [];

    expect(model1887PelletChanges).toHaveLength(1);
    expect(model1887PelletChanges[0]?.changeSummary).toBe(
      "Increased pellet damage from 12 to 13"
    );
  });
});

describe("Update 11.3.0 archive data", () => {
  it.each([
    ["c4-heavy", "Increased cooldown from 30s to 45s"],
    ["grappling-hook-light", "Decreased cooldown from 7s to 6s"],
    ["bfm-titan", "Increased damage from 88 to 90"],
    ["dagger", "Lunge distance and reliability increased"],
    [
      "dual-blades",
      "Precision, lunge, Cross Slash, and Deflect movement improved",
    ],
    ["famas", "Increased damage from 23 to 24"],
    [
      "ks-23",
      "Damage decreased from 110 to 104; falloff multiplier increased from 0.64 to 0.675",
    ],
    [
      "riot-shield",
      "Precision, lunge, damage, and Shield Bash reliability increased",
    ],
    ["spear", "Primary and secondary attack damage increased"],
    [
      "dome-shield-heavy",
      "Fixed friendly melee attacks damaging the Dome Shield",
    ],
  ])("adds the official 11.3.0 history entry for %s", async (slug, summary) => {
    const detail = await getWeaponArchiveDetail(slug);
    const update = detail?.history.find(
      entry => entry.patch.versionLabel === "11.3.0"
    );

    expect(update?.patch).toMatchObject({
      title: "Update 11.3.0",
      patchDate: "2026-07-30",
      sourceUrl: "https://www.reachthefinals.com/patchnotes/11-30",
    });
    expect(update?.changes.map(change => change.changeSummary)).toContain(
      summary
    );
  });

  it.each([
    ["bfm-titan", 95, 142.5, 475],
    ["famas", 24, 36, 648],
    ["ks-23", 100, null, 600],
    ["spear", 82, null, null],
  ])(
    "returns the latest live %s damage while keeping its 11.3 history",
    async (slug, bodyDamage, headDamage, damagePerMagazine) => {
      const detail = await getWeaponArchiveDetail(slug);

      expect(detail?.baselineSource?.versionLabel).toBe("12.7.0");
      expect(detail?.baselineStats[0]).toMatchObject({
        bodyDamage,
        headDamage,
        damagePerMagazine,
      });
    }
  );
});

describe("Update 11.6.0 archive data", () => {
  it.each([
    [
      "lockbolt-heavy",
      "Reload animation shortened and ammo restock timing moved earlier",
    ],
    ["dematerializer-medium", "Cooldown reduced and item raise time removed"],
    ["evasive-dash-light", "Cooldown decreased from 6.5s to 6s per charge"],
    [
      "guardian-turret-medium",
      "Faster activation, more health, and shorter remote-retrieve cooldown",
    ],
    ["akm", "Damage increased from 20 to 21"],
    ["arn-220", "Fire rate increased and reload animations shortened"],
    ["bfm-titan", "Damage falloff multiplier increased from 0.65 to 0.7"],
    [
      "cerberus-12ga",
      "Pellet damage increased from 8 to 9; full-shot damage increased from 104 to 117",
    ],
    [
      "dagger",
      "Primary and Backstab damage increased with longer lunge durations",
    ],
    ["dual-blades", "Precision zone angle increased from 9° to 12°"],
    [
      "ks-23",
      "Range reduced with lower falloff multiplier and shorter falloff ranges",
    ],
    ["m11", "Recoil and ADS dispersion increased to reduce effective range"],
    ["recurve-bow", "Maximum-draw damage increased from 124 to 126"],
    [
      "riot-shield",
      "Primary damage and Shield Bash damage increased; 5m lunge fix applied",
    ],
    [
      "spear",
      "Lunge reach, speed, sweep size, and Spin Attack sequence timing improved",
    ],
    [
      "xp-54",
      "Full-mag recoil curve fixed and airborne ADS dispersion reduced by 8%",
    ],
  ])("adds the official 11.6.0 history entry for %s", async (slug, summary) => {
    const detail = await getWeaponArchiveDetail(slug);
    const update = detail?.history.find(
      entry => entry.patch.versionLabel === "11.6.0"
    );

    expect(update?.patch).toMatchObject({
      title: "Update 11.6.0",
      patchDate: "2026-08-20",
      sourceUrl: "https://www.reachthefinals.com/patchnotes/11-60",
    });
    expect(update?.changes.map(change => change.changeSummary)).toContain(
      summary
    );
  });

  it("captures the direct Dual Blades and Riot Shield weapon bug fixes", async () => {
    const dualBlades = await getWeaponArchiveDetail("dual-blades");
    const riotShield = await getWeaponArchiveDetail("riot-shield");

    const dualUpdate = dualBlades?.history.find(
      entry => entry.patch.versionLabel === "11.6.0"
    );
    const riotUpdate = riotShield?.history.find(
      entry => entry.patch.versionLabel === "11.6.0"
    );

    expect(dualUpdate?.changes.map(change => change.changeSummary)).toContain(
      "Environmental damage and Deflect damage modifiers corrected"
    );
    expect(riotUpdate?.changes.map(change => change.changeSummary)).toContain(
      "Third-person impact visual and sound effects restored"
    );
  });

  it("advances numeric baseline stats affected by 11.6", async () => {
    const akm = await getWeaponArchiveDetail("akm");
    expect(akm?.baselineSource?.versionLabel).toBe("12.7.0");
    expect(akm?.baselineStats[0]).toMatchObject({
      bodyDamage: 21,
      headDamage: 31.5,
    });

    const arn = await getWeaponArchiveDetail("arn-220");
    expect(arn?.baselineStats[0]).toMatchObject({
      rateOfFireRpm: 750,
      emptyReloadTimeSeconds: 2.7,
    });

    const bfr = await getWeaponArchiveDetail("bfm-titan");
    expect(bfr?.baselineStats[0]).toMatchObject({
      damageDropoffModifierAtMaxRange: 70,
    });

    const cerberus = await getWeaponArchiveDetail("cerberus-12ga");
    expect(cerberus?.baselineStats[0]).toMatchObject({
      bodyDamage: 117,
      damagePerMagazine: 351,
    });

    const dagger = await getWeaponArchiveDetail("dagger");
    expect(dagger?.baselineStats.map(stat => stat.bodyDamage)).toEqual([
      70, 90, 340,
    ]);

    const ks23 = await getWeaponArchiveDetail("ks-23");
    expect(ks23?.baselineStats[0]).toMatchObject({
      damageDropoffMinRange: 12,
      damageDropoffMaxRange: 22,
      damageDropoffModifierAtMaxRange: 58,
    });

    const recurve = await getWeaponArchiveDetail("recurve-bow");
    const charged = recurve?.baselineStats.find(
      stat => stat.name === "Recurve Bow (Charged)"
    );
    expect(charged).toMatchObject({
      bodyDamage: 126,
      headDamage: 189,
    });

    const riotShield = await getWeaponArchiveDetail("riot-shield");
    expect(riotShield?.baselineStats[0]).toMatchObject({
      bodyDamage: 90,
      stkLightBody: 2,
      stkMediumBody: 3,
      stkHeavyBody: 4,
    });
  });

  it("exposes current handling modifiers for M11 and XP-54 baseline cards", async () => {
    const m11 = await getWeaponArchiveDetail("m11");
    const xp54 = await getWeaponArchiveDetail("xp-54");

    const m11Raw = JSON.parse(
      m11?.baselineStats[0]?.rawValues ?? "{}"
    ) as Record<string, string>;
    const xp54Raw = JSON.parse(
      xp54?.baselineStats[0]?.rawValues ?? "{}"
    ) as Record<string, string>;

    expect(m11Raw).toMatchObject({
      handlingPatch: "11.6.0",
      hipFireRecoilModifier: "+75%",
      adsRecoilModifier: "+25%",
      adsDispersionModifier: "+25%",
      airborneAdsDispersionModifier: "+120%",
    });
    expect(xp54Raw).toMatchObject({
      handlingPatch: "11.6.0",
      airborneAdsDispersionModifier: "-8%",
      recoilCurveStatus: "Corrected",
    });
  });
});

describe("Update 11.7.0 archive data", () => {
  it("retains the original Shockwave glitch buff in its history", async () => {
    const detail = await getWeaponArchiveDetail("shockwave-medium");

    expect(detail).not.toBeNull();
    expect(detail?.weapon.latestPatch).toBe("12.7.0");
    expect(detail?.weapon.latestPatchDate).toBe("2026-12-10");

    const update = detail?.history.find(
      entry => entry.patch.versionLabel === "11.7.0"
    );

    expect(update?.patch).toMatchObject({
      title: "Update 11.7.0",
      patchDate: "2026-08-27",
      sourceUrl: "https://www.reachthefinals.com/patchnotes/11-70",
    });

    expect(update?.changes).toContainEqual(
      expect.objectContaining({
        weaponId: "item_shockwave_medium",
        changeType: "buff",
        changeSummary:
          "Hits now apply a 2-second glitch effect to enemy players",
        statField: "enemy_glitch_duration",
        oldValue: null,
        newValue: "2s",
      })
    );
  });
});

describe("Respec Order 3.0 archive data", () => {
  it.each([
    [
      "dagger",
      "Backstab base damage increased, while full backstab damage decreased",
    ],
    ["lh1", "Damage falloff begins and ends at shorter ranges"],
    ["sword", "Primary base and precise-hit damage decreased"],
    ["cb-01-repeater", "Damage and ranged damage increased"],
    ["chimera-xb", "Damage increased from 45 to 47"],
    ["dual-blades", "Primary and Cross Slash damage increased"],
    ["p90", "Damage increased from 14 to 15"],
    ["pike-556", "Damage increased from 49 to 56"],
    ["riot-shield", "Primary base and precise-hit damage increased"],
    ["bfm-titan", "Damage increased and reload duration decreased"],
    ["lewis-gun", "Fire rate increased from 500 to 520 RPM"],
    ["m60", "Fire rate increased from 580 to 590 RPM"],
    ["mgl32", "Damage increased from 83 to 97"],
  ])(
    "adds the Cashout-only Respec Order history entry for %s",
    async (slug, summary) => {
      const detail = await getWeaponArchiveDetail(slug);
      const update = detail?.history.find(
        entry => entry.patch.versionLabel === "11.10.0"
      );

      expect(update?.patch).toMatchObject({
        title: "Respec Order 3.0",
        patchDate: "2026-09-16",
        sourceUrl:
          "https://www.reachthefinals.com/patchnotes/s11-respec-order-3",
      });
      expect(update?.changes.map(change => change.changeSummary)).toContain(
        summary
      );
    }
  );

  it("uses live Season 12 values instead of the old temporary test", async () => {
    const pike = await getWeaponArchiveDetail("pike-556");
    const bfr = await getWeaponArchiveDetail("bfm-titan");

    expect(pike?.baselineSource?.versionLabel).toBe("12.7.0");
    expect(pike?.baselineStats[0]?.bodyDamage).toBe(50);
    expect(bfr?.baselineStats[0]?.bodyDamage).toBe(95);
  });
});

describe("Season 12 live weapon stats", () => {
  it.each([
    ["bfr-titan", 95, 142.5],
    ["cb-01-repeater", 88, 132],
    ["chimera-xb", 47, 70.5],
    ["ks-23", 100, null],
    ["lh1", 42, 84],
    ["mgl32", 97, null],
    ["p90", 15, 22.5],
    ["pike-556", 50, 75],
    ["r357", 76, 152],
    ["sr-84", 130, 227.5],
    ["sword", 100, null],
    ["dual-blades", 120, null],
    ["riot-shield", 90, null],
  ])(
    "reconciles %s with the Krome launch baseline and official patches",
    async (slug, bodyDamage, headDamage) => {
      const detail = await getWeaponArchiveDetail(String(slug));
      expect(detail?.baselineSource?.versionLabel).toBe("12.7.0");
      expect(detail?.baselineStats[0]).toMatchObject({
        bodyDamage,
        headDamage,
      });
      expect(
        detail?.history.some(entry => entry.patch.versionLabel === "12.0.0")
      ).toBe(true);
    }
  );

  it("updates fire rate, magazine, falloff and derived magazine damage", async () => {
    expect(
      (await getWeaponArchiveDetail("m60"))?.baselineStats[0].rateOfFireRpm
    ).toBe(600);
    expect(
      (await getWeaponArchiveDetail("lewis-gun"))?.baselineStats[0]
        .rateOfFireRpm
    ).toBe(520);
    expect(
      (await getWeaponArchiveDetail("xp-54"))?.baselineStats[0]
    ).toMatchObject({
      bodyDamage: 16,
      magazineSize: 34,
      damagePerMagazine: 544,
    });
    const lh1 = (await getWeaponArchiveDetail("lh1"))?.baselineStats[0];
    expect(lh1).toMatchObject({
      damageDropoffMinRange: 35,
      damageDropoffMaxRange: 45,
      damagePerMagazine: 630,
      stkLightBody: 5,
      stkHeavyBody: 8,
    });
    expect(JSON.parse(lh1?.rawValues ?? "{}").damageDropoffMinRange).toBe(
      "35m"
    );
  });

  it("keeps accurate primary and secondary melee profiles", async () => {
    expect(
      (await getWeaponArchiveDetail("dagger"))?.baselineStats.map(
        s => s.bodyDamage
      )
    ).toEqual([70, 90, 340]);
    expect(
      (await getWeaponArchiveDetail("dual-blades"))?.baselineStats.map(
        s => s.bodyDamage
      )
    ).toEqual([120, 155]);
    expect(
      (await getWeaponArchiveDetail("riot-shield"))?.baselineStats.map(
        s => s.bodyDamage
      )
    ).toEqual([90, 50]);
  });

  it("covers every weapon and uses current archetype health for all body-shot counts", async () => {
    const { listWeaponArchiveItems } = await import("./weaponArchiveData");
    const list = await listWeaponArchiveItems({ category: "Weapon" });
    expect(list).toHaveLength(38);
    for (const item of list) {
      const detail = await getWeaponArchiveDetail(item.slug);
      expect(detail?.baselineStats.length).toBeGreaterThan(0);
      for (const stat of detail!.baselineStats) {
        if (!stat.bodyDamage) continue;
        expect(stat.stkLightBody).toBe(Math.ceil(175 / stat.bodyDamage));
        expect(stat.stkMediumBody).toBe(Math.ceil(250 / stat.bodyDamage));
        expect(stat.stkHeavyBody).toBe(Math.ceil(325 / stat.bodyDamage));
      }
    }
  });

  it.each([
    "true-sight-light",
    "mimic-device-light",
    "translocator-light",
    "sonar-grenade-medium",
  ])("includes %s and its launch history", async slug => {
    const detail = await getWeaponArchiveDetail(slug);
    expect(
      detail?.history.some(entry => entry.patch.versionLabel === "12.0.0")
    ).toBe(true);
  });
});

describe("December 10 balance snapshot", () => {
  it.each([
    ["93r", 25, 1000, 27],
    ["cb-01-repeater", 88, 66, 8],
    ["akm", 21, 600, 36],
    ["fcar", 25, 500, 20],
    ["chimera-xb", 47, 260, 15],
  ])(
    "updates %s live stats and history",
    async (slug, damage, rpm, magazine) => {
      const detail = await getWeaponArchiveDetail(slug);
      expect(detail?.baselineStats[0]).toMatchObject({
        bodyDamage: damage,
        rateOfFireRpm: rpm,
        magazineSize: magazine,
        damagePerMagazine: damage * magazine,
      });
      expect(
        detail?.history.some(entry =>
          ["12.2.0", "12.7.0"].includes(entry.patch.versionLabel)
        )
      ).toBe(true);
    }
  );
  it("retains the Shockwave nerf and subsequent rework", async () => {
    const detail = await getWeaponArchiveDetail("shockwave-medium");
    expect(detail?.history[0].patch.versionLabel).toBe("12.7.0");
    expect(
      detail?.history.some(entry => entry.patch.versionLabel === "12.3.0")
    ).toBe(true);
  });
});
