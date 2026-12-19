# Character sheet

The player sees five bars: Smart, Happy, Looks, Health, and Energy. Smart, Happy, Looks, and Health are a blend of the ten metrics and the born body. Energy is not in that blend. It stays the tank the birthday refills. Later, Energy becomes its own composite: all ten metrics, age, and exhaustion.

The fade on a quiet year is still not running. Turning that on is an unfreeze.

## Ten metrics

| Metric | Starts | What moves it |
|---|---|---|
| Knowledge | Rolled, tugged a little toward a parent | Study, reading, a course, skilled work. Idle years rust it |
| Street smarts | Rolled apart from Knowledge | The alley, work politics, surviving a con, getting away with a lie. Idle years rust it |
| Lust | 50. No parent, no birthday | Lean in, a hookup, a mistress, sneaking, flirt, a night out. Stopping or walking away lowers it |
| Willpower | Rolled | Finishing a year you started. Quitting, an affair, or breaking your own word lowers it |
| Generosity | Rolled | Gifts, helping family, time with a child. Insults, cheating, and hoarding lower it |
| Cheer | Rolled | Friends, a steady home, a win. Grief, debt, shelter, guilt, and illness lower it |
| Charm | Rolled | Time with people, a flirt that works, a public job. Isolation, insults, and a scandal lower it. Idle years rust it |
| Ambition | 50. No parent, no birthday | Enroll, take a job, switch jobs. Quitting lowers it. A later business or fame chase will write it the same way |
| Fitness | The athletic value already stored | Gym, a walk, a jog. Idle years rust it |
| Notoriety | 0, and a tag | Public work, scandal, or a crime that gets out. A quiet year fades the number. The tag stays until a new cause: respected, mixed, or infamous |

Lust and Ambition move only when the player chooses. A birthday does not touch them. Knowledge and Street smarts are rolled apart on purpose. Lust and Willpower are rolled apart on purpose.

One press of a choice moves that metric by about 4. A softer press, such as a flirt or a night out, moves it by about 2. It takes a run of the same choice to pin a meter.

## Three born anchors

These are the body the five bars already start from. They are not extra personality.

| Anchor | What it is |
|---|---|
| Face | The looks rolled at birth. It barely moves |
| Constitution | The health rolled at birth. Age and illness, when the core is opened for them, hit this |
| Stamina | The energy tank. On a birthday it refills toward the era recovery. It does not rust like a skill |

## How the bars are calculated

Smart, Happy, Looks, and Health are integers from 0 to 100, recalculated from the sheet. Energy is left alone.

```
Smart  = round(0.60 × Knowledge + 0.40 × Street smarts)

willShown = Willpower − max(0, (Lust − 50) × 0.15)
notorietyMood = 0
  respected: + min(8, round(Notoriety × 0.08))
  mixed:       0
  infamous:  − min(12, round(Notoriety × 0.12))
Happy  = round(0.50 × Cheer + 0.25 × willShown + 0.15 × Generosity + 0.10 × Charm + notorietyMood)

Looks  = round(0.45 × Face + 0.30 × Charm + 0.25 × Fitness)

Health = round(0.40 × Constitution + 0.40 × Fitness + 0.20 × Cheer)

Energy is not calculated here.
```

Lust at 50 changes nothing. Lust at 90 pulls the Willpower piece of Happy down by 6 before the weight is applied. Ambition does not move Energy. A master of the gym raises Health and Looks through Fitness. The birthday still refills Energy on its own.

A fast event writes the metric, then the bar is recalculated. A kiss raises Cheer. A degree raises Knowledge. The bar is not edited on its own once this sheet is on.

## Activity memory

A habit is the memory of one activity. It is not a good-or-bad score. The alley is not negative. Repeating it raises the odds. The cops are a separate heat.

Each activity stores:

| Figure | Meaning |
|---|---|
| Volume | How many birthdays you did it at least once. This is the long memory |
| Streak | How many birthdays in a row. A quiet year steps it down by 1. It does not snap to 0 |
| Heat | Only where the activity can blow up. A quiet year clears it faster than a skill fades |

The first time you do that activity in a year marks the year active. A second visit in the same year can still nudge the metric. It does not add a second year of volume.

Activities that exist now, and the metric they write:

