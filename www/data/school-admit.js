// Enrollment lines. One stat packet per scene. The joke does not change the math.

const SCHOOL_ADMIT = {};

function schoolAdmitAdd(id, stats, text) {
    const lines = text.trim().split('\n').filter(Boolean).map(row => {
        const parts = row.split('||');
        return [parts[0].trim(), parts[1].trim(), parts[2].trim()];
    });
    SCHOOL_ADMIT[id] = Object.assign({ lines: lines }, stats);
}

schoolAdmitAdd('scholarship-private', { happy: 4, ambition: 3, charm: 1 }, `
The letter says merit. Try not to look shocked.||My name, and nobody's check.||Private school, on a scholarship.
They read the marks out loud. Embarrassing. Perfect.||I earned the seat.||Private scholarship. The fee never came up.
Your father looked offended that it was free.||He can keep the wallet.||Private school took me on merit.
The office called it aid. I call it mine.||Ambition stopped slouching.||Merit scholarship, private school.
Do not thank us. Thank the grade.||I will thank the grade.||Private scholarship. The grade spoke.
They pinned the letter to the fridge.||Let them look. I wrote it.||Private school, scholarship, no family check.
A blazer said the scores were enough.||I want that sentence framed.||Scholarship. Private school said yes to the work.
Your average walked in ahead of you.||About time something of mine went first.||Private scholarship off the grade.
The form said merit, not family.||I read it twice.||Private school, merit, not money.
They announced it in the kitchen.||I am allowed to be proud.||A scholarship put me in private school.
No invoice. Just a yes.||I will not forget which one mattered.||Private scholarship. They waived the month.
The head used the word earned.||It was earned. Leave it there.||Private school on a scholarship.
You cleared a bar set for other children.||I was the other child. I still cleared it.||Merit got me into private school.
Short letter. On my side.||I like mail that takes my side.||Private scholarship. The letter was yes.
Tell the neighbors it was talent. For once that is true.||Talent. I'll take the word.||Private school, talent scholarship.
Your rank and your marks arrived together.||I will take the small bow.||Private scholarship off the title and the grade.
The bursar looked bored. That means we won.||Boredom is a waived fee.||Private school waived the fee.
You did not ask them for this.||I can live on that.||Scholarship. I did not have to beg.
A free seat in a paid building.||I intend to enjoy the contradiction.||Private school, free seat, my record.
Keep the grade or they take it back.||I heard the gift and the threat.||Private scholarship, and it can be lost.
The group chat found out before I did. Nobody said congrats. They said lucky.||Lucky is what they call a grade they did not get.||Private scholarship. The chat is already weird about it.
Mom screenshotted the letter like it was a receipt for her parenting.||I did the paper. She did the caption.||Private school, scholarship, family PR.
They said merit. The other kids heard charity and made it a personality.||I will keep the seat and the side-eye.||Private scholarship. The hallway noticed.
Dad asked if the scholarship comes with a uniform he can post.||The uniform is not the point. He will post it anyway.||Private scholarship. The photo is already planned.
A free seat, and suddenly every aunt has an opinion about my future salary.||I am eleven in spirit. They are already invoicing me.||Private scholarship. The relatives arrived early.
`);

schoolAdmitAdd('scholarship-prep', { happy: 4, ambition: 3, charm: 1 }, `
Prep. On a scholarship. Sit down.||I believe the title and the grade.||Prep scholarship. I got in on the work.
The crest is ugly. The word scholarship is not.||I can forgive an ugly crest.||Prep school, scholarship.
They wanted the name. You brought the rank.||The rank was mine.||Prep took me on a scholarship.
A title, and a grade that did not embarrass them.||I will not apologize for either.||Prep scholarship off the title and the marks.
The committee said talent. Your parents said obviously.||I still did it.||Prep school, talent scholarship.
A paid gate opened without their wallet.||That is my favorite sound.||Scholarship into prep.
They will tell this at dinner. The letter has my name.||My name stays on it.||Prep scholarship.
You walked in on merit where they prefer surnames.||The surname can sit in the back.||Prep, on merit.
The coach said your name correctly.||I have been practicing that name for years.||Prep scholarship from the activity.
Grade first. Their money never got a vote.||Their money talks too much anyway.||Prep scholarship. Grade, then the title.
A crest, a yes, and no invoice.||I will keep the yes.||Prep school waived the fee.
They looked at the rank and stopped arguing.||I wish they had looked sooner.||Prep scholarship. The title ended it.
Scholarship to the school on the hill.||I might wave once.||Prep, scholarship.
The panel said you were useful.||Useful. I'll take it.||Prep scholarship. They called me useful.
Your marks were high enough to embarrass a legacy.||Let the legacy blush.||Prep took a scholarship over a surname.
They pinned the crest next to a bill they do not have to pay.||The empty bill is the trophy.||Prep scholarship. Nothing due.
You earned the blazer.||I'll wear it like I mean it.||Prep school, earned.
The letter is thin. The door is not.||Thin letters are the honest ones.||Scholarship into prep school.
Rank, grade, yes. In that order.||I can live with that order.||Prep scholarship off rank and grade.
A school that sells seats just gave one away.||I will not ruin it.||Prep gave me a scholarship seat.
Prep said scholarship like it was a dare. I took the dare.||The crest can cope.||Prep scholarship. I walked in on the work.
The rich kids get a tour. I got a letter that says earn it again next year.||Threat accepted. I like a threat with a blazer.||Prep scholarship, and it renews on the grade.
Someone whispered scholarship kid in the office like it was a diagnosis.||I heard it. I also heard yes.||Prep took me. The whisper can stay outside.
They wanted legacy. I brought a rank they could not ignore without looking cheap.||Cheap is their fear. Mine was the bus.||Prep scholarship. Rank beat the family tree.
The letter is prettier than our kitchen. I am still going.||Pretty paper. Same me.||Prep school, scholarship, no apology.
`);

