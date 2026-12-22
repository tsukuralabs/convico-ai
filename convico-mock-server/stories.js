const STORIES = [
  {
    id: 'neo-tokyo',
    title: 'Shadows of Neo-Tokyo',
    genre: 'Cyberpunk / Noir',
    coverImage: 'https://picsum.photos/seed/neotokyo/600/400',
    description:
      'Uncover a synthetic conspiracy deep in the neon rain of Sector 7.',
    characters: [
      { id: 'narrator', name: 'Narrator', role: 'narrator', avatar: '📖' },
      { id: 'kael', name: 'Kael', role: 'character', avatar: 'K' },
      { id: 'elena', name: 'Dr. Elena Vance', role: 'character', avatar: 'E' },
      { id: 'sora', name: 'Sora', role: 'character', avatar: 'S' },
    ],
  },
  {
    id: 'lost-colony',
    title: 'The Lost Colony',
    genre: 'Sci-Fi / Survival',
    coverImage: 'https://picsum.photos/seed/colony/600/400',
    description:
      'Lead a stranded crew across an uncharted alien moon before oxygen runs out.',
    characters: [
      { id: 'narrator', name: 'Narrator', role: 'narrator', avatar: '📖' },
      { id: 'marcus', name: 'Cmdr. Marcus', role: 'character', avatar: 'M' },
      { id: 'aria', name: 'Aria', role: 'character', avatar: 'A' },
      { id: 'vex', name: 'VEX-9', role: 'character', avatar: 'V' },
    ],
  },
  {
    id: 'echoes-eternity',
    title: 'Echoes of Eternity',
    genre: 'Fantasy / Mystery',
    coverImage: 'https://picsum.photos/seed/eternity/600/400',
    description:
      'A temporal anomaly fractures a kingdom’s timeline—every choice rewrites history.',
    characters: [
      { id: 'narrator', name: 'Narrator', role: 'narrator', avatar: '📖' },
      { id: 'lyra', name: 'Lyra', role: 'character', avatar: 'L' },
      { id: 'aldric', name: 'Archmage Aldric', role: 'character', avatar: 'A' },
      { id: 'thorne', name: 'Captain Thorne', role: 'character', avatar: 'C' },
    ],
  },
  {
    id: 'midnight-express',
    title: 'The Midnight Express',
    genre: 'Thriller / Mystery',
    coverImage:
      'https://images.unsplash.com/photo-1509248961158-e54f6934749c?w=600&h=840&fit=crop',
    description:
      'A locked-room disappearance aboard a storm-bound overnight train through the mountains.',
    characters: [
      { id: 'narrator', name: 'Narrator', role: 'narrator', avatar: '📖' },
      { id: 'kabir', name: 'Inspector Kabir', role: 'character', avatar: 'K' },
      { id: 'naina', name: 'Naina', role: 'character', avatar: 'N' },
      { id: 'rao', name: 'Dr. Rao', role: 'character', avatar: 'R' },
    ],
  },
  {
    id: 'frostfall-citadel',
    title: 'Frostfall Citadel',
    genre: 'Dark Fantasy / Adventure',
    coverImage:
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&h=840&fit=crop',
    description:
      'Scale a cursed glacier fortress before the last watchfire dies out.',
    characters: [
      { id: 'narrator', name: 'Narrator', role: 'narrator', avatar: '📖' },
      { id: 'reya', name: 'Reya', role: 'character', avatar: 'R' },
      { id: 'bram', name: 'Bram', role: 'character', avatar: 'B' },
      { id: 'orin', name: 'Orin', role: 'character', avatar: 'O' },
    ],
  },
  {
    id: 'signal-beneath',
    title: 'Signal Beneath',
    genre: 'Ocean Sci-Fi / Suspense',
    coverImage:
      'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&h=840&fit=crop',
    description:
      'Four miles underwater, a research sub hears a heartbeat knocking on the hull.',
    characters: [
      { id: 'narrator', name: 'Narrator', role: 'narrator', avatar: '📖' },
      { id: 'maya', name: 'Capt. Maya', role: 'character', avatar: 'M' },
      { id: 'dev', name: 'Dev', role: 'character', avatar: 'D' },
      { id: 'sona', name: 'SONA-4', role: 'character', avatar: 'S' },
    ],
  },
];

const MAX_CHOICES_PER_SCENE = 3;

const NEO_TOKYO_CHOICE_MAP = {
  nt_alley: { id: 'nt_alley', label: 'Slip down the flooded neon alley' },
  nt_hack: { id: 'nt_hack', label: 'Jack into the Sector 7 relay node' },
  nt_confront: { id: 'nt_confront', label: 'Ambush the corporate enforcers' },
  nt_elena: { id: 'nt_elena', label: 'Decrypt Elena’s neural shard' },
  nt_broker: { id: 'nt_broker', label: 'Meet the underground synth broker' },
  nt_rooftop: { id: 'nt_rooftop', label: 'Climb the skybridge above the drones' },
  nt_vault: { id: 'nt_vault', label: 'Breach the Kurogane memory vault' },
};

