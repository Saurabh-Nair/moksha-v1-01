// Office gossip cards. One quiet birthday, one scene. The year door is untouched.
// A pick moves the traits it actually leans on, by 2 or 4.

function gossipWeight(kind) {
    if (kind === 'spread') return (st) => (100 - (st.smart || 0)) + (st.energy || 0) * 0.35;
    if (kind === 'tell') return (st) => (st.smart || 0) * 0.7 + (st.happy || 0) * 0.45;
    return (st) => (st.happy || 0) * 0.55 + (100 - (st.energy || 0)) * 0.3 + (st.health || 0) * 0.15;
}

function gossipOpt(kind, label, detail, hits, extra) {
    return Object.assign({ id: kind, label, detail, weight: gossipWeight(kind), hits }, extra || {});
}

const GOSSIP_TRAIT_NAMES = {
    knowledge: 'Knowledge',
    street: 'Street smarts',
    lust: 'Lust',
    willpower: 'Willpower',
    generosity: 'Generosity',
    cheer: 'Cheer',
    charm: 'Charm',
    ambition: 'Ambition',
    fitness: 'Fitness',
    notoriety: 'Notoriety'
};

const CAREER_GOSSIP = [
    {
        id: 'party-affair',
        play(n) {
            const a = n.speaker;
            const boss = n.boss;
            const other = n.other;
            return {
                title: 'Party confession',
                npcLine: `${a.name}, two drinks past honest, leans on the snack table. "I am having an affair with ${boss.name}. ${boss.name} is married. I am the other calendar."`,
                monologue: 'The playlist is still on. You came for a crisp and left holding a marriage.',
                choices: [
                    gossipOpt('spread', `Record ${a.name} and send it to the office chat`, `Or walk it straight to ${other.name} before the song changes. Same fire, smaller room.`, {
                        street: 4, generosity: -4, charm: -4, notoriety: 4, willpower: -2, ambition: 2
                    }, {
                        stress: 8, politics: 12, jobRisk: 12,
                        touch: [{ person: a, delta: -16, sour: true, heat: 18 }, { person: boss, delta: -20, sour: true, heat: 22 }, { person: other, delta: 4 }],
                        log: `${a.name}'s confession is loose in the building. ${boss.name} will know who pressed send.`,
                        toast: 'It is in the chat'
                    }),
                    gossipOpt('tell', `Send it only to ${boss.name}, then pull them aside`, `Same recording. One recipient. Ask if the marriage survived the chorus.`, {
                        street: 2, generosity: -2, charm: 2, willpower: 2, lust: 2, knowledge: 2
                    }, {
                        stress: 6, politics: 6, jobRisk: 6,
                        touch: [{ person: boss, delta: -12, sour: true, heat: 12 }, { person: a, delta: -8 }],
                        log: `You let ${boss.name} hear it from you. The confirmation was a long silence and a shorter temper.`,
                        toast: 'You asked the boss'
                    }),
                    gossipOpt('quiet', 'Shut up, enjoy the gossip, and get another drink', 'Who cares. None of this is your marriage, your chair, or your problem.', {
                        cheer: 4, lust: 2, willpower: -2, fitness: -2, street: -2, ambition: -2
                    }, {
                        stress: 2,
                        touch: [{ person: a, delta: 2 }],
                        log: `You let the confession stay between the punch bowl and the ceiling tiles.`,
                        toast: 'You had the crisp'
                    })
                ]
            };
        }
    },
    {
        id: 'resignation-draft',
        play(n) {
            const a = n.speaker;
            const boss = n.boss;
            const other = n.other;
            return {
                title: 'The draft',
                npcLine: `${a.name} whispers, "I saw ${boss.name}'s screen. The file is called FINAL-final-resignation. The first line is 'I quit this circus.'"`,
                monologue: 'A boss with one foot out the door is either your exit or your promotion. Usually it is just a tab they forgot.',
                choices: [
                    gossipOpt('spread', `Tell ${other.name} before the tab closes`, 'A resignation rumor travels faster than an actual resignation.', {
                        street: 4, ambition: 4, generosity: -2, charm: -2, notoriety: 2, knowledge: 2
                    }, {
                        stress: 4, politics: 8, jobRisk: 4,
                        touch: [{ person: boss, delta: -10, sour: true }, { person: other, delta: 3 }, { person: a, delta: -4 }],
                        log: `The building now thinks ${boss.name} is leaving. ${boss.name} is still sitting there.`,
                        toast: 'The rumor has legs'
                    }),
                    gossipOpt('tell', `Ask ${boss.name} if the circus is hiring clowns`, 'Show them you saw the title. Leave the speech for them.', {
                        street: 2, charm: 4, willpower: 2, knowledge: 2, ambition: 2
                    }, {
                        stress: 4, politics: 2,
                        touch: [{ person: boss, delta: -4 }, { person: a, delta: 2 }],
                        log: `${boss.name} closed the laptop like it had bitten them. They did not deny the filename.`,
                        toast: 'You named the file'
                    }),
                    gossipOpt('quiet', 'Assume it is a bit, and go refill the stapler', 'People title drafts the way they title playlists. Badly, and in private.', {
                        willpower: 4, cheer: 2, knowledge: 2, ambition: -2, street: -2
                    }, {
                        stress: -2,
                        log: `You left ${boss.name}'s resignation in the land of filenames.`,
                        toast: 'Stapler refilled'
                    })
                ]
            };
        }
    },
    {
        id: 'fish-frame',
        play(n) {
            const a = n.speaker;
            const other = n.other;
            const boss = n.boss;
            return {
                title: 'The fish',
                npcLine: `${a.name} looks personally accused. "Someone microwaved fish and told ${boss.name} it was me. I eat salad. Sad salad."`,
                monologue: `${other.name} has walked past twice smelling like a dock and an alibi.`,
                choices: [
                    gossipOpt('spread', `Name ${other.name} in the kitchen chat`, 'A photo of the container. No trial. The emoji court can take it from here.', {
                        street: 4, generosity: -4, charm: -2, notoriety: 2, cheer: 2
                    }, {
                        stress: 4, politics: 6, jobRisk: 2,
                        touch: [{ person: other, delta: -14, sour: true, heat: 16 }, { person: a, delta: 4 }, { person: boss, delta: -2 }],
                        log: `${other.name} is the fish, according to you. The kitchen believes the chat.`,
                        toast: 'The chat has a suspect'
                    }),
                    gossipOpt('tell', `Tell ${other.name} the salad knows`, 'Quietly. By the microwave. Where the evidence still beeps.', {
                        street: 2, charm: 2, willpower: 2, generosity: 2, knowledge: 2
                    }, {
                        stress: 2, politics: 2,
                        touch: [{ person: other, delta: -8, sour: true }, { person: a, delta: 4 }],
                        log: `${other.name} denied the fish with the confidence of someone who packed it.`,
                        toast: 'You said it to them'
                    }),
                    gossipOpt('quiet', 'Eat lunch outside like a person with a nose', 'The building can solve its own crimes. You are not the fish police.', {
                        willpower: 4, fitness: 2, cheer: 2, generosity: 2, street: -2
                    }, {
                        stress: -2,
                        touch: [{ person: a, delta: 2 }],
                        log: `You left the fish trial without a verdict.`,
                        toast: 'Lunch was outside'
                    })
                ]
            };
        }
    },
    {
        id: 'wrong-window',
        play(n) {
            const boss = n.boss;
            const a = n.speaker;
            const other = n.other;
            return {
                title: 'Wrong window',
                npcLine: `${a.name} turns their screen around, delighted and afraid. "${boss.name} just replied-all: love you, then wrong window, then the Q4 deck."`,
                monologue: 'The deck is now emotionally compromised. So is everyone who read it.',
                choices: [
                    gossipOpt('spread', `Forward the love-you to ${other.name} with no caption`, 'A caption would be journalism. This is sport.', {
                        street: 4, charm: -2, cheer: 4, notoriety: 2, generosity: -2, lust: 2
                    }, {
                        stress: 4, politics: 8, jobRisk: 4,
                        touch: [{ person: boss, delta: -12, sour: true }, { person: other, delta: 3 }],
                        log: `${boss.name}'s wrong window is now the right conversation.`,
                        toast: 'No caption needed'
                    }),
                    gossipOpt('tell', `Slack ${boss.name} a single "received"`, 'Let them know the building is married to that sentence now.', {
                        street: 2, charm: 2, willpower: 2, cheer: 2, knowledge: 2
                    }, {
                        stress: 4, politics: 4, jobRisk: 2,
                        touch: [{ person: boss, delta: -6 }],
                        log: `${boss.name} replied with a calendar hold titled "alignment." There is no agenda.`,
                        toast: 'They know you saw it'
                    }),
                    gossipOpt('quiet', 'Pretend Q4 has always included affection', 'You have survived worse subject lines. Barely.', {
                        willpower: 4, cheer: 2, charm: 2, street: -2, ambition: -2
                    }, {
                        log: `You let "love you" die in the thread like a normal person.`,
                        toast: 'Thread ignored'
                    })
                ]
            };
        }
    },
    {
        id: 'expendable-doodle',
        needsSkip: true,
        play(n) {
            const a = n.speaker;
            const skip = n.skip;
            const boss = n.boss;
            return {
                title: 'The doodle',
                npcLine: `${a.name} slides a photo across the desk. "${skip.name}'s notebook. Your name. Next to it, the word expendable, with a little star."`,
                monologue: 'A star is not a compliment when it is sitting beside a firing.',
                choices: [
                    gossipOpt('spread', `Show the doodle to ${boss.name} and the floor`, 'If you are expendable, the room can be expendable with you.', {
                        street: 4, ambition: 2, generosity: -4, charm: -2, notoriety: 4, willpower: -2
                    }, {
                        stress: 8, politics: 10, jobRisk: 10,
                        touch: [{ person: skip, delta: -16, sour: true, heat: 18 }, { person: boss, delta: -6 }, { person: a, delta: -4 }],
                        log: `The doodle is public. ${skip.name} has started writing in pencil, which is worse.`,
                        toast: 'The star is public'
                    }),
                    gossipOpt('tell', `Ask ${skip.name} what the star was for`, 'Maybe it was a gold star. It was not. Ask anyway.', {
                        street: 2, charm: 2, willpower: 4, knowledge: 2, ambition: 2
                    }, {
                        stress: 6, politics: 6, jobRisk: 6,
                        touch: [{ person: skip, delta: -10, sour: true }, { person: boss, delta: -2 }],
                        log: `${skip.name} said the star was "a bullet." Then they laughed. Then they stopped.`,
                        toast: 'You asked about the star'
                    }),
                    gossipOpt('quiet', 'Decide you are too busy to be expendable', 'Notes are not policy until someone reads them out loud. You will not be that someone.', {
                        willpower: 4, ambition: 2, cheer: 2, street: -2, knowledge: 2
                    }, {
                        stress: 2,
                        log: `You left your name in ${skip.name}'s notebook, unconfirmed and unshared.`,
                        toast: 'You stayed busy'
                    })
                ]
            };
        }
    },
    {
        id: 'bathroom-cry',
        play(n) {
            const a = n.speaker;
            const boss = n.boss;
            const other = n.other;
            return {
                title: 'Rehearsal',
                npcLine: `${other.name} is in the bathroom practicing a cry. ${a.name} mouths, "They want a raise. This is the warm-up."`,
                monologue: 'The third take was the most convincing. You hate that you ranked them.',
                choices: [
                    gossipOpt('spread', `Tell ${boss.name} the tears are in rehearsal`, 'A raise built on a bathroom performance deserves a critic.', {
                        street: 4, generosity: -4, charm: -2, ambition: 2, notoriety: 2, cheer: -2
                    }, {
                        stress: 4, politics: 6, jobRisk: 4,
                        touch: [{ person: other, delta: -14, sour: true, heat: 16 }, { person: boss, delta: 4 }, { person: a, delta: 2 }],
                        log: `${boss.name} nodded like a person who has also practiced. ${other.name} did not get the raise.`,
                        toast: 'The rehearsal leaked'
                    }),
                    gossipOpt('tell', `Knock and tell ${other.name} take three was the one`, 'They should hear it from you before the boss hears the acoustics.', {
                        charm: 4, generosity: 2, cheer: 2, street: 2, willpower: 2
                    }, {
                        stress: 2,
                        touch: [{ person: other, delta: -4 }, { person: a, delta: 2 }],
                        log: `${other.name} switched to take four, which was mostly nose.`,
                        toast: 'Notes delivered'
                    }),
                    gossipOpt('quiet', 'Wash your hands and un-hear the scene', 'Some art is not for an audience. Unfortunately it echoes.', {
                        willpower: 4, generosity: 4, cheer: -2, charm: 2, street: -2
                    }, {
                        log: `You left the rehearsal in the bathroom where it belonged.`,
                        toast: 'Hands washed'
                    })
                ]
            };
        }
    },
    {
        id: 'fun-aunt',
        play(n) {
            const a = n.speaker;
            const boss = n.boss;
            const other = n.other;
            return {
                title: 'Fun aunt',
                npcLine: `${a.name} shows you a phone that is not theirs. "${boss.name}'s kid joined the office chat and asked who the fun aunt is. The chat answered ${other.name}."`,
                monologue: 'The fun aunt has never brought a snack. The fun aunt has brought problems.',
                choices: [
                    gossipOpt('spread', `Pin the fun-aunt message in the chat`, 'History should be searchable.', {
                        street: 2, cheer: 4, charm: -2, notoriety: 4, generosity: -2, lust: 2
                    }, {
                        stress: 4, politics: 6, jobRisk: 2,
                        touch: [{ person: other, delta: -8, sour: true }, { person: boss, delta: -8 }, { person: a, delta: 2 }],
                        log: `${other.name} is pinned as the fun aunt. ${boss.name} removed the child and not the pin.`,
                        toast: 'Pinned'
                    }),
                    gossipOpt('tell', `Tell ${boss.name} the child has admin energy`, 'A parent should hear that the office chat has a minor plot now.', {
                        generosity: 4, charm: 2, knowledge: 2, willpower: 2, street: 2
                    }, {
                        stress: 2, politics: 2,
                        touch: [{ person: boss, delta: 6 }, { person: other, delta: 2 }],
                        log: `${boss.name} took the phone back and looked at ${other.name} for a long, parental second.`,
                        toast: 'The parent knows'
                    }),
                    gossipOpt('quiet', 'Let the fun aunt have this one', 'You are not explaining a group chat to a child or a boss.', {
                        willpower: 4, cheer: 2, charm: 2, ambition: -2, street: -2
                    }, {
                        log: `You let the fun-aunt election stand.`,
                        toast: 'Not your chat'
                    })
                ]
            };
        }
    },
    {
        id: 'kitchen-profile',
        play(n) {
            const a = n.speaker;
            const other = n.other;
            const boss = n.boss;
            return {
                title: 'The profile',
                npcLine: `${a.name} tilts a phone. "${other.name}'s dating photo is the office kitchen. ${boss.name} liked it. At 1:14 a.m. From the work account."`,
                monologue: 'The microwave has never looked more employed.',
                choices: [
                    gossipOpt('spread', `Drop the screenshot in the office chat`, 'The like is already public to anyone rude enough to look. You are that rude.', {
                        street: 4, notoriety: 4, generosity: -4, charm: -2, lust: 2, cheer: 2
                    }, {
                        stress: 6, politics: 8, jobRisk: 6,
                        touch: [{ person: other, delta: -12, sour: true }, { person: boss, delta: -14, sour: true, heat: 16 }],
                        log: `The kitchen photo and the 1:14 like are now a thread with forty replies and no work.`,
                        toast: 'The chat is dating'
                    }),
                    gossipOpt('tell', `Tell ${boss.name} the like was from the work account`, 'They can unlike it. They cannot un-1:14 it. Still, tell them.', {
                        street: 2, charm: 2, willpower: 2, knowledge: 2, generosity: 2
                    }, {
                        stress: 4, politics: 4, jobRisk: 4,
                        touch: [{ person: boss, delta: -8 }, { person: other, delta: -4 }],
                        log: `${boss.name} unliked it so fast the phone made a sad little sound.`,
                        toast: 'The like is gone'
                    }),
                    gossipOpt('quiet', 'Decide the microwave can have a private life', 'You did not ask to know anyone\'s 1:14.', {
                        willpower: 4, cheer: 2, lust: -2, street: -2, charm: 2
                    }, {
                        log: `You left the dating profile in the kitchen, which is where it already was.`,
                        toast: 'Not your like'
                    })
                ]
            };
        }
    },
    {
        id: 'scooter-pass',
        play(n) {
            const a = n.speaker;
            const boss = n.boss;
            const other = n.other;
            return {
                title: 'Parking',
                npcLine: `${a.name} points out the window, thrilled. "That is ${boss.name}'s parking pass. On a scooter. The scooter is ${other.name}'s. The helmet has googly eyes."`,
                monologue: 'Security will treat this as a crime. You are treating it as programming.',
                choices: [
                    gossipOpt('spread', 'Photograph the scooter and send it around', `${other.name} can explain the eyes. You can explain nothing, on purpose.`, {
                        street: 4, cheer: 4, charm: -2, notoriety: 2, generosity: -2, fitness: 2
                    }, {
                        stress: 2, politics: 6, jobRisk: 2,
                        touch: [{ person: other, delta: -10, sour: true }, { person: boss, delta: -8 }, { person: a, delta: 2 }],
                        log: `The googly-eyed scooter is the new logo. ${boss.name} had to fetch the pass from a stranger's handlebar.`,
                        toast: 'Photo sent'
                    }),
                    gossipOpt('tell', `Tell ${boss.name} where the pass went`, 'Be the helpful one. Collect the favor. Leave the eyes out of it if you can.', {
                        generosity: 2, charm: 4, ambition: 2, street: 2, willpower: 2
                    }, {
                        stress: 2,
                        touch: [{ person: boss, delta: 8 }, { person: other, delta: -6 }],
                        log: `${boss.name} got the pass back and looked at you like a person who remembers favors.`,
                        toast: 'Pass returned'
                    }),
                    gossipOpt('quiet', 'Walk past it like scooters steal things now', 'You do not police parking. Parking is a lifestyle.', {
                        willpower: 2, cheer: 4, fitness: 2, street: -2, ambition: -2
                    }, {
                        log: `You let the parking pass have its little adventure.`,
                        toast: 'Not your scooter'
                    })
                ]
            };
        }
    },
    {
        id: 'labeled-lunch',
        play(n) {
            const a = n.speaker;
            const other = n.other;
            const boss = n.boss;
            return {
                title: 'The label',
                npcLine: `${a.name} holds an empty box like a relic. "${other.name} ate the lunch with my name on it and left a note. The note says the weak perish."`,
                monologue: 'You have worked places where that note would be a value on the website.',
                choices: [
                    gossipOpt('spread', `Read the note out loud to ${boss.name}'s stand-up`, 'Culture is what you punish in public.', {
                        street: 2, charm: -2, cheer: 2, notoriety: 4, generosity: -4, ambition: 2
                    }, {
                        stress: 4, politics: 8, jobRisk: 4,
                        touch: [{ person: other, delta: -12, sour: true, heat: 14 }, { person: a, delta: 4 }, { person: boss, delta: -2 }],
                        log: `Stand-up became a lunch tribunal. ${other.name} said it was conceptual.`,
                        toast: 'Read aloud'
                    }),
                    gossipOpt('tell', `Hand the note back to ${other.name}`, '"The weak perish" is a lot of doctrine for someone else\'s rice.', {
                        willpower: 2, charm: 2, generosity: 2, street: 4, cheer: 2
                    }, {
                        stress: 2, politics: 2,
                        touch: [{ person: other, delta: -8, sour: true }, { person: a, delta: 4 }],
                        log: `${other.name} took the note back and looked offended that the doctrine had an author.`,
                        toast: 'Note returned'
                    }),
                    gossipOpt('quiet', 'Pack a lunch with a fake name tomorrow', 'If the weak perish, the clever bring a decoy sandwich.', {
                        street: 4, knowledge: 2, willpower: 2, cheer: 2, generosity: -2
                    }, {
                        log: `You stayed out of the lunch war and started planning a decoy.`,
                        toast: 'Decoy planned'
                    })
                ]
            };
        }
    },
    {
        id: 'numbers-fine',
        needsSkip: true,
        play(n) {
            const a = n.speaker;
            const boss = n.boss;
            const skip = n.skip;
            return {
                title: 'The numbers',
                npcLine: `${a.name} does not blink. "I heard ${boss.name} tell ${skip.name}, if they ask, the numbers were always like that."`,
                monologue: 'The numbers were not always like that. Numbers do not get a glow-up.',
                choices: [
                    gossipOpt('spread', 'Repeat the sentence where the floor can hear it', 'A building that laughs at the books will also blame the messenger.', {
                        street: 4, knowledge: 2, generosity: -4, notoriety: 4, ambition: 2, willpower: -2
                    }, {
                        stress: 8, politics: 12, jobRisk: 12,
                        touch: [{ person: boss, delta: -16, sour: true, heat: 20 }, { person: skip, delta: -10, sour: true }, { person: a, delta: -6 }],
                        log: `The sentence is out. ${boss.name} has scheduled a meeting about "tone."`,
                        toast: 'The floor heard the numbers'
                    }),
                    gossipOpt('tell', `Ask ${boss.name} which version the numbers were born as`, 'You want the sentence from the person who said it, not from the vent.', {
                        knowledge: 4, street: 2, willpower: 4, charm: 2, ambition: 2
                    }, {
                        stress: 6, politics: 6, jobRisk: 8,
                        touch: [{ person: boss, delta: -10, sour: true }, { person: skip, delta: -4 }],
                        log: `${boss.name} said the numbers are a journey. You did not buy a ticket.`,
                        toast: 'You asked about the books'
                    }),
                    gossipOpt('quiet', 'Do your own column and keep your mouth shut', 'If the books are fiction, your name does not need a byline.', {
                        knowledge: 4, willpower: 4, street: 2, ambition: -2, cheer: -2
                    }, {
                        stress: 2,
                        log: `You kept the sentence in the vent and checked your own column twice.`,
                        toast: 'Your column is clean'
                    })
                ]
            };
        }
    },
    {
        id: 'beach-clock',
        play(n) {
            const a = n.speaker;
            const other = n.other;
            const boss = n.boss;
            return {
                title: 'Out of office',
                npcLine: `${a.name} grins. "${other.name} is clocked in. ${other.name} is also, visibly, on a beach. The laptop has a tan line."`,
                monologue: 'You can hear a seagull in the background of their last voice note. You respected it a little.',
                choices: [
                    gossipOpt('spread', `Send ${boss.name} the seagull`, 'A timestamp and a wave. Let management do hobbies.', {
                        street: 4, ambition: 2, generosity: -4, charm: -2, notoriety: 2, knowledge: 2
                    }, {
                        stress: 2, politics: 6, jobRisk: 2,
                        touch: [{ person: other, delta: -14, sour: true, heat: 12 }, { person: boss, delta: 4 }],
                        log: `${boss.name} asked ${other.name} to "bring the beach energy back to the office by Thursday."`,
                        toast: 'Seagull delivered'
                    }),
                    gossipOpt('tell', `Message ${other.name}: the seagull is in the recording`, 'A kindness. Also a threat, if they think about it.', {
                        street: 2, generosity: 2, charm: 2, cheer: 2, willpower: 2
                    }, {
                        stress: 2,
                        touch: [{ person: other, delta: 4 }, { person: a, delta: -2 }],
                        log: `${other.name} muted the seagull and sent back a photo of a spreadsheet in the sand.`,
                        toast: 'They were warned'
                    }),
                    gossipOpt('quiet', 'Clock your own jealousy and get back to work', 'Someone is on a beach. You are in a chair. Both can be true quietly.', {
                        willpower: 4, cheer: -2, ambition: 2, fitness: -2, street: -2
                    }, {
                        log: `You let the beach stay off your timesheet.`,
                        toast: 'Still in the chair'
                    })
                ]
            };
        }
    },
    {
        id: 'napkin-oath',
        play(n) {
            const a = n.speaker;
            const boss = n.boss;
            const other = n.other;
            return {
                title: 'The oath',
                npcLine: `${a.name} is holding a napkin like it might explode. "${boss.name} said pick a card. It was a loyalty oath. On a napkin. ${other.name} signed it."`,
                monologue: 'The oath promises to "protect the vibe." The vibe did not ask for a lawyer, but it should.',
                choices: [
                    gossipOpt('spread', 'Photograph the napkin and pass it down the row', 'A loyalty oath that cute deserves an audience and a union.', {
                        street: 4, knowledge: 2, charm: -2, notoriety: 4, generosity: -2, willpower: 2
                    }, {
                        stress: 6, politics: 10, jobRisk: 8,
                        touch: [{ person: boss, delta: -12, sour: true }, { person: other, delta: -6 }, { person: a, delta: 2 }],
                        log: `The napkin oath is a photo now. ${boss.name} called it "culture" and looked sweaty.`,
                        toast: 'The oath is public'
                    }),
                    gossipOpt('tell', `Hand the napkin back to ${boss.name} unsigned`, 'Say you only sign things that are not absorbent.', {
                        willpower: 4, charm: 4, street: 2, ambition: -2, knowledge: 2
                    }, {
                        stress: 4, politics: 4, jobRisk: 4,
                        touch: [{ person: boss, delta: -6 }, { person: other, delta: 2 }],
                        log: `${boss.name} took the napkin back and said the vibe would remember this.`,
                        toast: 'Unsigned'
                    }),
                    gossipOpt('quiet', 'Sign nothing and go get a real napkin', 'You came here to work, not to pledge a condiment.', {
                        willpower: 4, cheer: 2, charm: 2, ambition: -2, street: -2
                    }, {
                        log: `You declined the oath by going to find an actual napkin.`,
                        toast: 'No pledge'
                    })
                ]
            };
        }
    },
    {
        id: 'novel-chapter',
        play(n) {
            const a = n.speaker;
            const boss = n.boss;
            const other = n.other;
            return {
                title: 'Chapter you',
                npcLine: `${a.name} is pale from toner. "The printer jam was ${boss.name}'s novel. Forty pages. Chapter six is named after you. You die in a meeting."`,
                monologue: `${other.name} has already read ahead and will not say if you stay dead.`,
                choices: [
                    gossipOpt('spread', `Leave chapter six on ${other.name}'s chair and the chat`, 'If you die in a meeting, the meeting can at least be invited.', {
                        street: 2, cheer: 2, charm: -2, notoriety: 4, generosity: -2, knowledge: 2
                    }, {
                        stress: 4, politics: 8, jobRisk: 4,
                        touch: [{ person: boss, delta: -10, sour: true }, { person: other, delta: 2 }],
                        log: `Chapter six made the rounds. ${boss.name} said it was fiction, which is what people say when it is not only fiction.`,
                        toast: 'Chapter circulated'
                    }),
                    gossipOpt('tell', `Return the pages to ${boss.name} and ask for a rewrite`, 'You would like to survive the meeting. Even on paper.', {
                        charm: 4, willpower: 2, cheer: 2, street: 2, ambition: 2
                    }, {
                        stress: 4, politics: 2,
                        touch: [{ person: boss, delta: -4 }],
                        log: `${boss.name} said your death was symbolic. You asked for a sequel where the symbol gets a raise.`,
                        toast: 'Rewrite requested'
                    }),
                    gossipOpt('quiet', 'Jam the printer again and walk away', 'Some novels should stay in the machine that tried to stop them.', {
                        willpower: 2, cheer: 4, street: 2, knowledge: -2, fitness: 2
                    }, {
                        log: `You left your fictional death in the printer.`,
                        toast: 'Still jammed'
                    })
                ]
            };
        }
    },
    {
        id: 'coffee-hate',
        play(n) {
            const a = n.speaker;
            const other = n.other;
            const boss = n.boss;
            return {
                title: 'Anonymous',
                npcLine: `${a.name} found the suggestion box, which is a mug. "${other.name}'s handwriting. The whole complaint is: the coffee is a hate crime."`,
                monologue: 'It is not a hate crime. It is also not coffee. Both things can be filed.',
                choices: [
                    gossipOpt('spread', `Read the mug out at the coffee station`, 'Anonymous work is less anonymous in a mug.', {
                        street: 2, cheer: 4, charm: -2, notoriety: 2, generosity: -4
                    }, {
                        stress: 2, politics: 4,
                        touch: [{ person: other, delta: -8, sour: true }, { person: a, delta: 2 }, { person: boss, delta: 2 }],
                        log: `The mug had a reading. ${other.name} stared at the coffee like it had testified.`,
                        toast: 'Mug, read aloud'
                    }),
                    gossipOpt('tell', `Slide the note back to ${other.name}`, 'If they hate the coffee, they can hate it with their name on it.', {
                        charm: 2, generosity: 2, willpower: 2, street: 2, cheer: 2
                    }, {
                        touch: [{ person: other, delta: -4 }, { person: a, delta: 2 }],
                        log: `${other.name} said the mug was a safe space. The mug did not agree.`,
                        toast: 'Note returned'
                    }),
                    gossipOpt('quiet', 'Make tea and stay out of beverage court', 'You do not have the range to litigate coffee.', {
                        willpower: 4, cheer: 2, knowledge: 2, fitness: 2, street: -2
                    }, {
                        log: `You let the coffee complaint stay a mug.`,
                        toast: 'Tea instead'
                    })
                ]
            };
        }
    },
    {
        id: 'dentist-golf',
        play(n) {
            const a = n.speaker;
            const boss = n.boss;
            const other = n.other;
            return {
                title: 'Dentist',
                npcLine: `${a.name} has binocular energy. "${boss.name}'s calendar says dentist every Friday, two to six. I walked. It is mini golf. They have a tiny pencil."`,
                monologue: 'Four hours of dentistry would be a cry for help. This is a cry for a windmill.',
                choices: [
                    gossipOpt('spread', `Tell ${other.name} the dentist has a windmill`, 'A recurring lie with a scorecard is a hobby you can share.', {
                        street: 4, cheer: 4, generosity: -2, charm: -2, notoriety: 2, fitness: 2
                    }, {
                        stress: 2, politics: 6, jobRisk: 2,
                        touch: [{ person: boss, delta: -10, sour: true }, { person: other, delta: 3 }, { person: a, delta: 2 }],
                        log: `Friday dentist is now Friday windmill, according to the floor. ${boss.name} put the pencil in a drawer.`,
                        toast: 'The windmill is public'
                    }),
                    gossipOpt('tell', `Ask ${boss.name} how the filling went, at the mini golf`, 'Stand on the fake grass. Be polite. Be unbearable.', {
                        street: 4, charm: 2, willpower: 2, cheer: 2, ambition: 2
                    }, {
                        stress: 4, politics: 4, jobRisk: 4,
                        touch: [{ person: boss, delta: -8, sour: true }],
                        log: `${boss.name} said it was physical therapy. The windmill did not back them up.`,
                        toast: 'You visited the dentist'
                    }),
                    gossipOpt('quiet', 'Hope their score is worse than their excuse', 'You also would like four hours away from this building. You will not say that.', {
                        cheer: 2, willpower: 4, street: -2, ambition: -2, fitness: 2
                    }, {
                        log: `You let Friday stay a dentist on the calendar and a joke in your head.`,
                        toast: 'Calendar left alone'
                    })
                ]
            };
        }
    },
    {
        id: 'birthday-solo',
        play(n) {
            const a = n.speaker;
            const boss = n.boss;
            const other = n.other;
            return {
                title: 'The voice note',
                npcLine: `${a.name} hits play, then regrets the speaker. It is ${boss.name}, singing happy birthday. To themselves. In a stairwell. For forty seconds.`,
                monologue: `${other.name} is already mouthing the harmony, which is how cults start.`,
                choices: [
                    gossipOpt('spread', 'Drop the voice note in the office chat', 'Art wants to be free. This art wants a mute button.', {
                        street: 2, cheer: 4, charm: -4, notoriety: 4, generosity: -4, lust: -2
                    }, {
                        stress: 4, politics: 8, jobRisk: 4,
                        touch: [{ person: boss, delta: -14, sour: true, heat: 12 }, { person: other, delta: 2 }],
                        log: `The stairwell birthday is a chat classic now. ${boss.name} has not made eye contact since the second chorus.`,
                        toast: 'Voice note loose'
                    }),
                    gossipOpt('tell', `Tell ${boss.name} the stairwell has great reverb and poor privacy`, 'They should hear the playback from a person, not from a reaction emoji.', {
                        charm: 4, generosity: 2, willpower: 2, cheer: 2, street: 2
                    }, {
                        stress: 2, politics: 2,
                        touch: [{ person: boss, delta: -4 }],
                        log: `${boss.name} deleted the note and said the stairwell "gets them." It gets everyone, now.`,
                        toast: 'They heard it back'
                    }),
                    gossipOpt('quiet', 'Mute it and let the birthday be lonely', 'Some people sing to themselves. You do not have to clap.', {
                        willpower: 4, generosity: 4, cheer: 2, charm: 2, street: -2
                    }, {
                        log: `You muted the birthday and let ${boss.name} keep the stairwell.`,
                        toast: 'Muted'
                    })
                ]
            };
        }
    },
    {
        id: 'keep-an-eye',
        needsSkip: true,
        play(n) {
            const a = n.speaker;
            const skip = n.skip;
            const boss = n.boss;
            return {
                title: 'Keep an eye',
                npcLine: `${a.name} looks over both shoulders, which makes it worse. "${skip.name} asked me to keep an eye on you. Then they winked. The wink lasted a full sentence."`,
                monologue: 'A wink that long is either a threat or a medical event. You would like a third option.',
                choices: [
                    gossipOpt('spread', `Tell ${boss.name} and the row about the wink`, 'If you are being watched, the watcher can be watched back.', {
                        street: 4, ambition: 2, charm: -2, notoriety: 2, generosity: -2, willpower: 2
                    }, {
                        stress: 6, politics: 8, jobRisk: 8,
                        touch: [{ person: skip, delta: -12, sour: true, heat: 16 }, { person: boss, delta: -4 }, { person: a, delta: -6, sour: true }],
                        log: `The wink is a story now. ${skip.name} says they have something in their eye. They do. It is you.`,
                        toast: 'The wink got out'
                    }),
                    gossipOpt('tell', `Ask ${skip.name} what the eye was supposed to catch`, 'Stand in front of them. Waste their wink on a direct question.', {
                        street: 4, willpower: 4, charm: 2, knowledge: 2, ambition: 2
                    }, {
                        stress: 4, politics: 4, jobRisk: 4,
                        touch: [{ person: skip, delta: -8, sour: true }, { person: a, delta: 2 }],
                        log: `${skip.name} said it was mentoring. The mentoring did not blink again.`,
                        toast: 'You asked the skip'
                    }),
                    gossipOpt('quiet', 'Be so boring the eye falls asleep', 'A watched person can also be dull on purpose. Dull is a skill.', {
                        willpower: 4, knowledge: 2, street: 2, cheer: -2, charm: -2
                    }, {
                        stress: 2,
                        log: `You gave ${skip.name} nothing worth winking about.`,
                        toast: 'You went dull'
                    })
                ]
            };
        }
    },
    {
        id: 'parrot-pip',
        play(n) {
            const a = n.speaker;
            const other = n.other;
            const boss = n.boss;
            return {
                title: 'The parrot',
                npcLine: `${a.name} is not joking. "${other.name} brought a parrot. It has said 'you are on a pip' four times. It looked at me for three of them."`,
                monologue: 'The parrot has better performance notes than the last review.',
                choices: [
                    gossipOpt('spread', `Put the parrot on speaker in the office chat`, 'A bird should not outrank you. The recording can settle it.', {
                        street: 2, cheer: 4, notoriety: 4, charm: -2, generosity: -2, knowledge: -2
                    }, {
                        stress: 4, politics: 6, jobRisk: 2,
                        touch: [{ person: other, delta: -10, sour: true }, { person: boss, delta: -4 }],
                        log: `The parrot is a voice note. ${boss.name} asked whose idea the bird was, and the bird said the pip again.`,
                        toast: 'The bird is famous'
                    }),
                    gossipOpt('tell', `Tell ${other.name} the parrot is freelancing as HR`, 'They can take the bird home or they can take the meeting. Offer the choice.', {
                        charm: 2, willpower: 2, cheer: 2, street: 2, generosity: 2
                    }, {
                        stress: 2, politics: 2,
                        touch: [{ person: other, delta: -6 }, { person: boss, delta: 2 }],
                        log: `${other.name} covered the cage. The parrot said the pip through the blanket.`,
                        toast: 'HR, but feathers'
                    }),
                    gossipOpt('quiet', 'Do not make eye contact with the consultant', 'Birds remember faces. So do bosses. You will be a blur.', {
                        willpower: 4, cheer: 2, street: 2, fitness: 2, charm: -2
                    }, {
                        log: `You refused to be perceived by the parrot.`,
                        toast: 'No eye contact'
                    })
                ]
            };
        }
    },
    {
        id: 'roommate-ring',
        play(n) {
            const a = n.speaker;
            const boss = n.boss;
            const other = n.other;
            return {
                title: 'Roommate',
                npcLine: `${a.name} nods at the doorway. "${boss.name} introduced their roommate. The roommate is wearing ${boss.name}'s wedding ring as a necklace. The roommate waved."`,
                monologue: 'The wave was confident. The necklace was louder.',
                choices: [
                    gossipOpt('spread', `Describe the necklace to ${other.name} in detail`, 'A wave that public is already a press release. You are the trade paper.', {
                        street: 4, notoriety: 4, generosity: -4, charm: -2, lust: 2, cheer: 2
                    }, {
                        stress: 6, politics: 10, jobRisk: 8,
                        touch: [{ person: boss, delta: -16, sour: true, heat: 16 }, { person: other, delta: 3 }, { person: a, delta: -2 }],
                        log: `The necklace has a narrative now. ${boss.name} stopped introducing people and started introducing "colleagues."`,
                        toast: 'The necklace traveled'
                    }),
                    gossipOpt('tell', `Quietly tell ${boss.name} the ring is doing a solo career`, 'They may not know it left the hand. They know. Tell them anyway.', {
                        street: 2, charm: 2, generosity: 2, willpower: 2, knowledge: 2
                    }, {
                        stress: 4, politics: 4, jobRisk: 4,
                        touch: [{ person: boss, delta: -8 }],
                        log: `${boss.name} touched their own empty finger and said the roommate "likes silver." It was not silver.`,
                        toast: 'You mentioned the ring'
                    }),
                    gossipOpt('quiet', 'Wave back and mind your own jewelry', 'Roommates are a housing genre. You do not review housing.', {
                        willpower: 4, cheer: 2, charm: 2, lust: -2, street: -2
                    }, {
                        log: `You waved at the roommate and left the ring on their story.`,
                        toast: 'You waved'
                    })
                ]
            };
        }
    },
    {
        id: 'mom-forward',
        play(n) {
            const a = n.speaker;
            const other = n.other;
            const boss = n.boss;
            return {
                title: 'Hi mom',
                npcLine: `${a.name} keeps their voice down. "${other.name} has been forwarding your emails to their mom. The mom replied, 'tell them to use fewer dashes.'"`,
                monologue: 'You have been edited by a stranger\'s parent. The notes were, annoyingly, correct.',
                choices: [
                    gossipOpt('spread', `Forward the mom's note to the office chat`, 'If your dashes are a family discussion, the family can include the floor.', {
                        street: 4, charm: -2, notoriety: 2, generosity: -4, cheer: 2, knowledge: 2
                    }, {
                        stress: 4, politics: 6, jobRisk: 4,
                        touch: [{ person: other, delta: -14, sour: true, heat: 14 }, { person: a, delta: 2 }, { person: boss, delta: -2 }],
                        log: `The mom is in the chat now, spiritually. ${other.name} has fewer forwards and more enemies.`,
                        toast: 'Mom is famous'
                    }),
                    gossipOpt('tell', `Tell ${other.name} the dashes were a choice`, 'And that their mom does not work here, unless she would like to start.', {
                        willpower: 4, charm: 2, street: 2, knowledge: 2, generosity: -2
                    }, {
                        stress: 2, politics: 2,
                        touch: [{ person: other, delta: -8, sour: true }],
                        log: `${other.name} said their mom "works in clarity." You asked her to clock out of your inbox.`,
                        toast: 'You met the editor'
                    }),
                    gossipOpt('quiet', 'Use one fewer dash and never mention the mom', 'The critique landed. The method can die.', {
                        knowledge: 2, willpower: 4, cheer: -2, charm: 2, street: 2
                    }, {
                        log: `You tightened a sentence and left ${other.name}'s mom out of the building.`,
                        toast: 'Fewer dashes'
                    })
                ]
            };
        }
    },
    {
        id: 'closet-cake',
        play(n) {
            const a = n.speaker;
            const boss = n.boss;
            const other = n.other;
            return {
                title: 'Fire drill',
                npcLine: `${a.name} is still holding a clipboard from the drill. "${boss.name} did not evacuate. ${boss.name} was in the supply closet with a full cake. They offered me a fork through the door."`,
                monologue: 'The alarm is off. The cake, apparently, was the priority asset.',
                choices: [
                    gossipOpt('spread', `Tell ${other.name} the drill had a dessert course`, 'A boss who hides with cake is a story that frosts itself.', {
                        street: 2, cheer: 4, charm: -2, notoriety: 2, generosity: -2, fitness: -2
                    }, {
                        stress: 2, politics: 6, jobRisk: 2,
                        touch: [{ person: boss, delta: -10, sour: true }, { person: other, delta: 3 }],
                        log: `The closet cake is lore. ${boss.name} said it was for morale. The morale was locked in with them.`,
                        toast: 'Cake, reported'
                    }),
                    gossipOpt('tell', `Ask ${boss.name} if the cake survived the alarm`, 'A direct question. A small smile. No clipboard.', {
                        charm: 4, cheer: 2, willpower: 2, street: 2, generosity: 2
                    }, {
                        stress: 2, politics: 2,
                        touch: [{ person: boss, delta: -4 }],
                        log: `${boss.name} said next drill the closet is "at capacity." You believed the cake more than the policy.`,
                        toast: 'You asked about the cake'
                    }),
                    gossipOpt('quiet', 'Be glad you were outside and not the fork', 'You evacuated. That is the whole assignment.', {
                        willpower: 4, fitness: 2, cheer: 2, ambition: -2, street: -2
                    }, {
                        log: `You left the cake in the closet with its author.`,
                        toast: 'You evacuated'
                    })
                ]
            };
        }
    },
    {
        id: 'died-bravely',
        play(n) {
            const a = n.speaker;
            const other = n.other;
            const boss = n.boss;
            return {
                title: 'Out of office',
                npcLine: `${a.name} reads it like a eulogy. "${other.name}'s status: gone to find myself, back at 2, tell ${boss.name} I died bravely."`,
                monologue: 'It is 2:07. The brave death has a snack in hand and is waving.',
                choices: [
                    gossipOpt('spread', `Screenshot the status before they remember shame`, `${boss.name} can hear about the brave death from the chat, not from you in person. Cleaner.`, {
                        street: 4, cheer: 4, charm: -2, notoriety: 2, generosity: -2, ambition: 2
                    }, {
                        stress: 2, politics: 4,
                        touch: [{ person: other, delta: -8, sour: true }, { person: boss, delta: 2 }],
                        log: `The brave death is a screenshot. ${other.name} changed the status to "back" and looked betrayed by time.`,
                        toast: 'Status saved'
                    }),
                    gossipOpt('tell', `Tell ${other.name} the brave death clocked in at 2:07`, 'They should hear the joke while it is still a joke and not a file.', {
                        charm: 2, cheer: 2, willpower: 2, street: 2, generosity: 2
                    }, {
                        touch: [{ person: other, delta: 2 }, { person: a, delta: 2 }],
                        log: `${other.name} laughed, then updated the status to something worse, which was "in a meeting."`,
                        toast: 'They know you saw it'
                    }),
                    gossipOpt('quiet', 'Mourn them for eight minutes and move on', 'Everyone deserves a brave death until 2:08.', {
                        cheer: 4, willpower: 2, charm: 2, street: -2, knowledge: -2
                    }, {
                        log: `You let the out-of-office die on schedule.`,
                        toast: 'Moment of silence'
                    })
                ]
            };
        }
    },
    {
        id: 'mirror-firing',
        play(n) {
            const a = n.speaker;
            const boss = n.boss;
            const other = n.other;
            return {
                title: 'The mirror',
                npcLine: `${a.name} grabs your sleeve. "${boss.name} is in the bathroom mirror rehearsing firing you. Then they saw me, panicked, and offered me a mint."`,
                monologue: 'A mint is not a severance. It is, however, fresh.',
                choices: [
                    gossipOpt('spread', `Tell ${other.name} the mint was a rehearsal prop`, 'If your firing has a preview, the audience can buy tickets.', {
                        street: 4, ambition: 2, charm: -2, notoriety: 4, willpower: -2, cheer: -2
                    }, {
                        stress: 8, politics: 8, jobRisk: 10,
                        touch: [{ person: boss, delta: -12, sour: true, heat: 18 }, { person: other, delta: 2 }, { person: a, delta: -4 }],
                        log: `The rehearsal is public. ${boss.name} offered the floor mints and called it "wellness."`,
                        toast: 'The preview leaked'
                    }),
                    gossipOpt('tell', `Ask ${boss.name} how the speech ends`, 'Take the mint. Ask for the last line. Smile like you already have another job.', {
                        street: 4, charm: 4, willpower: 4, ambition: 2, cheer: -2
                    }, {
                        stress: 6, politics: 4, jobRisk: 6,
                        touch: [{ person: boss, delta: -6, sour: true }],
                        log: `${boss.name} said it was a "difficult conversation with the mirror." The mirror still has your job.`,
                        toast: 'You asked for the ending'
                    }),
                    gossipOpt('quiet', 'Take nothing and update your resume in your head', 'A rehearsal is not a firing. A person who waits for the real one brings a folder.', {
                        willpower: 4, ambition: 4, knowledge: 2, cheer: -2, street: 2
                    }, {
                        stress: 4,
                        log: `You let the mirror keep the speech and started remembering your own wins.`,
                        toast: 'Speech stayed in the mirror'
                    })
                ]
            };
        }
    },
    {
        id: 'therapist-status',
        play(n) {
            const a = n.speaker;
            const other = n.other;
            const boss = n.boss;
            return {
                title: 'The status',
                npcLine: `${a.name} should not be smiling. "${other.name}'s status says 'in therapy.' The calendar under it is a one-on-one with ${boss.name}. Same hour."`,
                monologue: 'Either the boss got licensed overnight, or the status is a cry for a different building.',
                choices: [
                    gossipOpt('spread', `Reply to the status with "group rate?"`, `${boss.name} will see it. That is the point and also the risk.`, {
                        street: 4, cheer: 2, charm: -4, notoriety: 4, generosity: -2, willpower: -2
                    }, {
                        stress: 4, politics: 8, jobRisk: 6,
                        touch: [{ person: other, delta: -8, sour: true }, { person: boss, delta: -8, sour: true }],
                        log: `The reply landed. ${boss.name} changed the meeting title to "sync," which fooled nobody and the status.`,
                        toast: 'Group rate offered'
                    }),
                    gossipOpt('tell', `Ask ${other.name} if you should bring the tissues or the deck`, 'Give them a chance to fix the status before the boss screenshots it first.', {
                        generosity: 4, charm: 4, cheer: 2, street: 2, willpower: 2
                    }, {
                        stress: 2,
                        touch: [{ person: other, delta: 6 }, { person: boss, delta: 2 }],
                        log: `${other.name} changed the status to "busy" and looked like a person who had been seen.`,
                        toast: 'You checked on them'
                    }),
                    gossipOpt('quiet', 'Assume everyone is in some kind of therapy', 'The one-on-one might be the session. You are not paying for it.', {
                        willpower: 2, cheer: 2, knowledge: 2, charm: 2, street: -2
                    }, {
                        log: `You left the status and the calendar in their unhappy marriage.`,
                        toast: 'Not your session'
                    })
                ]
            };
        }
    }
];