schoolAdmitAdd('paid-private', { happy: 2, ambition: 1 }, `
We can cover the month. Cover the gratitude.||The month is theirs. The seat is a seat.||Parents paid for private school.
Private school. The fee fits.||I am pleased. I am also counting it.||They paid the private fee.
Your father did the math out loud. It came out yes.||Math that ends in yes.||Private school, parents paid.
The month is ugly and affordable. Pack.||I'll pack.||They can pay private school.
We are paying, which is the polite version.||Polite is fine.||Private school, paid cleanly.
The invoice has our name. You may have a future.||A future with a price. Still a future.||Parents covered private school.
Smaller classes. Larger bill. We said yes.||I heard yes.||Private school, the bill fits.
They signed without a speech.||I almost trusted them.||They paid for private without a speech.
The school will know we pay.||I can survive that.||Private school, paid up.
Pack the good shoes. The month cleared.||Good shoes it is.||Parents can afford private school.
No scholarship. No scene. The fee, paid.||A quiet yes is still a yes.||Private tuition, paid.
They checked what was left and nodded.||The nod meant I get to go.||Private school. The household can cover it.
Your mother called you an investment.||Hello, investment.||They paid private school and called it an investment.
The bursar smiled. The money arrived.||I smiled back, smaller.||Private fee paid.
We can do this every month. Do not make me say it twice.||I won't ask twice.||Private school, covered.
A paid seat. Not a bought one.||I am learning the difference.||Parents paid private. Nobody begged the office.
The form is stamped. You are enrolled.||I'll earn the poorer kitchen.||Private school, fee cleared.
They did not have to love it. They could pay it.||Paying is a kind of yes.||Private school, they paid.
No speech about the family name. A transfer.||I prefer the transfer.||Private tuition went through.
The month fits and you are in.||I am in.||Private school, paid, done.
They paid the month and called it love. The invoice called it tuition.||I can live with both names.||Private school, paid.
Mom said we are investing in you. Dad said do not make us regret the transfer.||No pressure. Just the whole month, every month.||Private school. The fee is the family mood.
The gate is nicer than our door. I noticed. They noticed me noticing.||I will use the gate. I will not thank the gate.||Private school, paid, eyes open.
A paid seat feels like a group project where I did not pick the group.||I still have to show up.||Private school. They bought the chair.
They can afford it. That sentence did a lot of work in this house.||Afford is not the same as want. They did both.||Private school, paid, and quiet about it.
`);

schoolAdmitAdd('paid-prep', { happy: 2, ambition: 1 }, `
Prep will take you. We can pay, and one of us already wore the blazer.||The blazer was theirs. The seat is mine now.||Prep, paid. A parent already went.
The fee is obscene and we can meet it.||Fiscal yes. I'll take it.||Prep school, the month fits, and their background cleared.
They checked the job, the old school, and you.||I was the third check. I'll allow it.||Honest prep seat.
A parent went there. The money is real. You are in.||Legacy with a receipt.||Prep, paid by parents who belong there.
No envelope. A transfer and your name.||Clean. I'll remember clean.||Prep admission, paid properly.
The school knew the surname and the balance.||I still have to walk through.||Prep, because they could pay and they had been.
Your mind cleared the low bar. Their life cleared the high one.||I see which bar was mine.||Prep seat. I was enough. They were the rest.
We are not begging. We are enrolling.||The calm version.||Prep, paid, no bribe.
The month is huge. The household still stands.||I'll stand with it.||Prep tuition fits after the bills.
They spoke to the school like members.||I did not pick the handshake. I am in.||Prep, parents paid, background accepted.
A crest, a fee, a yes.||Dull shoes. Real seat.||Prep school, fee covered.
Your father said this was the plan. The plan can pay.||Then the plan can have this one.||Prep, paid, as they wanted.
The office asked for the month, not a favor.||A month I do not have to be ashamed of.||Prep admission without a bribe.
They qualify. You qualify. The account qualifies.||I'll take the rare day.||Prep seat, the gates are open.
No one had to lie.||I hate a seat that starts with a lie. This one doesn't.||Prep, honest payment.
The school said the family was their kind.||Their kind. And me.||Prep took us because the family fits.
Tuition set. Try to look like you belong, since the paper says you do.||I'll practice the rest.||Prep, paid.
They did not raise their voice. The fee did not bounce.||A quiet win.||Prep school, the payment cleared.
A parent's old school and a current salary. That was the argument.||The argument is over.||Prep, background and money both said yes.
You are in because they can carry it.||Remember them. Teach me.||Prep, paid.
Prep, paid in full, and the car ride was a TED talk about gratitude.||I nodded. Gratitude is cheaper than the fee.||Prep, paid. The lecture was free.
They said this school makes people. I said people were already made. They did not laugh.||Joke logged. Seat taken.||Prep, paid, humor optional.
The blazer budget appeared overnight. My old hoodie did not get a vote.||Hoodie lost. Crest won.||Prep, paid. The closet got edited.
They can carry prep. That is the whole personality of this year.||I will try not to become the fee.||Prep, paid. I am the receipt.
A paid prep seat. The neighbors will call it standards. I will call it Tuesday.||Tuesday with a crest.||Prep, paid, ordinary if you squint.
`);

schoolAdmitAdd('bribe-prep-warm', { happy: 2, ambition: -4, charm: -3 }, `
We sorted it. You are in. Please do not ask how the sorting went.||I am glad. I also know.||Parents bought prep. I am glad, and it sits wrong.
The seat is yours. The story is not for the dinner table.||I will smile and feel smaller.||Prep, bought. They were kind about a rotten thing.
You are in. That is the part you get to enjoy.||Enjoyment with a stain.||They paid someone so prep would take me.
We wanted this for you. The school needed help wanting it too.||Help. That word is doing a lot.||Prep, a warm bribe.
Pack. And if anyone asks, you were always getting in.||I was not always getting in.||Parents bought the prep seat and told me to pretend.
You will like it there. Try to forget the envelope.||I will like it. I will not forget.||Prep, bought, and they hope I feel lucky.
A yes arrived after a conversation we paid for.||Lucky is a strange word for it.||They bought prep and called it love.
We are happy. Be happy. The rest is paperwork.||Paperwork with a pulse.||Prep admission, bought, wrapped as a gift.
The crest is on the letter. Our fingerprints are not. Officially.||Officially.||Warm parents, a bought prep seat.
You belong there now. Belonging can start late.||Late, and purchased.||They bought my way into prep.
Do not thank the school. Thank us, quietly.||Quiet thanks. Loud shame.||Prep, bought by people who love me.
We fixed the no.||A fixed no is still a no that happened.||Parents overturned prep with money.
The uniform will fit. The story will not.||I'll wear the uniform.||Prep, paid under the table, said gently.
You are in, sweetheart. That is enough.||It is not quite enough.||They bought prep and wanted a hug.
Smile in the photo. We spent enough for the smile.||The smile is on loan.||Prep, a bought seat, a soft voice.
Nobody at that school needs the details.||I am the details.||Parents bought prep and asked me to be graceful.
A favor, a fee, a future.||My future has a middleman.||Prep admission, arranged.
We did this because you matter.||I matter, and the seat was still for sale.||They bought prep out of love. It still stains.
Welcome. Do not look at the receipt.||I have already looked.||Prep, bought, and I am glad anyway.
You start Monday. The how is retired.||The how retired itself into my stomach.||Parents bought the prep seat and closed the subject.
They smiled like donors. I felt like the donation.||Smile back. The seat is real. The feeling is also real.||Prep, bought warm. I am in, and a little sold.
An envelope did what a grade would not. They called it a relationship.||Relationship is doing a lot of unpaid labor.||Prep seat, bought, soft voice.
Mom said the school understood us. The school understood the number.||I understood the number too.||Prep, bought. Understanding was priced.
They got me in and asked me to be grateful in the same breath.||I can do grateful. I cannot do proud.||Prep, bought warm. Pride stayed in the car.
The how is a secret the adults think I cannot spell.||I can spell bribe. I am choosing not to, at dinner.||Prep, bought. The word stayed home.
`);