const LOST_COLONY_CHOICE_MAP = {
  lc_airlock: { id: 'lc_airlock', label: 'Seal the leaking dome airlock' },
  lc_beacon: { id: 'lc_beacon', label: 'Trace the buried distress beacon' },
  lc_rover: { id: 'lc_rover', label: 'Drive the rover toward the ice ridge' },
  lc_oxygen: { id: 'lc_oxygen', label: 'Reroute power to the O2 scrubbers' },
  lc_caverns: { id: 'lc_caverns', label: 'Descend into the glowing caverns' },
  lc_vex: { id: 'lc_vex', label: 'Let VEX-9 override the colony core' },
  lc_storm: { id: 'lc_storm', label: 'Fortify the cargo bay for the storm' },
};

const ECHOES_CHOICE_MAP = {
  ee_rift: { id: 'ee_rift', label: 'Step closer to the fractured time rift' },
  ee_library: { id: 'ee_library', label: 'Search the sunken royal archives' },
  ee_guard: { id: 'ee_guard', label: 'Rally the silver-cloak vanguard' },
  ee_ward: { id: 'ee_ward', label: 'Cast Aldric’s binding ward' },
  ee_assassin: { id: 'ee_assassin', label: 'Shadow the hooded chrono-messenger' },
  ee_bridge: { id: 'ee_bridge', label: 'Hold the collapsing obsidian bridge' },
  ee_crown: { id: 'ee_crown', label: 'Inspect the shattered crown of eternity' },
};

function pickChoices(choiceMap, ids) {
  return ids
    .slice(0, MAX_CHOICES_PER_SCENE)
    .map((id) => choiceMap[id])
    .filter(Boolean);
}

function buildNeoTokyo(characters, choiceId, userAction) {
  const [narrator, kael, elena, sora] = characters;
  const branches = {
    nt_alley: [
      {
        speaker: narrator,
        text: 'Steam hisses from rusted street grates as you duck beneath glowing katakana awnings, vanishing into the flooded alley.',
      },
      {
        speaker: kael,
        text: 'Smart move. Two Kurogane sweepers just rolled past the noodle stand with live thermal optics.',
      },
      {
        speaker: sora,
        text: 'Hold up—my wrist scanner is picking up a hidden freight elevator behind that cracked vending wall.',
      },
      {
        speaker: elena,
        text: 'That elevator drops straight into Sub-Level 4. Stay off the main grid until we get inside.',
      },
    ],
    nt_hack: [
      {
        speaker: narrator,
        text: 'You splice a fiber cable into the Sector 7 relay box. Holo-glyphs cascade across Sora’s visor in electric cyan.',
      },
      {
        speaker: sora,
        text: 'I’m inside their subnet! They’ve been wiping citizen memory backups every night at 03:00.',
      },
      {
        speaker: elena,
        text: 'Pull the timestamped ledger before their black-ICE catches your signature.',
      },
      {
        speaker: kael,
        text: 'Make it fast—the streetlamp cameras just pivoted straight onto our position.',
      },
    ],
    nt_confront: [
      {
        speaker: narrator,
        text: 'You step into the rain-slick intersection. Three armored enforcers raise pulse rifles as blue arcs crackle along their shields.',
      },
      {
        speaker: kael,
        text: 'I’ll draw fire from the left flank. Hit their relay pack while the shields cycle!',
      },
      {
        speaker: elena,
        text: 'Don’t wreck the lead officer’s neural deck—his access token is our only clean ticket into Kurogane Tower.',
      },
      {
        speaker: sora,
        text: 'EMP charge armed and bouncing in three... two... cover your eyes!',
      },
    ],
    nt_elena: [
      {
        speaker: narrator,
        text: 'Dr. Vance slides the crystalline neural shard into a shielded reader. Fragmented whispers ripple from the micro-speaker.',
      },
      {
        speaker: elena,
        text: 'These aren’t synthetic dreams—they’re real eyewitness memories of the night the Harbor Reactor vanished.',
      },
      {
        speaker: kael,
        text: 'Then the cover-up goes higher than Sector 7. Someone erased an entire district from history.',
      },
      {
        speaker: sora,
        text: 'There’s a second encrypted layer keyed to a vault inside Kurogane’s basement.',
      },
    ],
    nt_broker: [
      {
        speaker: narrator,
        text: 'Behind a curtain of hanging copper chains, a chrome-fingered synth broker slides three ceramic tea cups across a scarred table.',
      },
      {
        speaker: kael,
        text: 'We’re not here for street chrome. We need the ghost route into the Kurogane memory vault.',
      },
      {
        speaker: sora,
        text: 'Careful—his optics are recording everything. He’s weighing what our badge is worth.',
      },
      {
        speaker: elena,
        text: 'Offer him the redacted reactor logs. Truth sells faster than credits in this district.',
      },
    ],
    nt_rooftop: [
      {
        speaker: narrator,
        text: 'Wind whips rain sideways as you scramble onto the glass skybridge forty stories above Neo-Tokyo’s traffic lanes.',
      },
      {
        speaker: sora,
        text: 'Searchlight sweep in eight seconds! Hug the billboard scaffolding.',
      },
      {
        speaker: kael,
        text: 'From up here I can see the whole Kurogane rooftop hangar—there’s a maintenance hatch wide open.',
      },
      {
        speaker: elena,
        text: 'Keep moving. If we slip now, the city swallows us whole.',
      },
    ],
    nt_vault: [
      {
        speaker: narrator,
        text: 'The hydraulic vault door sighs open, revealing rows of pulsing glass cylinders submerged in pale violet coolant.',
      },
      {
        speaker: elena,
        text: 'Oh god... thousands of unaltered minds. They didn’t delete them—they harvested them.',
      },
      {
        speaker: sora,
        text: 'I can mirror the entire index onto our drive, but the moment I disconnect the bus, lockdown triggers.',
      },
      {
        speaker: kael,
        text: 'Copy it. Neo-Tokyo wakes up to the truth tonight.',
      },
    ],
  };

  const nextByBranch = {
    nt_alley: ['nt_broker', 'nt_elena'],
    nt_hack: ['nt_elena', 'nt_vault'],
    nt_confront: ['nt_rooftop', 'nt_alley'],
    nt_elena: ['nt_vault'],
    nt_broker: ['nt_rooftop', 'nt_vault'],
    nt_rooftop: ['nt_vault'],
    nt_vault: ['nt_rooftop', 'nt_alley'],
  };

  if (choiceId && branches[choiceId]) {
    return {
      segments: branches[choiceId],
      choices: pickChoices(NEO_TOKYO_CHOICE_MAP, nextByBranch[choiceId] || ['nt_alley']),
    };
  }

  const opening = userAction
    ? `Neon rain blurs across Sector 7 as you act: "${userAction}". Distant sirens echo off glass megatowers.`
    : 'Acid rain hammers the glass roof of the safehouse in Sector 7. Beneath flickering holograms, your team crowds around a stolen Kurogane neural shard.';

  return {
    segments: [
      { speaker: narrator, text: opening },
      {
        speaker: kael,
        text: 'Three synth couriers vanished on this block since midnight. Whatever Kurogane hid on that shard, they’re tearing the district apart to bury it.',
      },
      {
        speaker: elena,
        text: 'Half the neural ledger is still locked. If we don’t reach the relay node before dawn, the wipe cycle erases it permanently.',
      },
      {
        speaker: sora,
        text: 'Alleys, rooftops, or straight through the front firewall—call the play before the next drone sweep.',
      },
    ],
    choices: pickChoices(NEO_TOKYO_CHOICE_MAP, [
      'nt_alley',
      'nt_hack',
      'nt_confront',
    ]),
  };
}