| Activity | Metric | Heat |
|---|---|---|
| Self-study, read, study harder | Knowledge | No |
| Workout, walk and jog | Fitness | No |
| Night out | Lust +2, and Charm | No |
| Flirt | Lust +2 | No |
| Lean in, hookup, mistress, keep sneaking | Lust +4 | Yes, once sneaking is a habit |
| Stop, walk away, keep a little distance | Lust −4 | No |
| Enroll, take a job, switch jobs | Ambition +4 | No |
| Quit the job | Ambition −4 | No |
| Risky side hustle | Street smarts | Yes |

Gifts and helping family write Generosity. Finishing a school year or a job year writes Willpower. Those two do not rust on a quiet birthday.

These writes are on the buttons. A night out or a flirt adds 2 Lust. A landed kiss, a hookup, a mistress, or keeping the sneak adds 4. Stopping, walking away, or keeping a little distance takes 4 off. Enrolling, taking a job, or switching jobs adds 4 Ambition. Quitting takes 4 off. A gift or time with family adds 4 Generosity. An insult takes 4 off. A side hustle that pays off adds 4 Street smarts. Getting caught or exposed adds 4 Notoriety and sets the tag to infamous. The birthday does not write any of these. A job the year assigns on its own does not raise Ambition.

## Odds

Volume and streak raise the chance the activity pays off. Heat raises the chance of the blowback. The blowback is its own roll.

```
payoff = base + min(30, volume × 3) + min(16, streak × 4)
caught = heatBase + heat
```

The alley, as the example, starts near a 55% payoff and an 8% chance of trouble. Ten steady years sit near the cap of the bonus. One try stays near the base, with almost no heat. This roll is not built. It is the shape later packs use.

## Decay

A quiet year rusts a practiced skill. Volume and the streak you had when you stopped both slow that rust. Together they cannot stop it. A master still loses about 2 points of Fitness in a silent year.

Practiced skills and their base decay per quiet year:

| Skill | Base |
|---|---|
| Fitness | 6 |
| Street smarts | 4 |
| Charm | 4 |
| Knowledge | 3 |

```
streakSlow = 1 − min(0.45, max(0, streakAtStop − 1) × 0.09)
volumeSlow = 1 − min(0.50, volume × 0.04)
decay      = round(base × streakSlow × volumeSlow)
```

Volume's slowdown caps once you have done it for 13 years (half off). Streak's slowdown caps at a run of 6 (a bit under half off). A streak of 1 gives no relief.

| Built up | One quiet year of Fitness |
|---|---|
| Volume 1, streak 1 | −6, and the streak ends |
| Volume 10, streak 6 | −2, streak 6 → 5 |
| Both caps hit | −2 |

Then the streak steps down by 1, and that new streak is what next year's fade uses. Knowledge uses the same shape with base 3, so a one-year student loses 3 and a ten-year streak loses 1.

Heat does not use this slowdown. Each year you do the risky activity adds 2 heat. A quiet year subtracts 3, and heat cannot fall below 0.

Notoriety uses the slow formula with base 3, so a one-year scandal fades by about 3 and a long public life fades by about 1. The tag does not clear when the number does. A new cause replaces the tag.

Lust, Ambition, Willpower, Generosity, and Cheer do not rust because a year was skipped. Cheer still moves when something in the year hurts or helps. Stamina refills. Face and Constitution are not activity skills.

## What the packs read

The packs read the ten metrics. They do not read Smart, Happy, Looks, or Health as inputs, because those four are the output.

| Pack | Reads |
|---|---|
| Getting caught | Partner's smarts and bond, the other person's slip, minus your Charm, Street smarts, and Willpower above 50 |
| A lean-in | Their bond and attraction, plus your Charm and Lust above 50 |
| Rinder match | Face, Charm, and money |
| Rinder hookup | Face, Charm, Lust, and their attraction |
| Asking someone to be a mistress | Your Charm and Street smarts, against their smarts |
| They stay after they know | Their bond, plus your Charm and Generosity |
| Friend cap and clicking with someone | Charm, Generosity, and Cheer. Your vibe is Knowledge, Fitness, Cheer, or Ambition |
| Parents giving cash | Generosity, on top of how close you are |
| Scholarship, GPA, a career track | Knowledge |
| A sports discount or a draft | Fitness |
| Skills | Analytical is Knowledge. Wellness is Fitness. Leadership is Charm, Ambition, and Street smarts. Rapport is Charm and Generosity |

Energy is still only the tank. A kiss spends and restores it directly. It does not come from the sheet.

## What stays off this page

Skills, when they come, are learned scores fed by Knowledge, Ambition, and Fitness. Fame, the number already in the save, follows Notoriety until a fame pack needs its own rule. The rent tier you buy is money. It does not write a metric.