schoolAdmitAdd('bribe-prep-cold', { happy: -4, charm: -3, ambition: -3, parents: -3 }, `
You were not getting in. We fixed their taste.||I heard that. I will be hearing it.||Parents bought prep and made sure I knew.
The school said no. Money said try again.||I am the retry.||Prep, bribe, and an insult on the way in.
Do not confuse this with deserving it.||I won't. You won't let me.||They bought prep and took the credit with tongs.
We bought the seat you could not earn.||There it is.||Prep admission, purchased, announced.
Say thank you like someone who needed the help.||I needed the help. I hate the sentence.||Parents bribed prep and wanted a bow.
The office knows our name now. Learn to live up to the invoice.||The invoice has a voice.||Prep, bought, cold.
You may enter. You may not pretend it was talent.||Pretending is canceled.||They bought prep and forbade the fairy tale.
A seat. Not a compliment.||I can tell those apart today.||Prep, bribe, no warmth.
We did not raise you for the public gate.||And yet here is the bill for my face.||Parents bought prep to avoid the embarrassment of me.
Smile. People who pay get to request the face.||The face is tired.||Prep, bought, and I was told to look grateful.
The headmaster's no had a price. We met it.||I was the item.||They paid prep to reverse a no.
You will sit with better children because we insisted.||Insisted with cash.||Prep, bribe, class as a weapon.
Do not tell your friends the mechanics.||The mechanics are the only honest part.||Parents bought prep and called it discretion.
This is what it costs to correct a disappointment.||I am the disappointment with a blazer.||Prep, bought over a no.
We expect the grade now. The door was not free.||Nothing about this was free.||They bribed prep and handed me the debt in words.
The crest does not care how you got in. We do.||They care loudly.||Prep, bought, and they will mention it.
Pack. And remember who opened the door, since you did not.||I did not open it.||Parents bought prep and put their name on the hinge.
You start there. You did not arrive there.||Arrived is a kind word. Delivered.||Prep, bribe, delivery.
A future, bought against the school's first answer.||Their first answer was about me.||Parents overturned prep with money and a speech.
Be impressive. You are expensive now.||Expensive. Not chosen.||Prep, bought, and I feel bought.
Cold house, warm envelope. Prep said yes to the envelope.||I am the part that has to look worth it.||Prep, bought cold.
They paid and then looked at me like I owed them a personality upgrade.||Upgrade pending. Seat already charged.||Prep, bought. The look came free.
No hug. A confirmation email. Prep, purchased.||I will take the email. Hugs were not in the cart.||Prep, bought cold. The email was polite.
They bought the crest and handed me the bill in silence.||Silence is how this family says congratulations.||Prep, bought. Nobody clapped.
Expensive school, cheap mood. I am in anyway.||Anyway is doing the heavy lifting.||Prep, bought cold. I start Monday.
`);

schoolAdmitAdd('bribe-private', { happy: -3, charm: -2, ambition: -3, parents: -2 }, `
Private said no. We improved their hearing.||Money as a hearing aid.||Parents bought the private seat.
The scholarship was a no. The envelope was a yes.||I know which one was mine.||Private school, bribe.
You are in. Stop making that face. It was necessary.||Necessary is doing a lot of work.||They bought private after a no.
We are not discussing the method at breakfast.||Breakfast will be quiet, then.||Private admission, paid under the table.
A seat opened once the conversation had a budget.||I was the conversation.||Parents bribed private school.
They will call you a student. We will call you enrolled.||Enrolled. Not picked.||Private, bought.
The office changed its mind. Minds do that, near a check.||I watched a mind change price.||Private school, bribe succeeded.
You wanted a yes. This is a yes. Be precise about your joy.||My joy has an asterisk.||They bought private and I am in.
No merit letter. A receipt with better manners.||Manners on a bribe.||Private, arranged.
We did the unpleasant part. Start the pleasant part.||The unpleasant part has my name on it.||Parents bought the private seat after the clean way failed.
The form now says admitted. The kitchen says bought.||Both are true.||Private school, bribe, admitted.
Say nothing clever at the gate.||I will say my name and keep walking.||They bribed private. I have to walk in.
A favor was called in. You are the favor.||I am a favor with shoes.||Private admission, a called-in favor.
We could not leave you where the no put you.||The no was honest. This is not.||Parents bought private rather than stop.
The month was not enough. A little extra was.||Extra. That's the whole moral.||Private, bribe on top of the fee.
You are in a better building. Adjust your gratitude.||Gratitude, adjusted down.||They bought private school.
The head smiled with his teeth. We smiled with ours.||I did not smile.||Private school, a bought yes.
Do not ask what we said in the office.||I can guess, which is worse.||Parents bribed private and closed the transcript.
This is the seat. The method retires tonight.||The method never retires.||Private, bribe, and now I go.
Pack for a school that had to be convinced.||Convinced is a polite word.||Parents convinced private school with money.
Private needed convincing. The convincing had a receipt.||I packed. The receipt stayed in the drawer.||Private school, bought.
They said the school came around. The school came around a number.||I am in. The number is not my favorite relative.||Private, bought. Came around is cute.
A yes with a surcharge. I am the surcharge's reason to exist.||I will try to be worth the surcharge. Gross sentence.||Private school, convinced with money.
They bought the seat and asked me not to make it weird.||It is already weird. I will just wear the uniform.||Private, bought. Weirdness acknowledged.
Convinced. That word is doing crimes.||I heard the crime and the yes.||Private school took the money and the student.
`);