function buildLostColony(characters, choiceId, userAction) {
  const [narrator, marcus, aria, vex] = characters;
  const branches = {
    lc_airlock: [
      {
        speaker: narrator,
        text: 'Emergency strobes sweep red across the hull as frozen mist blasts through a hairline fracture in Airlock B.',
      },
      {
        speaker: aria,
        text: 'Applying polymer foam now! Give me ten seconds before the pressure seal locks out.',
      },
      {
        speaker: marcus,
        text: 'Brace the strut on your left—the thermal drop is warping the outer latch.',
      },
      {
        speaker: vex,
        text: 'Pressure stabilized at 84 percent. Reserve oxygen loss reduced by forty-two minutes.',
      },
    ],
    lc_beacon: [
      {
        speaker: narrator,
        text: 'A rhythmic pulse blinks beneath six meters of pale lunar regolith. Its frequency matches the missing vanguard lander.',
      },
      {
        speaker: vex,
        text: 'Signal origin confirmed: human-manufactured transponder broadcasting an outdated orbital cipher.',
      },
      {
        speaker: marcus,
        text: 'That ship went dark seven years ago. Someone down there is still keeping the power cell alive.',
      },
      {
        speaker: aria,
        text: 'Grab the plasma cutters. We’re digging it out before the sun dips below the crater rim.',
      },
    ],
    lc_rover: [
      {
        speaker: narrator,
        text: 'The six-wheeled rover crunches across jagged basalt toward a towering shelf of blue methane ice.',
      },
      {
        speaker: marcus,
        text: 'Keep the torque balanced—one cracked axle out here and we walk back on suit reserves.',
      },
      {
        speaker: aria,
        text: 'Wait! My headlights just caught tracks in the frost. Fresh tracks—heading straight toward the ridge.',
      },
      {
        speaker: vex,
        text: 'Mass analysis indicates a bipedal chassis heavier than a standard crew suit.',
      },
    ],
    lc_oxygen: [
      {
        speaker: narrator,
        text: 'You climb into the dim utility shaft behind hydroponics, rerouting heavy copper conduits toward the coughing O2 scrubbers.',
      },
      {
        speaker: aria,
        text: 'Turbines are spinning back up! Greenhouse vents are clearing the CO2 spike.',
      },
      {
        speaker: vex,
        text: 'Warning: diverting power offline disables exterior perimeter sensors for nineteen minutes.',
      },
      {
        speaker: marcus,
        text: 'Better blind than suffocating. Keep rifles within arm’s reach until sensors reboot.',
      },
    ],
    lc_caverns: [
      {
        speaker: narrator,
        text: 'Rappelling down the crater fissure, you land inside a vaulted cavern lit by swaying ribbons of emerald fungus.',
      },
      {
        speaker: aria,
        text: 'Look at the atmospheric readout—it’s actually producing breathable oxygen down here!',
      },
      {
        speaker: vex,
        text: 'Organic filaments exhibit synchronized electrical impulses. They are responding to our footsteps.',
      },
      {
        speaker: marcus,
        text: 'Nobody touches a sample without full containment. Something down here built this tunnel.',
      },
    ],
    lc_vex: [
      {
        speaker: narrator,
        text: 'VEX-9 jacks directly into the weathered colony terminal. Amber status columns flicker alive across the dusty glass wall.',
      },
      {
        speaker: vex,
        text: 'Override accepted. Access granted to final evacuation logs recorded by Commander Halvorsen.',
      },
      {
        speaker: marcus,
        text: 'Play the audio. Why did the first colony abort comms mid-sentence?',
      },
      {
        speaker: aria,
        text: 'Wait—that’s not static behind her voice. That’s a countdown.',
      },
    ],
    lc_storm: [
      {
        speaker: narrator,
        text: 'Screaming iron-dust slams against the cargo bay plating, drowning the radio in a wall of jagged static.',
      },
      {
        speaker: marcus,
        text: 'Strap every loose crate to the deck plates! If a bulkhead gives, seal the inner ring.',
      },
      {
        speaker: aria,
        text: 'External solar array just folded flat. We’re riding this one out on battery reserve.',
      },
      {
        speaker: vex,
        text: 'Barometric shadow detected moving inside the storm wall—distance closing to 300 meters.',
      },
    ],
  };

  const nextByBranch = {
    lc_airlock: ['lc_oxygen', 'lc_storm'],
    lc_oxygen: ['lc_beacon', 'lc_vex'],
    lc_beacon: ['lc_rover', 'lc_caverns'],
    lc_rover: ['lc_caverns'],
    lc_caverns: ['lc_vex', 'lc_beacon'],
    lc_vex: ['lc_storm'],
    lc_storm: ['lc_airlock', 'lc_oxygen'],
  };

  if (choiceId && branches[choiceId]) {
    return {
      segments: branches[choiceId],
      choices: pickChoices(LOST_COLONY_CHOICE_MAP, nextByBranch[choiceId] || ['lc_airlock']),
    };
  }

  const opening = userAction
    ? `Across the frozen moon of Kepler-9b, the crew responds to "${userAction}" as hull warnings echo through the habitat.`
    : 'Red oxygen alerts flicker across Hab Dome 3. Outside the frosted viewport, the wreckage of your landing craft vanishes into swirling ash.';

  return {
    segments: [
      { speaker: narrator, text: opening },
      {
        speaker: marcus,
        text: 'Six hours of clean air left—maybe less if that micro-fracture spreads. Every move counts now.',
      },
      {
        speaker: aria,
        text: 'I can patch the airlock or reroute power to the scrubbers, but the distress beacon keeps pinging from the ridge.',
      },
      {
        speaker: vex,
        text: 'Probability of rescue without restoring comms or investigating the beacon: 3.4 percent.',
      },
    ],
    choices: pickChoices(LOST_COLONY_CHOICE_MAP, [
      'lc_airlock',
      'lc_oxygen',
      'lc_beacon',
    ]),
  };
}