function careerGossipCast(s = state) {
    const post = s && s.career;
    if (!post || !post.roster || !s.isEmployed) return null;
    if (typeof careerStampRoster === 'function') careerStampRoster(post.roster);
    const colleagues = (post.roster.colleagues || []).filter(person => person && person.name);
    const boss = post.roster.boss;
    if (!boss || colleagues.length < 2) return null;
    const seed = typeof careerHash === 'function' ? careerHash(`${s.lifeId || ''}:${s.age}:cast`) : ((s.age || 0) * 17);
    const speaker = colleagues[seed % colleagues.length];
    const other = colleagues.find(person => person !== speaker && person.name !== speaker.name)
        || colleagues.find(person => person !== speaker)
        || colleagues[0];
    return { speaker, other, boss, skip: post.roster.skip || null, colleagues };
}

function careerGossipPick(s = state) {
    const cast = careerGossipCast(s);
    if (!cast) return null;
    const post = s.career;
    let seen = post.gossipSeen || [];
    let pool = CAREER_GOSSIP.filter(scene => !scene.needsSkip || cast.skip);
    const fresh = pool.filter(scene => seen.indexOf(scene.id) < 0);
    if (!fresh.length) {
        seen = seen.slice(-4);
        pool = pool.filter(scene => seen.indexOf(scene.id) < 0);
    } else {
        pool = fresh;
    }
    if (!pool.length) return null;
    const seed = typeof careerHash === 'function' ? careerHash(`${s.lifeId || ''}:${s.age}:gossip`) : (s.age || 0);
    const scene = pool[seed % pool.length];
    const built = scene.play(cast);
    const tail = typeof voicePick === 'function' ? voicePick('gossip-tail') : null;
    if (built && tail && tail.npc) built.monologue = `${built.monologue} ${tail.npc}`;
    return { scene, built, cast };
}