schoolAdmitAdd('broke-private', { happy: -3, charm: -1, ambition: -1 }, `
The month is not there. Neither is a scholarship. Stop auditioning for a life we cannot invoice.||I heard the door shut.||Private school: no fee, no scholarship.
We did the sum. The sum laughed.||I am the joke in the sum.||They cannot pay private, and I do not qualify.
You do not get private. You do not get a miracle either.||Two nos. Efficient.||Private is out. Public is what's left.
The fee is a wall. Your record is not a ladder.||I brought neither.||No money, no scholarship, no private seat.
Look at the leftovers. Now look at the tuition. Introduce them. They will not shake hands.||I already know they hate each other.||Parents cannot afford private school.
A scholarship would have been a personality. You did not bring one.||That one landed.||Private scholarship missed, and the fee missed harder.
We are not selling the car for a blazer.||The blazer loses.||They cannot cover private school.
Your marks did not beg well enough, and the bank account does not beg at all.||I have been assessed.||No scholarship. No fee. Public.
Dream smaller. The fridge already did.||The fridge is the family advisor now.||Private school is a fantasy this month.
The form asked for money or merit. We attended with neither.||Empty hands.||They can't pay, and I don't qualify.
You will go where the city already paid.||The city is the only yes.||Public school, because private does not fit.
Ambition is cute. Rent is cuter.||Rent wins.||Private tuition does not fit after the bills.
We are not angry. We are arithmetic.||Arithmetic feels angry.||No path into private school.
The letter you wanted needs a balance we do not have.||I wanted the letter anyway.||Parents cannot afford the private fee.
No aid. No wire. No speech that fixes it.||Speeches are out of stock.||Private school refused by the household books.
You aimed up. The month stayed down.||I felt the miss in my teeth.||Cannot pay private, no scholarship.
Bring a scholarship next time, or a quieter wish.||I'll practice the quieter wish. Badly.||Private is closed.
The school is lovely. We are not lovely enough on paper.||Paper is undefeated.||They cannot fund private school.
Sit with it. Public is not a punishment. It is the bill we can pay.||It feels like a punishment with better lighting.||Public, after private fell through.
The brochure goes in the trash. The bus pass stays on the counter.||I wanted the brochure.||Private is over. The city seat is what's left.
Private was a mood. The bank account was a fact.||Fact won. Mood is in the bin with the brochure.||Private, no. The month did not fit.
They did the math on a napkin and the napkin said public.||I watched the napkin win.||Private school lost to a napkin.
We cannot buy the gate. We can buy the bus pass. Democracy.||I wanted the gate. I got the pass.||Private, unaffordable. Public it is.
Mom said maybe next year. Next year is a lullaby for no.||I heard no in a softer font.||Private is off. The city seat remains.
The fee laughed. We did not.||Laugh later. School tomorrow.||Private, broke. Public takes the morning.
`);

schoolAdmitAdd('broke-prep', { happy: -3, charm: -1, ambition: -1 }, `
Prep is a hobby for people with a different household.||Ours is this one.||Prep is out. The fee and the scholarship both missed.
The crest costs more than the month we have left.||I saw the crest anyway.||They cannot afford prep.
You did not qualify, and we did not strike oil.||A clean pair of failures.||No prep scholarship, no prep fee.
We are not pretending the hill school is a bus ride away.||It might as well be the moon.||Prep school does not fit.
Your record did not open it. Our balance did not open it.||Two keys, both missing.||Prep stayed shut.
The scholarship committee and the bank had the same answer.||No, in stereo.||Prep: no merit, no money.
Do not say the name of that school in this kitchen for a week.||A week. Generous.||They cannot pay prep, and I do not qualify.
You brought hope. Hope is not a tender.||Hope bounced.||No way into prep.
The fee is a joke, and the joke is on anyone who asks.||I asked.||Prep tuition is impossible here.
Public is the seat. Prep was a poster.||I liked the poster.||Prep rejected by simple math.
We cannot buy the view, and you did not earn the waiver.||Nothing in my hands.||No scholarship, no fee, no prep.
Look at what is left after rent. Now apologize to the brochure.||I apologize to the brochure.||They cannot cover prep school.
Talent would have been a tunnel. There is no tunnel.||I hit the wall.||Prep scholarship missed, money missed.
The hill is pretty. We live at the bottom with the bills.||Bottom is accurate.||Prep is not happening.
You will not be the child who got in. Not this door.||Not this door.||No prep admission.
A scholarship needed a title and a grade. A fee needed a fortune. We are fresh out.||Fresh out.||Prep, closed on both counts.
Stop rehearsing the blazer.||The blazer is retired.||They cannot send me to prep.
The month dies before it reaches that invoice.||I watched it die.||Prep fee, unreachable.
We are ordinary. The school is not. Resolve that without a scene.||The scene already happened, internally.||No money and no scholarship for prep.
City school. Real chairs. End of speech.||End of speech. Start of the long face.||Public, because prep was never payable.
Prep costs a personality and a mortgage. We have one of those.||I will keep the personality.||Prep, unaffordable. Public.
They priced prep like a dare for other families.||We are not the other families. Noted.||Prep, no. The price did the talking.
The crest is cute. The monthly number is a jump scare.||I jumped. We stayed public.||Prep lost to the invoice.
Dad said prep is for people who do not check the account.||He checked. We are public.||Prep, broke. City school.
A dream school with a nightmare fee. Nightmare won.||I can live with winning the cheap way.||Prep out. Public in.
`);

schoolAdmitAdd('background-prep', { happy: -4, charm: -3, ambition: -2, parents: -4 }, `
The fee fits. You fit. We do not. That is the whole comedy.||I am angry at them and sorry for the life attached.||Prep can be paid. Their past still blocks it.
They asked what school we attended. The room cooled.||I wanted to leave my own kitchen.||Prep refused the family, not the month.
Money was acceptable. The surname was a hobby they do not collect.||I am downstream of a hobby.||Prep, fee yes, background no.
You qualified. Congratulations. Our jobs did not.||I did my part. They brought the wrong life.||Prep blocked by what the parents are.
We can pay and they still do not want our kind at the gate.||Their kind. I have to wear it.||Prep, affordable, socially shut.
A parent who did not go cannot conjure a parent who did.||I am sorry for all three of us, and furious.||No prep parent, no seat.
The school likes fees from the right houses.||We are a wrong house with a right balance.||Prep, money ready, door shut for the name.
I watched them measure my mother in one glance.||I will be angry about that glance for years.||Prep rejected the family background.
Your score was fine. The biography was not invited.||I am sorry for the biography.||Prep, the child passed, the parents failed the room.
They smiled the smile that means not you people.||You people. That's us.||Prep will not have this family.
We have the month. We do not have the school in our blood. Apparently blood is on the form.||I hate the form. I hate that they were right about the room.||Background killed a prep seat we could pay for.
The job was not the job they write on the board.||I am sorry they had to stand there.||Prep, high fee met, wrong work.
You can be bright and still be ours, which is the problem.||Being theirs just cost me the hill.||Prep blocked because of whose child I am.
I wanted to apologize and set a small fire.||Sorry for the life. Angry at the source.||Prep said the family does not belong.
Their old school was not our old school. Conversation over.||A whole future, over a yearbook.||No prep. The parents' school was the wrong one.
We pay tax, rent, and the insult.||I felt all three.||Prep had the fee and still said no.
The head kept saying fit. He meant bloodline.||Fit. What a filthy word.||Prep, a class test disguised as admission.
I am proud of you and useless to you. Enjoy the combination.||I am sorry for them. I am not done being angry.||Parents could pay prep. The school wanted a different family.
You did everything asked. We were the unanswered question.||I have to live in their answer.||Prep, background block.
Take the public seat. Take it furiously, if that helps.||Fury, pocketed.||Prep shut. Not for money. For who they are.
The fee fit. The family story did not. Prep wants a bloodline.||Ours is a group chat and a used car.||Prep refused the background. Public.
They could pay. They would not pretend we belong there.||Belong is a velvet rope. We did not get the nod.||Prep, background no. Public seat.
Money was not the no. The no was older than the fee.||I felt the old no in the kitchen.||Prep shut for who we are. Public.
They said prep is a culture. Our culture brought lunch in a bag.||Bag lunch lost to culture. Sure.||Prep, no. Not broke. Just not them.
The honest seat needed a last name with a building on it.||Our last name has a bus stop.||Prep declined the background. Public.
`);