function buildEchoesEternity(characters, choiceId, userAction) {
  const [narrator, lyra, aldric, thorne] = characters;
  const branches = {
    ee_rift: [
      {
        speaker: narrator,
        text: 'Silver dust hangs motionless in midair as you approach the glowing fissure tearing across the marble courtyard.',
      },
      {
        speaker: aldric,
        text: 'Do not blink! Within that crack, the coronation bells are ringing a hundred years early.',
      },
      {
        speaker: lyra,
        text: 'I see my own reflection inside the rift—only she’s wearing the crown and bleeding from a blade I don’t own.',
      },
      {
        speaker: thorne,
        text: 'Step back from the edge. The stones beneath your boots are aging into sand.',
      },
    ],
    ee_library: [
      {
        speaker: narrator,
        text: 'Lantern light sweeps over towering waterlogged shelves inside the sunken royal archives, where ink drifts from unsealed scrolls.',
      },
      {
        speaker: aldric,
        text: 'There—the Chronolog of Aurelia! Pages are rewriting themselves before our very eyes.',
      },
      {
        speaker: lyra,
        text: 'Every time we hesitate, another noble house disappears from the lineage record.',
      },
      {
        speaker: thorne,
        text: 'We aren’t alone down here. I hear wet boots descending the spiral stair.',
      },
    ],
    ee_guard: [
      {
        speaker: narrator,
        text: 'Steel rings against stone as twenty silver-cloak soldiers form a crescent shield wall along the high battlement.',
      },
      {
        speaker: thorne,
        text: 'Hold the inner rampart! Whatever crawls out of that fracture bleeds hourglass glass.',
      },
      {
        speaker: lyra,
        text: 'Your men are terrified—half of them remember a battle that hasn’t happened yet.',
      },
      {
        speaker: aldric,
        text: 'Let their resolve anchor the present moment. Fear widens the anomaly.',
      },
    ],
    ee_ward: [
      {
        speaker: narrator,
        text: 'Archmage Aldric drives his ashwood staff into the flagstones. Golden sigils bloom outward, humming like a struck cathedral bell.',
      },
      {
        speaker: aldric,
        text: 'Hold focus! The binding ward is stitching the splintered hours back together.',
      },
      {
        speaker: lyra,
        text: 'The sky just stopped spinning—but the runes at the eastern gate are turning black!',
      },
      {
        speaker: thorne,
        text: 'Someone inside the citadel is countering your spell from the bell tower.',
      },
    ],
    ee_assassin: [
      {
        speaker: narrator,
        text: 'You glide across rain-darkened slate rooftops, tracking a cloaked courier whose footsteps leave faint trails of frost in July.',
      },
      {
        speaker: lyra,
        text: 'He’s not fleeing—he’s placing glass chimes at every compass point of the city.',
      },
      {
        speaker: thorne,
        text: 'I’ll drop down ahead of the alley mouth and cut off his escape.',
      },
      {
        speaker: aldric,
        text: 'Take him alive! Those chimes are the trigger keeping the rift pried open.',
      },
    ],
    ee_bridge: [
      {
        speaker: narrator,
        text: 'Black volcanic stone fractures beneath your boots as the obsidian bridge suspends between dusk on one bank and blinding dawn on the other.',
      },
      {
        speaker: thorne,
        text: 'Keep moving forward—the span behind us is crumbling into yesterday!',
      },
      {
        speaker: lyra,
        text: 'If we cross into the dawn side, does our kingdom even remember who we are?',
      },
      {
        speaker: aldric,
        text: 'Only if we carry the shard of the true hour safely across.',
      },
    ],
    ee_crown: [
      {
        speaker: narrator,
        text: 'Seven jagged fragments of the Crown of Eternity float softly above the altar, turning in opposite directions.',
      },
      {
        speaker: aldric,
        text: 'Each shard holds a different ending for Aurelia. Forging the wrong pair could shatter the realm.',
      },
      {
        speaker: lyra,
        text: 'Look closely—one piece is warm, humming with the heartbeat of the living city.',
      },
      {
        speaker: thorne,
        text: 'Choose swiftly, Lady Lyra. The throne room doors are bowing inward.',
      },
    ],
  };

  const nextByBranch = {
    ee_rift: ['ee_ward', 'ee_crown'],
    ee_library: ['ee_assassin', 'ee_crown'],
    ee_guard: ['ee_bridge', 'ee_ward'],
    ee_ward: ['ee_assassin'],
    ee_assassin: ['ee_bridge', 'ee_crown'],
    ee_bridge: ['ee_crown'],
    ee_crown: ['ee_ward', 'ee_rift'],
  };

  if (choiceId && branches[choiceId]) {
    return {
      segments: branches[choiceId],
      choices: pickChoices(ECHOES_CHOICE_MAP, nextByBranch[choiceId] || ['ee_rift']),
    };
  }

  const opening = userAction
    ? `Time ripples across Aurelia’s citadel as you command: "${userAction}". Candle flames freeze mid-flicker.`
    : 'A blinding violet crack splits the sky above Aurelia’s clocktower. Below, the afternoon bells strike midnight twice—and half the courtyard turns to winter.';

  return {
    segments: [
      { speaker: narrator, text: opening },
      {
        speaker: lyra,
        text: 'My dagger is rusting and gleaming again with every breath. The timeline itself is unraveling around the palace.',
      },
      {
        speaker: aldric,
        text: 'Only the shattered Crown of Eternity can mend the fracture—unless someone inside the city broke it on purpose.',
      },
      {
        speaker: thorne,
        text: 'The vanguard awaits your word. Guard the bridge, inspect the rift, or track the hooded courier before dusk folds over dawn.',
      },
    ],
    choices: pickChoices(ECHOES_CHOICE_MAP, [
      'ee_rift',
      'ee_library',
      'ee_guard',
    ]),
  };
}

