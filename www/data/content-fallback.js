const BUTTERFLY_STORAGE_KEY = 'moksha_butterfly_v1_0_1';
const MAX_ACTIVE_NPCS = 60;
const MAX_NPC_MEMORIES = 12;
const MAX_CONSEQUENCE_TAGS = 40;

const EMBEDDED_EVENTS_DATA = {
  "schemaVersion": "4.0.0",
  "events": [
    {
      "id": "evt_petty_neighbor_parking",
      "title": "Petty Driveway & Parking Spat",
      "category": "rivalry_petty",
      "arcId": "arc_petty_friction",
      "arcStage": 1,
      "conditions": {
        "minAge": 16,
        "maxAge": 90,
        "requiredFlags": [],
        "forbiddenFlags": ["lifelong_rivalry_active"],
        "hasActiveRival": false
      },
      "cooldownYears": 5,
      "weight": 1.15,
      "promptTemplate": "In {city}, {name} clashes with {npcName} ({npcRole}) over reserved parking and noise. Memory: {npcMemory}.",
      "choices": [
        {
          "id": "ch_petty_clapback",
          "label": "Leave a sharp note and start a petty feud",
          "outcomeTemplate": "{name} traded petty barbs in {city}, starting a minor rivalry with {npcName} of {npcFamily}.",
          "statDeltas": { "happy": -2, "energy": -4 },
          "habitImpacts": {},
          "rivalImpact": { "action": "create", "familyName": "Kessler", "grudgeScore": -25, "tags": ["petty", "street-level"] },
          "npcEffects": [
            {
              "target": "primaryRival",
              "createIfMissing": true,
              "role": "Neighbor Rival",
              "traits": ["stubborn", "petty"],
              "goals": ["win_neighborhood_standing"],
              "affinityDelta": -25,
              "trustDelta": -20,
              "respectDelta": -5,
              "statDeltas": { "happy": -3, "energy": -4 },
              "memoryType": "petty_clash",
              "memorySummary": "Traded sharp barbs over parking and rules in {city}."
            }
          ],
          "consequenceTags": ["petty_feud_started"],
          "karmaDelta": -2,
          "setFlags": ["petty_feud_started"],
          "clearFlags": []
        },
        {
          "id": "ch_let_it_slide",
          "label": "Shrug it off and keep the peace",
          "outcomeTemplate": "{name} let the minor annoyance go in {city}, keeping things calm.",
          "statDeltas": { "happy": 3, "energy": 2 },
          "habitImpacts": {},
          "rivalImpact": { "action": "none" },
          "npcEffects": [
            {
              "target": "primaryRival",
              "createIfMissing": false,
              "affinityDelta": 8,
              "trustDelta": 6,
              "memoryType": "de_escalation",
              "memorySummary": "Chose calm over a petty dispute in {city}."
            }
          ],
          "consequenceTags": ["kept_peace_early"],
          "karmaDelta": 2,
          "setFlags": [],
          "clearFlags": []
        }
      ]
    },
    {
      "id": "evt_career_backstab_deal",
      "title": "High-Stakes Deal Sabotage",
      "category": "rivalry_career",
      "arcId": "arc_dynasty_feud",
      "arcStage": 1,
      "conditions": {
        "minAge": 20,
        "maxAge": 68,
        "requiredFlags": [],
        "forbiddenFlags": ["peace_brokered"],
        "hasActiveRival": false
      },
      "cooldownYears": 6,
      "weight": 0.9,
      "promptTemplate": "While working as {jobTitle} in {city}, {name} faces {npcName} ({npcRole}, {npcFamily}) over a major account.",
      "choices": [
        {
          "id": "ch_screw_opponent",
          "label": "Outmaneuver and sink the rival's pitch",
          "outcomeTemplate": "{name} blindsided {npcName} of {npcFamily} in {city}, turning a career clash into a bitter feud.",
          "statDeltas": { "smart": 4, "money": 5, "happy": -3, "energy": -8 },
          "habitImpacts": { "study": { "activeThisYear": true, "consistencyDelta": 0.05 } },
          "rivalImpact": { "action": "create", "familyName": "Vance-Sterling", "grudgeScore": -55, "tags": ["career", "business", "sabotage"] },
          "npcEffects": [
            {
              "target": "primaryRival",
              "createIfMissing": true,
              "role": "Career Nemesis",
              "traits": ["ambitious", "vengeful", "calculating"],
              "goals": ["outclass_in_career", "protect_family_reputation"],
              "affinityDelta": -55,
              "trustDelta": -50,
              "respectDelta": 10,
              "statDeltas": { "happy": -12, "smart": 3, "wealth": -500 },
              "memoryType": "career_betrayal",
              "memorySummary": "Sabotaged a high-stakes pitch in {city} while working as {jobTitle}."
            }
          ],
          "consequenceTags": ["sabotaged_rival_pitch", "major_rivalry_active"],
          "karmaDelta": -8,
          "setFlags": ["career_feud_sparked", "major_rivalry_active"],
          "clearFlags": []
        },
        {
          "id": "ch_win_fairly",
          "label": "Compete strictly on merit",
          "outcomeTemplate": "{name} won respect in {city} by playing straight as {jobTitle}.",
          "statDeltas": { "smart": 3, "happy": 4 },
          "habitImpacts": { "study": { "activeThisYear": true, "consistencyDelta": 0.06 } },
          "rivalImpact": { "action": "none" },
          "consequenceTags": ["played_straight_in_career"],
          "karmaDelta": 6,
          "setFlags": ["fair_competitor"],
          "clearFlags": []
        }
      ]
    },
    {
      "id": "evt_lifelong_feud_forge",
      "title": "A Feud That Refuses to Die",
      "category": "rivalry_lifelong",
      "arcId": "arc_dynasty_feud",
      "arcStage": 2,
      "conditions": {
        "minAge": 24,
        "maxAge": 95,
        "requiredFlags": ["major_rivalry_active"],
        "forbiddenFlags": ["lifelong_rivalry_active", "peace_brokered"],
        "hasActiveRival": true
      },
      "cooldownYears": 6,
      "weight": 1.65,
      "promptTemplate": "Years of clashes in {city} between {name} and {npcName} ({npcFamily})—shaped by '{npcMemory}'—have hardened into a lifelong conflict.",
      "choices": [
        {
          "id": "ch_lock_lifelong_feud",
          "label": "Lock in a lifelong rivalry",
          "outcomeTemplate": "{name} and {npcName} locked into a lifelong rivalry across {city}, carrying the {npcFamily} grudge forward.",
          "statDeltas": { "happy": -5, "smart": 3, "health": -2 },
          "habitImpacts": {},
          "rivalImpact": { "action": "escalate", "grudgeDelta": -25, "tags": ["lifelong", "nemesis"] },
          "npcEffects": [
            {
              "target": "primaryRival",
              "createIfMissing": false,
              "affinityDelta": -25,
              "trustDelta": -25,
              "respectDelta": 8,
              "statDeltas": { "happy": -6, "smart": 2 },
              "memoryType": "lifelong_vow",
              "memorySummary": "Locked into a lifelong rivalry with {name} in {city}."
            }
          ],
          "consequenceTags": ["lifelong_rivalry_active"],
          "karmaDelta": -5,
          "setFlags": ["lifelong_rivalry_active"],
          "clearFlags": []
        },
        {
          "id": "ch_bury_hatchet",
          "label": "Call off the war before it consumes you",
          "outcomeTemplate": "{name} stepped back from the brink with {npcName} in {city}.",
          "statDeltas": { "happy": 7, "health": 3 },
          "habitImpacts": { "sleep": { "activeThisYear": true, "consistencyDelta": 0.06 } },
          "rivalImpact": { "action": "resolve", "grudgeDelta": 55, "resolveIfAbove": 25 },
          "npcEffects": [
            {
              "target": "primaryRival",
              "createIfMissing": false,
              "affinityDelta": 45,
              "trustDelta": 35,
              "memoryType": "truce_offered",
              "memorySummary": "Agreed to step back from an escalating feud in {city}."
            }
          ],
          "consequenceTags": ["peace_brokered"],
          "karmaDelta": 8,
          "setFlags": ["peace_brokered"],
          "clearFlags": ["major_rivalry_active"]
        }
      ]
    },
    {
      "id": "evt_heir_next_gen_rivalry",
      "title": "Heir Meets the Rival's Next Generation",
      "category": "rivalry_generational",
      "arcId": "arc_dynasty_feud",
      "arcStage": 3,
      "conditions": {
        "minAge": 26,
        "maxAge": 110,
        "requiredFlags": ["has_children"],
        "forbiddenFlags": ["generational_rivalry_unlocked"],
        "hasActiveRival": true
      },
      "cooldownYears": 6,
      "weight": 1.75,
      "promptTemplate": "In {city}, {name}'s heir crosses paths with {npcName}'s next generation from {npcFamily} ({heirName} vs. {npcFamily} heir).",
      "choices": [
        {
          "id": "ch_unlock_generational_rivalry",
          "label": "Fuel the next-gen clash into a generational rivalry",
          "outcomeTemplate": "A generational rivalry erupted between {heirName} and {npcFamily}'s next generation in {city}.",
          "statDeltas": { "happy": -4, "smart": 4 },
          "habitImpacts": {},
          "rivalImpact": { "action": "inherit_next_gen", "grudgeDelta": -20, "tags": ["generational", "dynasty-blood"] },
          "npcEffects": [
            {
              "target": "primaryRival",
              "createIfMissing": false,
              "affinityDelta": -20,
              "trustDelta": -20,
              "memoryType": "generational_spark",
              "memorySummary": "Passed the {npcFamily} rivalry into the next generation in {city}."
            }
          ],
          "consequenceTags": ["generational_rivalry_unlocked", "lifelong_rivalry_active"],
          "karmaDelta": -6,
          "setFlags": ["generational_rivalry_unlocked", "lifelong_rivalry_active"],
          "clearFlags": []
        },
        {
          "id": "ch_end_dynasty_blood",
          "label": "Keep the next generation clear of the feud",
          "outcomeTemplate": "{name} kept {heirName} clear of the {npcFamily} feud in {city}.",
          "statDeltas": { "happy": 6, "smart": 3 },
          "habitImpacts": {},
          "rivalImpact": { "action": "resolve", "grudgeDelta": 35 },
          "consequenceTags": ["dynasty_peace"],
          "karmaDelta": 7,
          "setFlags": ["dynasty_peace"],
          "clearFlags": []
        }
      ]
    },
    {
      "id": "evt_health_study_karma_crossroads",
      "title": "Wellness, Mastery & Karma Crossroads",
      "category": "holistic",
      "arcId": "arc_holistic_mastery",
      "arcStage": 1,
      "conditions": { "minAge": 22, "maxAge": 100 },
      "cooldownYears": 5,
      "weight": 1.25,
      "promptTemplate": "In {city}, {name} balances physical vitality, sharp study habits, and everyday integrity alongside {npcName}.",
      "choices": [
        {
          "id": "ch_mentor_and_train",
          "label": "Share study notes and keep up your training",
          "outcomeTemplate": "{name} helped peers while staying disciplined in {city}, strengthening mind, health, and karma.",
          "statDeltas": { "health": 5, "smart": 5, "happy": 5 },
          "habitImpacts": {
            "gym": { "activeThisYear": true, "consistencyDelta": 0.07 },
            "study": { "activeThisYear": true, "consistencyDelta": 0.07 }
          },
          "rivalImpact": { "action": "none" },
          "npcEffects": [
            {
              "target": "primaryNpc",
              "createIfMissing": true,
              "role": "Study & Wellness Peer",
              "traits": ["disciplined", "supportive"],
              "goals": ["master_craft", "stay_healthy"],
              "affinityDelta": 14,
              "trustDelta": 12,
              "respectDelta": 10,
              "statDeltas": { "smart": 3, "health": 3, "happy": 3 },
              "memoryType": "shared_growth",
              "memorySummary": "Shared study notes and disciplined routines with {name} in {city}."
            }
          ],
          "consequenceTags": ["high_karma_path"],
          "karmaDelta": 10,
          "setFlags": ["high_karma_path"],
          "clearFlags": []
        },
        {
          "id": "ch_cut_corners_exam",
          "label": "Take a shortcut and hoard credit",
          "outcomeTemplate": "{name} grabbed quick credit in {city}, though karma and trust took a hit.",
          "statDeltas": { "smart": 3, "happy": -2, "energy": 4 },
          "habitImpacts": {},
          "rivalImpact": { "action": "none" },
          "npcEffects": [
            {
              "target": "primaryNpc",
              "createIfMissing": true,
              "role": "Colleague",
              "traits": ["observant", "cautious"],
              "goals": ["career_stability"],
              "affinityDelta": -12,
              "trustDelta": -18,
              "respectDelta": -8,
              "statDeltas": { "happy": -3 },
              "memoryType": "shortcut_noticed",
              "memorySummary": "Saw {name} cut corners for quick credit in {city}."
            }
          ],
          "consequenceTags": ["shortcut_taken"],
          "karmaDelta": -9,
          "setFlags": ["shortcut_taken"],
          "clearFlags": []
        }
      ]
    }
  ]
};