schoolAdmitAdd('refuse-private', { happy: -4, charm: -2, ambition: -2, parents: -4 }, `
We can pay it. We will not. Sit with the difference.||The difference has my name on it.||They can afford private and still said no.
The month fits. Our answer does not.||I asked for a door they are holding shut.||Private refused by choice, not by the bill.
You qualified. How nice. We choose the school.||My qualification just became a hobby.||Parents will not allow private.
A scholarship is not a vote.||I had a vote. They ate it.||They turned down a private seat we could take.
We are not raising a child who thinks a fee is a personality.||I think a yes is a personality.||Private, affordable, rejected at home.
The money is there. The willingness left the room.||I watched it leave.||Parents refuse to pay a fee they can pay.
You do not get to upgrade the family because a form said yes.||The form was the best news I had.||They overruled a private yes.
Public. We already said public. Try listening at home.||I listened. I got the insult anyway.||Parents put me back in public on purpose.
We could sign. We would rather you remember who decides.||I will remember. That is the threat.||Private refused. Authority, not poverty.
The fee is a month. Your request is a phase.||My phase had a scholarship in it.||They said no to private after the money worked.
Do not bring us a letter and call it a command.||It was a chance.||Parents declined private.
We are comfortable where we are. You will be too, eventually, or not.||Eventually is a long hallway.||They can pay and choose not to.
Your record is fine. Our plan is finer.||Their plan is a closed hand.||Private school, vetoed at the kitchen table.
I am sorry you got your hopes up on our money.||Sorry is late.||They had the fee and withheld it.
The school would take you. We are the school that counts.||I live in the school that counts. Unfortunately.||Parents blocked private.
You guessed wrong about us.||I guessed we might want a yes.||Private, refused because they felt like it.
Be angry. Be angry on the bus to public school.||I will.||They sent me back down on purpose.
We love you enough to disappoint you accurately.||Accurate disappointment. A family motto.||Parents could fund private and declined.
This house does not chase buildings.||I chased one building. The house stayed.||Private enrollment, killed at home.
The answer was no before you printed the form.||Then why let me hold it.||They refused private despite the money.
They can pay. They will not. Private died in a sentence.||I heard the sentence. It was short.||Private refused. Money was not the problem.
Mom said public builds character. I already have character. I wanted the lab.||Character noted. Lab denied.||They refused private. The fee was fine.
Dad said no like he was saving me from people with better shoes.||I like my shoes. I wanted the school.||Private, refused, affordable.
They chose public on purpose. The purpose was not explained in my language.||I got the no. The essay can wait.||Private refused. Public, on purpose.
A yes was available. They spent it on a lecture.||Lecture received. Seat: public.||They could have paid private. They did not.
`);

schoolAdmitAdd('public-ok', { happy: 1 }, `
Public. Good. We understand each other.||We do. That's new.||Public school, and they let it stand.
The city seat. No speech required.||I like a quiet yes.||They agreed to public school.
You asked for the school we were already choosing.||I guessed the house.||Public, and it matches them.
Pack for the school down the road. It is a real school.||Real is enough today.||Public school, no fight.
We are not climbing today. You are not asking us to.||A rare peace.||They wanted public. So did I.
Your name is on the city list. Leave it there.||I'll leave it.||Public enrollment, agreed.
No invoice, no scene, no crest.||The absence of a crest is a gift.||Public school, simple.
They nodded like people who had already decided, and I had guessed.||The nod was the whole ceremony.||Public, and nobody overrules it.
The free seat. We will not decorate it with shame.||Good. I have plans for the shame budget.||Public school, clean yes.
You picked our pick. Well done, detective.||Detective. I'll allow it.||They wanted public. I asked for public.
Down the road, on time, no theater.||I can do on time.||Public school, no theater.
This is the plan. You happened to say the plan out loud.||Lucky mouth.||Public, agreed before I finished the sentence.
We like this. Do not ruin a like.||I won't poke it.||Public school, a small happiness.
The city pays. We stay out of it.||Stay out. Please.||Public enrollment, parents content.
You will walk with everyone else. There is a life in that.||A life. I'll try it.||Public school, and I wanted it too.
No brochure. A building we can see from here.||Visible is a kind of honesty.||They said yes to public immediately.
Agreed. Write it down before someone gets ideas.||Written.||Public school, no argument.
The ordinary door. We are ordinary on purpose.||On purpose. I can respect that today.||Public, chosen by them and by me.
Go. Learn something. Come home the same person, slightly more so.||Slightly more. I'll aim there.||Public school, a calm start.
That was easy. Enjoy easy. It will not become a habit.||I enjoyed it for a second.||Public enrollment, no bruise.
Public, no drama, no envelope, no TED talk. Suspicious.||I will take suspicious if it comes with a seat.||Public school. Nobody cried.
The form was short. The yes was shorter. I almost missed the win.||Small win. Still a win.||Public enrollment, clean.
No one performed sacrifice. I just got a school.||Boring is underrated.||Public, easy, done.
They said public like it was obvious. For once obvious was kind.||I can do kind.||Public seat. No bruise.
A normal enrollment. I will not get used to normal.||Normal, logged.||Public school. The year can start.
`);