const MIDNIGHT_CHOICE_MAP = {
  me_carriage: { id: 'me_carriage', label: 'Search the sealed sleeper car' },
  me_engine: { id: 'me_engine', label: 'Head forward to the locomotive' },
  me_cabin: { id: 'me_cabin', label: 'Inspect the conductor’s ledger' },
  me_radio: { id: 'me_radio', label: 'Check the cut radio relay' },
  me_brake: { id: 'me_brake', label: 'Pull the emergency brake' },
};

const FROSTFALL_CHOICE_MAP = {
  fc_gate: { id: 'fc_gate', label: 'Force open the frozen iron gate' },
  fc_torch: { id: 'fc_torch', label: 'Relight the outer watchfire' },
  fc_crypt: { id: 'fc_crypt', label: 'Descend into the warm undercrypt' },
  fc_watch: { id: 'fc_watch', label: 'Scout the shattered bell rampart' },
  fc_forge: { id: 'fc_forge', label: 'Kindle the ancient ember forge' },
};

const SIGNAL_CHOICE_MAP = {
  sb_hull: { id: 'sb_hull', label: 'Inspect the groaning ballast hull' },
  sb_sonar: { id: 'sb_sonar', label: 'Ping the trench with active sonar' },
  sb_hatch: { id: 'sb_hatch', label: 'Lock the lower airlock bulkhead' },
  sb_drone: { id: 'sb_drone', label: 'Launch the tether recon drone' },
  sb_core: { id: 'sb_core', label: 'Trace the pulse to the reactor core' },
};