function careerGossipResolve(s, choice) {
    if (!choice) return;
    const post = s && s.career;
    Object.keys(choice.hits || {}).forEach(key => {
        const delta = choice.hits[key];
        if (!delta || typeof nudgeCharacter !== 'function') return;
        nudgeCharacter(key, delta, s);
    });
    if (post) {
        post.stress = clamp(Math.max(0, (post.stress || 0) + (choice.stress || 0)));
        if (choice.politics) post.politics = clamp(Math.max(0, (post.politics || 0) + choice.politics));
        if (choice.jobRisk) post.jobRisk = clamp((post.jobRisk || 0) + choice.jobRisk);
    }
    const freshRivals = [];
    (choice.touch || []).forEach(row => {
        if (!row || !row.person) return;
        row.person.rel = clamp((row.person.rel || 0) + (row.delta || 0));
        if (row.sour && typeof careerAddHeat === 'function' && careerAddHeat(row.person, row.heat || 14)) {
            freshRivals.push(row.person.name);
        }
    });
    if (post && choice.id === 'spread' && typeof careerAddHeat === 'function') {
        const odd = (post.roster.colleagues || []).find(person => person.odd && !(choice.touch || []).some(row => row.person === person));
        if (odd && careerAddHeat(odd, 12)) freshRivals.push(odd.name);
    }
    const moved = Object.keys(GOSSIP_TRAIT_NAMES).filter(key => choice.hits && choice.hits[key]).map(key => {
        const delta = choice.hits[key];
        const name = typeof metricLabel === 'function' ? metricLabel(key) : GOSSIP_TRAIT_NAMES[key];
        return `${name} ${delta > 0 ? '+' : ''}${delta}`;
    });
    const rivalLine = freshRivals.length ? ` ${freshRivals.join(' and ')} ${freshRivals.length === 1 ? 'is a rival now.' : 'are rivals now.'}` : '';
    if (typeof addLog === 'function') addLog(`${choice.log || 'The floor moved on.'}${rivalLine}${moved.length ? ` ${moved.join(', ')}.` : ''}`);
    if (typeof showToast === 'function') showToast(choice.toast || 'Office');
    if (typeof renderAll === 'function') renderAll();
}

function openCareerGossip(s = state) {
    const post = s && s.career;
    if (!post || !s.isEmployed || s.isDead) return false;
    if (post.gossipAge === s.age) return false;
    if (typeof openChoiceCard !== 'function') return false;
    const picked = careerGossipPick(s);
    if (!picked) return false;
    post.gossipAge = s.age;
    post.gossipSeen = (post.gossipSeen || []).concat(picked.scene.id).slice(-24);
    const built = picked.built;
    openChoiceCard({
        pill: 'Office',
        title: built.title || 'The floor',
        npcLine: built.npcLine,
        monologue: built.monologue,
        choices: (built.choices || []).map(choice => ({
            id: choice.id,
            label: choice.label,
            detail: choice.detail,
            weight: choice.weight,
            run: () => careerGossipResolve(s, choice)
        }))
    });
    if (s.lifeStarted && typeof persistActiveLife === 'function') {
        try { persistActiveLife(s); } catch (e) {}
    }
    return true;
}