schoolAdmitAdd('hijack-prep', { happy: -2, charm: -1, ambition: -2, parents: -2 }, `
You said public. We said the hill. Guess who has the car keys.||I wanted the ordinary door.||They put me in prep after I asked for public.
Snooty is such a rude word for correct.||I wanted public. They wanted a crest.||Prep, against my ask.
The public school will survive without you. You may not survive without us.||I asked for one simple seat.||Parents overrode public and aimed at prep.
We heard you. We filed you under no.||Filed.||I wanted public. They enrolled the family name instead.
A child does not pick a caste. A parent does.||I picked anyway. It did not take.||Prep, because they would not let public happen.
You can be cross in a better hallway.||The hallway was not the request.||They moved me up to prep against my mouth.
Public is what people do when nobody is watching. We are watching.||I wanted to be unwatched.||Snooty parents, prep, my public ask ignored.
We tried the school we mean, not the school you said.||I said it clearly.||Prep instead of the public seat I asked for.
The uniform is ordered. Your opinion was noted and composted.||Composted. Accurate.||They overrode public for prep.
You will thank us when you have a personality worth charging for.||I had a personality. It wanted public.||Prep, hijack.
Darling, no.||No is doing all the work.||Parents refused my public ask and went for prep.
We did not climb this far to watch you sit in a city chair.||I liked the city chair.||Prep, because public embarrassed them.
Your little request has been gently set on fire.||Gently.||I asked for public. They answered with prep.
The crest wins. It usually does, in this house.||This house is loud.||They put me in prep on purpose.
Pack for the school you did not circle.||I circled public. The pen was irrelevant.||Prep over my objection.
We are not raising a slogan. We are raising a placement.||I am a placement with feelings.||Parents chose prep over my public ask.
Smile for the neighbors. They love a climb.||The neighbors can have the climb.||Prep, snooty override.
You guessed wrong. The correction is a blazer.||The blazer itches already.||They corrected my public choice into prep.
Public was a phase. Prep is the plan.||I was not in a phase. I was in a sentence.||Prep, because they wanted it more.
Be angry in the car. Be impressive at the gate.||I'll split the difference and be quiet.||They overrode me into prep.
I asked for public. They heard a branding opportunity.||I am the brand now. Great.||They put me in prep after I said public.
My vote was public. The family vote was a crest.||Democracy took the day off.||Prep, hijacked. I asked for the city school.
They said you will thank us. I said that at a volume they could ignore.||Ignored. Enrolled.||Public ask. Prep answer.
The form I filled is in the bin. Their form won.||I will wear the blazer and keep the receipt of the ask.||They overrode public into prep.
Hijacked into prep. The group chat will call it luck. Luck did not ask me.||I asked. They answered with a gate.||Prep, not my pick.
`);

schoolAdmitAdd('hijack-private', { happy: -2, charm: -1, ambition: -2, parents: -2 }, `
Public was a cute idea. Private is the idea with a receipt.||I wanted public.||They moved me to private anyway.
You asked for the city school. We asked for better, which outranks asked.||Outranks. Of course.||Private, over my public request.
We are not doing down the road.||Down the road was the point.||Parents overruled public for private.
The form you wanted is in the bin. The form we wanted is stamped.||I saw the bin.||Private school, my choice discarded.
Snooty is when it works.||It worked. I hate that.||They put me in private because they could.
You will adapt. Adaptation is free. The school is not.||I did not ask to adapt.||Private, hijack from public.
We heard public and translated.||Translate less.||Parents substituted private.
A better building. You are welcome, in advance, for later.||Later can keep the thanks.||They overrode me into private school.
Your friends can visit you on a bus.||The bus was the life I asked for.||Private instead of public.
We have standards. They woke up this morning.||Standards. Aimed at me.||Parents refused the public seat.
You do not get to shrink the family on a whim.||A whim. My actual sentence.||Private, because public was too small for them.
The city school is perfectly fine for other children.||Other children. I wanted to be one.||They blocked public and paid private.
Pack the nicer bag.||The bag is a speech.||Private school, against my ask.
We tried your way in our heads. Briefly.||Briefly noted.||Parents chose private over my public pick.
No, sweetheart. The other school.||The other school is theirs.||Hijack, public to private.
You guessed the household wrong.||I guessed myself. They were the household.||Private, because they wanted the step up.
Be sulky in a smaller class. See if it takes.||It takes.||They enrolled me in private anyway.
The neighbors do not need to know you asked for less.||I asked for ordinary.||Parents hid my public ask under a private fee.
This is the correction.||I did not want correcting.||Private school, parental override.
We love you in a building with a gate.||Love with a gate. Fine.||They put me in private after I said public.
I said public. They said private, with a smile that had already paid.||Smile received. Ask discarded.||Private, after a public ask.
They upgraded my school without upgrading my vote.||I am in private. My no is in the car.||Public ask. Private landing.
Love, they said, and handed me a different uniform.||I will wear it. I will remember the ask.||They put me in private. I asked for public.
The public form became a private yes. Sleight of hand, parental edition.||Trick noted.||They chose private over my public.
Hijacked into private. At least the hijack has a library.||Library, yes. Consent, no.||Private, not the school I named.
`);

schoolAdmitAdd('prep-only-fail', { happy: -5, charm: -3, ambition: -4, willpower: -1, parents: -4 }, `
Prep said no. The bribe said no. Now we are all embarrassed in public.||I failed, and then they failed, which is worse.||Prep-only, both tries dead, public school.
We aimed at one school. It declined twice. Enjoy the lesson in stereo.||Stereo disappointment.||They wanted only prep. Prep refused. Bribe refused. Public.
You did not get in. We could not buy the correction. Rare, ugly honesty.||Honesty, late.||Prep failed, the bribe failed, I am in public.
The hill is done with us. The city will have to do.||I feel the double.||Parents failed at prep and so did I.
Two nos. Yours and ours. Wear both.||Both fit.||Prep and the bribe collapsed.
We do not have a second choice. That was the point, and the point lost.||Their one plan died on me.||Public, after prep was the only want.
The office laughed in a professional tone.||I can still hear the tone.||Bribe failed. Prep failed. Public.
You are not prep. We are not persuasive. Fantastic team.||A team of misses.||They could not bribe prep, and I could not earn it.
The crest stays on the hill. We stay down here, louder.||Louder and smaller.||Prep-only plan, total miss.
I wanted one door. It locked twice.||Twice is the insult.||Public after a failed prep bribe.
Do not look at us like we had a backup.||You didn't. That's the bruise.||They had only prep, and prep said no twice.
Your failure was academic. Ours was financial theater. Together we are a play.||I am tired of the play.||Prep miss, bribe miss, public seat.
The neighbors will ask. We will say public like it was a philosophy.||It was a crash.||Dumped in public after prep would not sell.
We spent the speech and the money. The school kept both and you.||I feel spent.||Bribe failed at the only school they wanted.
This is what a no looks like when it happens to all of us.||All of us. Heavier.||Prep-only, failed, public.
You go to the city school knowing exactly how unwanted that is.||I know.||Public, and the disappointment is double.
We cannot fix this with a second envelope. There is no second school in the plan.||The plan was one word long.||Prep bribe failed. Nowhere else they would try.
Be disappointed in you. We are already disappointed in the room.||The room includes me.||Both failures, one public enrollment.
A blazer we will not buy. A bus you will catch.||The bus feels like a verdict.||Public school after prep refused to be bought.
Nothing landed. Not merit, not money, not nerve.||Nerve included.||They failed to buy prep. I failed to get in. Public.
Prep said no to the grade, the name, and the envelope. Efficient.||Public is the leftover that still has chairs.||Prep climb failed. Public.
They tried the honest door and the paid door. Both doors had locks.||I am tired of doors.||Prep failed. Public remains.
No scholarship. No bribe that stuck. No prep.||The list ran out of magic.||Prep, all misses. Public.
They came home with the same face they left with. Empty.||Empty face. Public seat.||Prep did not land. Public did.
The climb died on the stairs. Public is the ground floor.||Ground floor is still a floor.||Prep failed. Public.
`);