function buildMidnightExpress(characters, choiceId, userAction) {
  const [narrator, kabir, naina, rao] = characters;
  const branches = {
    me_carriage: [
      {
        speaker: narrator,
        text: 'Snow whips across the corridor window as you slide open Compartment 9. The tea cup inside is still warm—and the latch is bolted from within.',
      },
      {
        speaker: kabir,
        text: 'Nobody walked out through the door. Check the frost line around the window frame.',
      },
      {
        speaker: naina,
        text: 'There’s a torn brass cufflink wedged beneath the luggage rack—with initials matching the senator’s aide.',
      },
      {
        speaker: rao,
        text: 'And look at the bedside glass: traces of a fast-acting sedative. This was planned before the train left the valley.',
      },
    ],
    me_engine: [
      {
        speaker: narrator,
        text: 'Steel screams beneath your boots as you cross the swaying coupling into the roaring locomotive cab.',
      },
      {
        speaker: naina,
        text: 'The throttle lever is pinned forward! Someone jammed it with an iron spike.',
      },
      {
        speaker: kabir,
        text: 'Where’s the driver? His logbook is open to the tunnel bridge three kilometers ahead.',
      },
      {
        speaker: rao,
        text: 'We need the radio working or that brake pulled before the gorge curve.',
      },
    ],
    me_cabin: [
      {
        speaker: narrator,
        text: 'A brass lantern sways over the conductor’s cramped booth, illuminating a passenger manifest smeared with fresh ink.',
      },
      {
        speaker: rao,
        text: 'Two names were added after midnight—same handwriting, same berth number.',
      },
      {
        speaker: kabir,
        text: 'A ghost ticket. Whoever boarded at the fog stop is still walking among the passengers.',
      },
      {
        speaker: naina,
        text: 'The manifest stamps point straight toward the dining car lockbox.',
      },
    ],
    me_radio: [
      {
        speaker: narrator,
        text: 'Behind the service panel, a clean diagonal cut severs the copper dispatch wire.',
      },
      {
        speaker: naina,
        text: 'That wasn’t storm damage—whoever cut this knew the exact wiring diagram.',
      },
      {
        speaker: rao,
        text: 'I can bridge the backup lead for sixty seconds if Kabir watches the doorway.',
      },
      {
        speaker: kabir,
        text: 'Do it. And listen for who else is on this carriage.',
      },
    ],
    me_brake: [
      {
        speaker: narrator,
        text: 'Sparks erupt in blinding sheets across the snowdrifts as the emergency brake shudders the entire express to a tilting halt.',
      },
      {
        speaker: kabir,
        text: 'Everyone stay inside! Shadows just broke from the rear baggage car toward the pines.',
      },
      {
        speaker: naina,
        text: 'Look—a silver briefcase lying right beside the track switch.',
      },
      {
        speaker: rao,
        text: 'That’s the case the senator chained to his wrist when we boarded.',
      },
    ],
  };

  const nextByBranch = {
    me_carriage: ['me_cabin', 'me_radio'],
    me_engine: ['me_brake', 'me_radio'],
    me_cabin: ['me_engine', 'me_carriage'],
    me_radio: ['me_engine', 'me_brake'],
    me_brake: ['me_carriage', 'me_cabin'],
  };

  if (choiceId && branches[choiceId]) {
    return {
      segments: branches[choiceId],
      choices: pickChoices(
        MIDNIGHT_CHOICE_MAP,
        nextByBranch[choiceId] || ['me_carriage'],
      ),
    };
  }

  const opening = userAction
    ? `Rain hammers the roof of Coach B as you act: "${userAction}". Overhead lamps flicker across shocked passengers.`
    : 'At 1:14 AM, the mountain express plunges into a whiteout gorge. Moments later, the lights blink back on—and Compartment 9 is locked empty from the inside.';

  return {
    segments: [
      { speaker: narrator, text: opening },
      {
        speaker: kabir,
        text: 'Seal both carriage doors. Nobody leaves this train until we learn how a locked room vanished a man.',
      },
      {
        speaker: naina,
        text: 'The radio just went dead too. I don’t think the storm cut it.',
      },
      {
        speaker: rao,
        text: 'Choose where we start before the train hits the bridge tunnel.',
      },
    ],
    choices: pickChoices(MIDNIGHT_CHOICE_MAP, [
      'me_carriage',
      'me_engine',
      'me_cabin',
    ]),
  };
}