const EMBEDDED_CAREERS_DATA = {
  "schemaVersion": "4.0.0",
  "tracks": [
    {
      "id": "track_product_strategy",
      "title": "Product & Risk Strategy",
      "sector": "Analytics & Strategy",
      "baseSalaryUSD": 76000,
      "minSmart": 55,
      "requiredHabits": { "study": 1 },
      "rivalProne": true,
      "stages": ["Associate Analyst", "Product Analyst", "Senior Strategy Lead", "VP of Product Strategy"]
    },
    {
      "id": "track_clinical_ops",
      "title": "Health & Vitality Systems",
      "sector": "Healthcare & Wellness",
      "baseSalaryUSD": 82000,
      "minSmart": 50,
      "requiredHabits": { "gym": 2 },
      "rivalProne": false,
      "stages": ["Health Coordinator", "Wellness Specialist", "Clinical Operations Lead", "Chief Wellness Director"]
    }
  ]
};

const NPC_TRAIT_POOL = [
  'ambitious', 'calculating', 'loyal', 'vengeful', 'analytical',
  'charismatic', 'disciplined', 'cautious', 'opportunistic', 'empathetic'
];

const NPC_GOAL_POOL = [
  'career_advancement', 'family_legacy', 'financial_security',
  'skill_mastery', 'settle_old_scores', 'community_standing'
];