schoolAdmitAdd('cascade-fail', { happy: -6, charm: -4, ambition: -4, willpower: -2, parents: -6 }, `
Prep no. Private no. Both bribes no. Public, and do try to look like a person.||Every door in the house just shut.||The full fall. Public, after every try failed.
We toured the entire buffet of humiliation. The free school is the leftover.||I am the leftover.||Prep, private, both bribes, all no.
Four attempts. Zero dignity. One bus pass.||Count them. I did.||Every paid door failed. Public school.
You did not qualify. We did not convince. The family is a closed museum.||Sorry for the life. Angry at the tour.||The worst landing. Public after the whole list.
The hill laughed, the private office coughed, the envelopes came home.||I felt each one.||Cascade failed. I am in public.
We tried to be the family that arranges things. We arranged a no.||Arranged. What a word for a collapse.||Parents ran the list and lost every step.
This is the most public we have ever been.||Public, and everyone can see the miss.||Full cascade, public school, maximum bruise.
You failed the merit. We failed the purchase. A duet.||The duet is the punishment.||Nothing worked. Not the grade, not the bribe.
Do not speak on the way home unless it is an apology to the air.||I apologized to the air already.||Prep and private both refused, bought and honest.
The schools compared notes. The notes said this house.||I have to live in the house.||Every attempt failed. Public.
We spent pride in four directions. None of them paid rent.||Pride is gone. The bus remains.||The long fall ended at public school.
I have never watched a plan die in so many rooms.||I was in all the rooms.||Cascade, total, public.
You will remember this as the year we were ordinary out loud.||Ordinary, shouted.||They tried everything. Everything said no.
The crest, the smaller crest, the envelope, the second envelope. Compost.||Compost with my name on it.||Four nos. One public seat.
Be as ashamed as you like. We have started without you.||I started years ago, apparently.||Max hit. The whole list failed.
City school. The only institution that did not need convincing.||Even that feels like an insult today.||Public by exhaustion.
We are going home. You are going down the road. Try not to narrate it.||I am narrating it forever.||The worst case. Public after prep, private, and both bribes.
Nothing about you was enough, and nothing about us was enough. Rare agreement.||Agreement. Cold.||Full failure, shared, public school.
If there is a lower door, we did not find it. This is the floor.||The floor.||They ran out of schools to force. Public.
Hold the rail on the bus. It is the only thing that agreed to carry you.||I'll hold it.||Public school, after the entire climb collapsed.
Prep no. Private no. Bribes no. The bus said yes by existing.||I will take the yes that exists.||Whole climb failed. Public.
They spent the evening collecting nos like stamps.||Album full. School: public.||Cascade failed. Public.
Every clever plan faceplanted. Public did not need a plan.||I am done with plans for tonight.||Climb collapsed. Public.
No, no, no, and then the city school. A chorus.||I know the chorus.||All doors shut. Public.
The family strategy retired undefeated by success.||Undefeated by success is a mean sentence. It is also true.||Public, after every try missed.
`);

schoolAdmitAdd('step-prep-miss', { happy: -1, ambition: -1 }, `
Prep said no. They are already talking about the next door.||One no. My stomach took it personally.||Prep refused the honest try.
The hill school sent a polite blade.||I am slightly less tall.||Prep missed.
Not prep. Not today. They have not stopped moving.||I have stopped, for a second.||The prep seat did not open.
A crest-shaped no.||Filed under ongoing.||Prep, first attempt, no.
They read the letter and did not sit down.||I sat down.||Honest prep failed.
The school on the hill declined to know us.||A small cut.||Prep said no.
No from prep. The plan has more rooms, unfortunately.||Unfortunately.||Prep attempt failed.
They folded the letter once, hard.||I felt the fold.||Prep, miss.
The first door of their list just shut.||My ambition noticed.||Prep did not take me.
A no with good stationery.||Stationery doesn't help.||Prep refused.
They said the word next too quickly.||I was still on this word.||Honest prep, no.
Prep is done pretending to consider us.||Consideration over.||Prep miss.
The office timed the rejection to the second.||Efficient cruelty.||Prep said no on the first try.
I saw my mother's mouth do the math again.||The math is not about me alone.||Prep, closed for now.
Not the hill.||Not the hill.||Prep attempt, failed.
They did not cry. That scared me more.||A dry no.||Prep refused them.
The letter thanks us for our interest. We had more than interest.||Interest declined.||Prep, no.
One down.||I am the down.||Prep miss, and they keep walking.
The crest can stay where it is.||I looked anyway.||Honest try at prep failed.
They are not finished. I am already tired.||Tired at the first no.||Prep said no. The list is not over.
Prep bounced the honest ask. The list is still hungry.||I am the meal. Noted.||Prep miss. They keep going.
First no from prep. They smiled like it was a warm-up.||Warm-up for what. I already know.||Prep said no. Next door next.
The crest declined. Nobody sat down.||Standing no. More doors.||Prep miss. The list continues.
Prep was the opening act. The opening act flopped.||Flop logged. Show not over.||Prep, no. They move on.
They put the prep letter face down. Face down is still a no.||I saw the back of the no.||Prep miss. Not the end.
`);

schoolAdmitAdd('step-private-miss', { happy: -1, ambition: -1 }, `
Private said no too.||Two buildings, zero welcome.||Private school refused.
The smaller crest had the same handwriting.||No, in a cheaper font.||Private attempt failed.
Not private. They looked personally insulted by the efficiency.||I felt a second nick.||Private, miss.
Another letter. Same temperature.||Cold mail.||Private said no.
They checked private like it was a consolation and the consolation declined.||Consolation stings.||Private attempt, no.
The office did not linger.||Lingering would have been kinder, and false.||Private refused.
No from the school they thought was the reasonable one.||Reasonable is over.||Private, failed.
They said fine in a voice that was not fine.||Fine. Recorded.||Private school said no.
A second door, a second shut.||My ambition is keeping score.||Private miss.
The reasonable school was not feeling reasonable.||Neither am I.||Private attempt failed.
They moved the letter to the bottom of the pile, which is a feeling.||The pile is my week.||Private, no.
Not even the middle door.||The middle was supposed to be easier.||Private refused the honest try.
Another no. They are still dressed for yes.||The clothes are optimistic.||Private school, miss.
I am collecting stationery from schools that do not want me.||A collection.||Private, failed.
They breathed out through the nose. A family dialect.||I speak it now.||Private said no.
The consolation prize consolled nobody.||Accurate.||Private attempt, no.
Door two.||Door two, shut.||Private miss.
They did not look at me. They looked at the next idea.||I am between ideas.||Private refused.
A no you could use as a coaster.||I will not.||Private school, first honest try failed.
Still walking. Worse shoes, same direction.||I am along for the route.||Private, miss, list continues.
Private said no. The shoes got worse. The walk did not stop.||I am still in the walk.||Private miss. List continues.
Second door, second no. They call it process. I call it cardio.||Cardio, unpaid.||Private said no. Not done.
Private declined. Mom checked the next name like a playlist.||Skip. Next.||Private miss. They keep shopping.
Another no, smaller building, same kitchen.||Kitchen is undefeated.||Private, no. List goes on.
They folded the private no and kept walking.||I followed. What else.||Private miss. Not finished.
`);