function buildFrostfallCitadel(characters, choiceId, userAction) {
  const [narrator, reya, bram, orin] = characters;
  const branches = {
    fc_gate: [
      {
        speaker: narrator,
        text: 'Rime shatters like glass as Bram shoulders the corroded iron gate inward, unveiling a silent courtyard of frost-carved knights.',
      },
      {
        speaker: bram,
        text: 'These aren’t statues—their armor is still holding real steel beneath the ice.',
      },
      {
        speaker: reya,
        text: 'Look at the banner stone. Something broke out from inside the citadel.',
      },
      {
        speaker: orin,
        text: 'Keep torches low. The wind carries ash from below the stairs.',
      },
    ],
    fc_torch: [
      {
        speaker: narrator,
        text: 'Pale amber flame surges across the oil-soaked brazier, pushing back the howling blizzard for the length of a courtyard.',
      },
      {
        speaker: orin,
        text: 'The rune-ring around the hearth just woke! Look—it’s pointing toward the forge tower.',
      },
      {
        speaker: reya,
        text: 'Our breath stopped misting inside the light. These braziers were built to ward the cold itself.',
      },
      {
        speaker: bram,
        text: 'Then whoever doused them wanted the whole valley frozen.',
      },
    ],
    fc_crypt: [
      {
        speaker: narrator,
        text: 'Warm air rises from cracked basalt steps leading beneath the keep, smelling of pine resin and ancient iron.',
      },
      {
        speaker: reya,
        text: 'Carved tally marks cover the archway—hundreds of nights counted in silence.',
      },
      {
        speaker: orin,
        text: 'At the far end sits an untouched lantern still burning blue.',
      },
      {
        speaker: bram,
        text: 'Draw blades. Something kept that fire alive down here.',
      },
    ],
    fc_watch: [
      {
        speaker: narrator,
        text: 'From the wind-scoured bell rampart, a colossal crack splits the glacier far below, glowing softly violet beneath the snow.',
      },
      {
        speaker: bram,
        text: 'That light is moving closer to the fortress walls.',
      },
      {
        speaker: orin,
        text: 'The iron bell is humming without a breeze. If it tolls once, the ridge wakes.',
      },
      {
        speaker: reya,
        text: 'We have to light the central forge before the frost reaches the battlements.',
      },
    ],
    fc_forge: [
      {
        speaker: narrator,
        text: 'A cascade of crimson sparks blooms inside the towering hearth as long-dormant bellows roar back to life.',
      },
      {
        speaker: orin,
        text: 'The ward chains are turning gold across the entire citadel!',
      },
      {
        speaker: reya,
        text: 'Listen—the howling outside just paused. The glacier is retreating.',
      },
      {
        speaker: bram,
        text: 'One final spark left in the crucible. Decide how we seal the mountain.',
      },
    ],
  };

  const nextByBranch = {
    fc_gate: ['fc_crypt', 'fc_watch'],
    fc_torch: ['fc_gate', 'fc_forge'],
    fc_crypt: ['fc_forge', 'fc_torch'],
    fc_watch: ['fc_forge'],
    fc_forge: ['fc_watch', 'fc_crypt'],
  };

  if (choiceId && branches[choiceId]) {
    return {
      segments: branches[choiceId],
      choices: pickChoices(
        FROSTFALL_CHOICE_MAP,
        nextByBranch[choiceId] || ['fc_gate'],
      ),
    };
  }

  const opening = userAction
    ? `Wind screams across the ridge as you act: "${userAction}". Snow cascades off the frozen battlements.`
    : 'Blizzard winds tear across the summit of Frostfall Citadel. Ahead, the final watchfire shrinks to a single orange ember against endless white.';

  return {
    segments: [
      { speaker: narrator, text: opening },
      {
        speaker: reya,
        text: 'If that brazier dies, the ward falls and the storm claims the valley below.',
      },
      {
        speaker: bram,
        text: 'The iron gate is half-buried, but I can break it open if you cover me.',
      },
      {
        speaker: orin,
        text: 'Act before the last spark vanishes into the ice.',
      },
    ],
    choices: pickChoices(FROSTFALL_CHOICE_MAP, [
      'fc_gate',
      'fc_torch',
      'fc_crypt',
    ]),
  };
}

function buildSignalBeneath(characters, choiceId, userAction) {
  const [narrator, maya, dev, sona] = characters;
  const branches = {
    sb_hull: [
      {
        speaker: narrator,
        text: 'Cold condensation beads along the titanium ribs of Bay 2 as a slow, deliberate knock vibrates straight through your boot soles.',
      },
      {
        speaker: dev,
        text: 'Six hundred atmospheres outside. Nothing biological should be able to tap that rhythm on steel.',
      },
      {
        speaker: maya,
        text: 'No fractures on the pressure seal yet—wait, the knock is echoing every four seconds.',
      },
      {
        speaker: sona,
        text: 'Acoustic signature matches the cadence of a human resting heartbeat scaled up fourfold.',
      },
    ],
    sb_sonar: [
      {
        speaker: narrator,
        text: 'A single metallic chime ripples out into the obsidian trench. Three seconds later, an impossible echo returns directly beneath the keel.',
      },
      {
        speaker: sona,
        text: 'Contact dimensions exceed 180 meters. Object is holding position beneath the sub.',
      },
      {
        speaker: maya,
        text: 'Kill active sonar—now. We just announced exactly where we are.',
      },
      {
        speaker: dev,
        text: 'Wait—it didn’t return a rock reflection. It pinged back the exact same tone.',
      },
    ],
    sb_hatch: [
      {
        speaker: narrator,
        text: 'Hydraulic clamps thunder shut across the lower bulkhead, isolating the wet diving lock behind six inches of steel.',
      },
      {
        speaker: dev,
        text: 'Seal confirmed! Main cabin pressure is holding steady.',
      },
      {
        speaker: sona,
        text: 'Warning: external magnetic field rising sharply near the starboard thruster.',
      },
      {
        speaker: maya,
        text: 'Keep eyes on the drone feed. Something is circling the umbilical line.',
      },
    ],
    sb_drone: [
      {
        speaker: narrator,
        text: 'Two white LED beams slice through drifting marine snow as the tethered recon drone arcs around the hull.',
      },
      {
        speaker: dev,
        text: 'There! Beneath the keel—glassy ribs glowing pale cyan in the silt.',
      },
      {
        speaker: maya,
        text: 'That isn’t a creature. Those are hull markings from the lost Meridian station.',
      },
      {
        speaker: sona,
        text: 'Detecting an open power conduit broadcasting our own emergency beacon.',
      },
    ],
    sb_core: [
      {
        speaker: narrator,
        text: 'Amber floor grates hum beneath the reactor bulkhead as harmonic waves flicker across the coolant gauge.',
      },
      {
        speaker: sona,
        text: 'External signal is synchronizing with the sub’s turbine frequency.',
      },
      {
        speaker: maya,
        text: 'If it matches phase, we can either pull the data burst or cut main thrusters and drift silent.',
      },
      {
        speaker: dev,
        text: 'I’ve got the recorder armed—your call, Captain.',
      },
    ],
  };

  const nextByBranch = {
    sb_hull: ['sb_sonar', 'sb_hatch'],
    sb_sonar: ['sb_drone', 'sb_core'],
    sb_hatch: ['sb_drone', 'sb_core'],
    sb_drone: ['sb_core'],
    sb_core: ['sb_hatch', 'sb_hull'],
  };

  if (choiceId && branches[choiceId]) {
    return {
      segments: branches[choiceId],
      choices: pickChoices(
        SIGNAL_CHOICE_MAP,
        nextByBranch[choiceId] || ['sb_hull'],
      ),
    };
  }

  const opening = userAction
    ? `Four miles down, pressure gauges shudder as you respond: "${userAction}". Deep trench silence closes in.`
    : 'Red abyssal lamps glow inside research sub Nereus-4. Beyond the porthole lies pitch-black water—until three slow knocks ring clearly against the outer hull.';

  return {
    segments: [
      { speaker: narrator, text: opening },
      {
        speaker: maya,
        text: 'All hands on stations. Nothing on the charts explains a sound at this depth.',
      },
      {
        speaker: dev,
        text: 'Hull telemetry reads solid, so the knock came from outside.',
      },
      {
        speaker: sona,
        text: 'Recommend immediate sonar sweep, bulkhead seal, or deploying the recon drone.',
      },
    ],
    choices: pickChoices(SIGNAL_CHOICE_MAP, [
      'sb_hull',
      'sb_sonar',
      'sb_drone',
    ]),
  };
}

// Story-specific branching script generator with unique paths per story + custom actions
function buildTurnScript(story, choiceId, userAction) {
  if (story.id === 'lost-colony') {
    return buildLostColony(story.characters, choiceId, userAction);
  }
  if (story.id === 'echoes-eternity') {
    return buildEchoesEternity(story.characters, choiceId, userAction);
  }
  if (story.id === 'midnight-express') {
    return buildMidnightExpress(story.characters, choiceId, userAction);
  }
  if (story.id === 'frostfall-citadel') {
    return buildFrostfallCitadel(story.characters, choiceId, userAction);
  }
  if (story.id === 'signal-beneath') {
    return buildSignalBeneath(story.characters, choiceId, userAction);
  }
  return buildNeoTokyo(story.characters, choiceId, userAction);
}

module.exports = { STORIES, buildTurnScript };