schoolAdmitAdd('step-bribe-prep-miss', { happy: -1, ambition: -1 }, `
The envelope came back in a cleaner envelope.||Even the bribe has standards.||Prep bribe failed.
They paid for a conversation. The conversation kept the money and the no.||I am worth a failed transaction.||Bribe at prep, no.
Prep will not be bought. They seemed offended we asked, and also paid.||Offense, retail.||Prep bribe missed.
The favor died in the office.||I felt it die.||They could not buy prep.
A bribe, returned. How upright of them.||Upright. Expensive.||Prep refused the bribe.
They came home with the same no and less cash.||Less of everything.||Prep bribe failed.
The hill does not take hints, even expensive ones.||Hint declined.||Could not bribe prep.
Someone said the seat was not for sale. It was for sale. Just not to us.||Not to us.||Prep bribe, no.
The arrangement unraveled in one afternoon.||Afternoon, gone.||Bribe for prep failed.
They used the word unfortunate. It meant no, with fees.||Unfortunate.||Prep would not take the bribe.
I watched a plan meet a person who could not be paid.||There are such people. Horrible.||Prep bribe missed.
The envelope was an insult they accepted and did not honor.||Honor. Sure.||Prep, bribe failed.
No, and they kept the awkwardness.||Awkwardness is the souvenir.||Could not buy the prep seat.
They were quiet in the car. Quiet is the loudest bill.||I paid in quiet.||Prep bribe, no.
The crest remains unsold to this house.||This house, specifically.||Prep refused to be bribed.
A professional no. The worst kind. It feels legal.||Legal shame.||Bribe at prep failed.
They tried to purchase a yes and received a receipt for a no.||I am on the receipt.||Prep bribe missed.
Not for sale, except when it is, and not today.||Not today.||Prep, the bribe did not land.
The office smiled like a locked till.||Till shut.||They failed to bribe prep.
One more no with a price attached.||The price sticks.||Prep bribe, failed.
The envelope came back like a boomerang with manners.||Manners. Still a no.||Prep bribe failed.
They tried to buy prep. Prep declined the purchase.||I am not a SKU. Prep agreed, accidentally.||Prep bribe, no.
Paid no. The worst kind. It had a receipt.||Receipt of a no. Frame it.||Prep would not be bought.
The bribe missed and the house got quieter.||Quiet is the sound of a failed plan.||Prep bribe failed.
They offered. Prep said we do not do that. First honest sentence all week.||Honest. Late. Still a no.||Prep bribe missed.
`);

schoolAdmitAdd('step-bribe-private-miss', { happy: -1, ambition: -1 }, `
Private would not be bought either.||A second locked till.||Private bribe failed.
The smaller school also enjoys a moral moment, after the check clears back.||Moral. Late.||Could not bribe private.
They offered. Private declined to be a vending machine.||I am not a coin.||Private bribe, no.
Another envelope, another boomerang.||Boomerang, noted.||Private school refused the bribe.
The consolation bribe failed. There is a joke in that. I am the joke.||I know.||Bribe for private failed.
They came home angry at a building.||The building will survive.||Private bribe missed.
No, from the school that was supposed to be persuadable.||Persuasion over.||Could not buy private.
A polite return of funds. The impolite part is me, still standing here.||Still standing.||Private bribe failed.
They said we will not do business this way. This way was the last way.||Last way, gone.||Private refused the envelope.
The arrangement embarrassed everyone and enrolled no one.||A perfect waste.||Private bribe, no.
I have now been rejected retail and wholesale.||Wholesale.||Could not bribe private school.
They folded the carbon copy like it had insulted the family, which it had.||Carbon copy of a no.||Private bribe failed.
Even the backup had a backbone.||Backbone. Inconvenient.||Private would not take the bribe.
The second bribe died of the same disease.||Contagious no.||Private bribe missed.
They looked at the balance and the letter and chose silence.||Silence is a stat now.||Could not buy the private seat.
Not this office either.||Offices, plural, shut.||Private bribe failed.
A no you cannot even call corrupt. They declined the corruption.||Declined.||Private school, bribe missed.
The last paid idea packed its bag.||The bag is empty.||Bribe for private, no.
They have run out of doors that take money.||I noticed.||Private bribe failed.
That was the end of the cleverness.||Cleverness, deceased.||They could not bribe private.
Private sent the money back. Even the backup had standards.||Standards. Inconvenient. Final.||Private bribe failed.
Last envelope. Last no. Cleverness filed for bankruptcy.||I watched it file.||Could not bribe private.
They tried the paid no on private too. Private collected the no.||Collection complete.||Private bribe, failed.
The second bribe died in the same inbox as the first.||Inbox: no.||Private bribe missed.
No more doors that take a wink and a transfer.||Wink retired. Transfer returned.||Private bribe failed. List over.
`);

function schoolAdmitPack(id) {
    const row = SCHOOL_ADMIT[id] || SCHOOL_ADMIT['public-ok'];
    const lines = row.lines && row.lines.length ? row.lines : [['Take the seat.', 'I heard them.', 'School.']];
    const pick = lines[Math.floor(Math.random() * lines.length)];
    return {
        happy: row.happy || 0,
        charm: row.charm || 0,
        ambition: row.ambition || 0,
        willpower: row.willpower || 0,
        parents: row.parents || 0,
        npc: pick[0],
        mono: pick[1],
        feed: pick[2]
    };
}

function schoolApplyAdmitStats(pack) {
    if (!pack) return;
    if (pack.happy && typeof modStat === 'function') modStat('happy', pack.happy);
    if (pack.charm && typeof nudgeCharacter === 'function') nudgeCharacter('charm', pack.charm);
    if (pack.ambition && typeof nudgeCharacter === 'function') nudgeCharacter('ambition', pack.ambition);
    if (pack.willpower && typeof nudgeCharacter === 'function') nudgeCharacter('willpower', pack.willpower);
    if (pack.parents && state.familyTree) {
        if (state.familyTree.mom && typeof modRelationship === 'function') modRelationship(state.familyTree.mom, pack.parents);
        if (state.familyTree.dad && typeof modRelationship === 'function') modRelationship(state.familyTree.dad, pack.parents);
    }
}
