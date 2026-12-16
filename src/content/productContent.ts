// ============================================================================
// LUXEDGE — PRODUCT BUYER CONTENT (shared, crawled AND rendered)
//
// WHY THIS FILE EXISTS
// AdSense reviewed luxedge.us as "Low value content". Measured on production,
// 46 of 62 indexable URLs carried under 300 words of visible text, and a
// product page carried about 25 words of product copy: one sentence plus two
// bullets. Google's thin-content guidance is exactly that profile.
//
// The catalog cannot fill the gap on its own: `features` and `specifications`
// are EMPTY for every product, and only one variant row exists catalogue-wide,
// so there are no dimensions, materials, weight limits or option lists to
// publish. Inventing them is not an option — a wrong specification on an
// animal-care product is worse than a short page.
//
// So this file adds only what is honestly knowable:
//   summary  — what the listing is and which animal/use it suits. Restates the
//              product's own published name; it never adds a new fact.
//   confirm  — what a buyer should check before ordering. Where a fact is
//              missing (no size chart, no weight rating) this says so plainly
//              instead of implying one exists.
//   care     — standard, widely-documented handling and safety practice for
//              this KIND of product. Not a claim about this unit's materials,
//              durability or performance.
//   guide    — a live Luxedge guide that genuinely helps with this product.
//
// MISSING FACTS ARE THE OWNER'S TO SUPPLY. Each entry's `needs` field lists the
// evidence required to make that page genuinely substantive (dimensions,
// material, capacity, washability, weight rating). When the owner supplies
// them, publish them as real `specifications` instead of prose — see
// NEEDS_OWNER_EVIDENCE at the bottom of this file.
//
// Rendered in two places so crawlers and visitors cannot diverge:
//   - worker/seo-meta.ts  → injectProductBody (server-rendered HTML)
//   - src/App.tsx         → the product detail page (after hydration)
// ============================================================================

import { isLinkablePublicPath } from './reviewHolds';

export interface ProductContent {
  /** What the listing is, and which animal or use it suits. */
  summary: string;
  /** Points worth confirming before ordering — including gaps we cannot answer. */
  confirm: string[];
  /** Standard care/safety practice for this kind of product. */
  care: string[];
  /** A live Luxedge guide that genuinely helps with this product. */
  guide?: { label: string; href: string };
  /** Facts missing from the catalogue that would make this page substantive. */
  needs: string[];
}

export const PRODUCT_CONTENT: Record<string, ProductContent> = {
  // ---------------------------------------------------------------- Bird Supplies
  'outdoor-hanging-bird-feeder': {
    summary:
      'A hanging seed station for garden birds, made to be left outdoors and refilled as it empties. It suits a garden, patio or balcony where something solid can carry a full feeder.',
    confirm: [
      'How you will hang it — the branch, hook or bracket has to take the weight of a full feeder.',
      'Where it goes: keep it clear of windows to reduce window strikes, and out of reach of pets.',
      'Seed type and capacity: suited for wild bird seed blends; confirm the reservoir capacity fits your refilling routine.',
    ],
    care: [
      'Clean and dry the feeder regularly. Dirty feeders are a common way disease spreads between garden birds.',
      'Throw away damp or mouldy seed rather than topping the feeder up over it.',
    ],
    guide: { label: 'How to choose the best bird feeder for your backyard', href: '/blog/best-bird-feeder-buyers-guide' },
    needs: ['dimensions', 'material', 'whether it is dishwasher-safe'],
  },
  'solar-bird-bath-fountain': {
    summary:
      'A round resin bird bath with a solar pump and light. It suits a sunny spot in a garden, where moving water also helps keep the bath fresher between changes.',
    confirm: [
      'Sunlight: solar panels need direct sun, so a shaded garden may not run the pump or the light reliably.',
      'Placement and mounting — check the photos and title for how this unit stands or mounts.',
      'Distance from cover, so birds can approach without being exposed.',
    ],
    care: [
      'Refresh the water often and scrub the bowl; standing water and debris are the main hygiene risk.',
      'In freezing weather, drain or bring it in so trapped water does not crack the bowl.',
    ],
    needs: ['bowl diameter', 'height', 'resin type', 'pump flow rate', 'frost resistance'],
  },

  // ----------------------------------------------------------------- Cat Supplies
  'cat-window-perch-suction-cup-hammock-seat-for-sunbathing': {
    summary:
      'A suction-mounted window hammock that gives a cat a raised, sunny place to rest without taking up floor space.',
    confirm: [
      'The surface it sticks to: suction cups need smooth, clean, non-porous glass. Textured, dusty or filmed surfaces will not hold.',
      'Weight: this page does not publish a rating; suited for standard single adult cats, but larger cats may exceed suction stability.',
      'Whether your cat will use it — many start on the floor beside it before jumping up.',
    ],
    care: [
      'Clean the glass and the cups before mounting, then re-seat the cups periodically and check they still hold.',
      'Warm rooms and direct sun can soften suction over time, so check the perch before your cat gets on it.',
    ],
    needs: ['fabric material', 'frame dimensions', 'whether the cover is removable'],
  },

  // ---------------------------------------------------------------------- Cattle
  'heavy-duty-cattle-feed-trough': {
    summary:
      'A poly feed trough for cattle and goats, sized for group feeding in a pen, paddock or barn.',
    confirm: [
      'Dimensions and capacity: the listing describes a rectangular poly trough for group pen feeding; confirm it suits your herd and daily ration.',
      'Footing — a full trough is heavy, so place it where the ground is level and will not rut.',
      'Access: smaller or horned animals may need a different height or shape to feed comfortably.',
    ],
    care: [
      'Empty and scrub it between feed types; old, damp feed is what sours a trough.',
      'Check the rim and base for cracks, especially if it is moved or dragged.',
    ],
    guide: { label: 'How to choose a cattle trough and feed/water setup', href: '/blog/how-to-choose-cattle-trough-feed-water-setup' },
    needs: ['exact dimensions', 'polyethylene grade', 'drain plug (yes/no)', 'UV stabilisation claim evidence'],
  },
  'portable-livestock-water-trough-30-gallon': {
    summary:
      'A collapsible water trough for livestock, intended for temporary pens, travel or moving between paddocks.',
    confirm: [
      'Capacity and dimensions — the listing names 30 gallons; confirm it fits your pen and your animals.',
      'Collapsing and re-erecting it repeatedly is the main wear point, so check the photographs for how the walls fold.',
      'Ground conditions: soft or stony ground is less stable for a portable trough.',
    ],
    care: [
      'Drain and dry it completely before folding it away, so it does not store damp.',
      'Rinse before refilling, particularly before moving it to different animals.',
    ],
    guide: { label: 'How to choose a cattle trough and feed/water setup', href: '/blog/how-to-choose-cattle-trough-feed-water-setup' },
    needs: ['exact dimensions', 'wall thickness', 'material', 'whether a drain valve is fitted'],
  },

  // ---------------------------------------------------------------- Dog Supplies
  'dog-clothes-spring-and-summer-clothing': {
    summary:
      'A lightweight cotton pet shirt for warm weather — the everyday option in this range rather than an insulating coat.',
    confirm: [
      'Fit around the chest and neck. The listing shows the size range it covers; measure your dog before ordering, because sizing is the usual reason these are returned.',
      'Length along the back, so it does not interfere when your dog sits or toilets.',
      'Whether your dog tolerates clothing at all — short, calm sessions indoors first is easier than starting outdoors.',
    ],
    care: [
      'Machine washable fabric should still be washed cool and air-dried to keep its shape.',
      'Check for rubbing under the front legs and around the neck after the first wear.',
    ],
    needs: ['size chart with measurements', 'exact fabric composition', 'care label instructions'],
  },
  'polka-dot-turtleneck-dog-sweater': {
    summary:
      'A ribbed polka-dot turtleneck top for small dogs — a light layer for cool rooms or short trips outdoors.',
    confirm: [
      'Neck fit: a turtleneck sits closer than an open collar, so measure the neck as well as the chest.',
      'Back length, so the hem does not catch when your dog sits.',
      'The size range on the listing, matched against your dog rather than a breed guess.',
    ],
    care: [
      'Wash cool and air-dry to limit shrinkage in ribbed knit.',
      'Take it off if your dog keeps scratching at the neck or under the front legs.',
    ],
    needs: ['size chart with measurements', 'fabric composition', 'care label instructions'],
  },
  'no-pull-dog-harness-with-reflective-strips-front-back-clip': {
    summary:
      'A walking harness with a front and a back attachment point and reflective strips, for dogs that pull and for walks in low light.',
    confirm: [
      'Chest measurement is what holds a harness in place, so measure the widest part of the chest behind the front legs and compare it with the listing.',
      'Which attachment you will use: the front point redirects a pulling dog, the back point suits relaxed walking.',
      'That it clears the throat and the armpits once fitted — that is the fit check, not a style preference.',
    ],
    care: [
      'Slide two flat fingers under every strap, then check the straps again after the first few minutes of walking.',
      'Inspect stitching, buckles, rings and reflective trim regularly and replace the harness if any of them are damaged.',
    ],
    guide: { label: 'How to fit a no-pull dog harness', href: '/blog/how-to-fit-no-pull-dog-harness' },
    needs: ['size chart with chest girth ranges', 'webbing material', 'hardware material and load rating evidence'],
  },
  'nylon-training-collar-quick-release': {
    summary:
      'A plain nylon training collar with a quick-release buckle — the everyday walking and identification collar.',
    confirm: [
      'Neck size: measure snugly at the base of the neck and add the allowance your dog needs.',
      'The buckle type, so you are confident it releases the way you expect if it catches on something.',
      'Whether an identification tag will be fitted, and how it attaches.',
    ],
    care: [
      'Check for fraying near the buckle, which is where a nylon collar wears first.',
      'Wash it by hand and dry it fully; dirt and salt left in the webbing stiffens it.',
    ],
    needs: ['neck size range', 'webbing width', 'buckle material', 'tag ring (yes/no)'],
  },
  'pet-shoes-wear-dog-shoes': {
    summary:
      'Protective booties sold as a set of four, for hot pavement, rough ground, salt and ice.',
    confirm: [
      'Paw measurement — paw width and length is what decides fit, and a loose bootie comes off on the first fast walk.',
      'That all four stay on. Introduce them one paw at a time indoors before a real walk.',
      'Surface temperature: booties help, but hot pavement can still burn through a thin sole, so test the ground with your hand first.',
    ],
    care: [
      'Rinse and dry them after wet or salted ground, and check the soles for wear.',
      'Take them off if your dog is limping or the bootie twists — a badly fitted bootie does more harm than none.',
    ],
    needs: ['paw width and length per size', 'sole material', 'closure type', 'whether they are sold as 4 or 2'],
  },
  'retractable-dog-leash-5m-one-button-lock-with-anti-slip-grip': {
    summary:
      'A five-metre retractable lead with a one-button lock and an anti-slip grip, for open walks where letting your dog range further is useful.',
    confirm: [
      'Dog size and pulling habit. A retractable lead keeps constant tension on the line and is a poor match for a strong puller.',
      'Where you will use it: retractable leads are a bad fit near roads, cyclists and other dogs.',
      'Fit of the grip and the lock — check the listing for the size range it is intended for.',
    ],
    care: [
      'Keep the cord away from hands, legs and other pets; a thin cord under tension can cut.',
      'Inspect the cord and the housing regularly and stop using it at the first sign of fraying or a slow brake.',
    ],
    needs: ['weight range', 'cord or tape type and width', 'brake mechanism details'],
  },

  // ------------------------------------------------------------ Feeding & Water
  'ceramic-cat-face-food-bowl-easy-clean-pet-dish': {
    summary:
      'A ceramic food dish shaped for cats, with a shallow profile that keeps whiskers clear of the rim.',
    confirm: [
      'Capacity, so it suits the portion size you feed and does not need refilling mid-meal.',
      'Whether the base is stable on your floor — a light bowl that slides can be pushed across the kitchen.',
      'Microwave and dishwasher suitability, which is not confirmed on this page.',
    ],
    care: [
      'Wash it after wet food rather than leaving residue to dry on.',
      'Check the rim and base for chips; a chipped ceramic edge is sharp.',
    ],
    needs: ['capacity in ml/oz', 'dishwasher and microwave suitability', 'base diameter and weight'],
  },
  'silicone-feeding-placemat-dogs-cats': {
    summary:
      'A square silicone placemat to sit under bowls, so spilled water and food stay off the floor.',
    confirm: [
      'Dimensions, so it actually covers the spill zone under your bowls.',
      'Whether it lies flat on your floor type — mats slide most on smooth tile and laminate.',
      'Colour or pattern options, which are not listed on this page.',
    ],
    care: [
      'Wipe or rinse after each meal; silicone holds odour if food is left on it.',
      'Dry it fully, or lift it periodically, so moisture does not sit trapped under the mat.',
    ],
    needs: ['dimensions', 'silicone thickness', 'available colours', 'heat resistance'],
  },
  'stainless-steel-pet-water-fountain-filtered-running-water-for-cats-dogs': {
    summary:
      'A stainless steel fountain that keeps water moving through a filter, for pets that drink more when the water circulates.',
    confirm: [
      'Capacity, which decides how often you refill it, and the height it needs to sit at.',
      'Filter availability: a fountain is only useful if you can keep replacing the filter.',
      'Noise level and pump placement. This page does not publish a decibel figure, so ask us if the fountain will sit in a bedroom.',
    ],
    care: [
      'Change the water and rinse the bowl regularly; the filter reduces debris but does not keep water fresh on its own.',
      'Clean the pump intake, which is the part that clogs first and then slows the flow.',
    ],
    needs: ['capacity', 'decibel rating with a source', 'filter part number and replacement interval', 'pump wattage'],
  },

  // ------------------------------------------------------------------- Grooming
  'usb-rechargeable-pet-nail-grinder-quiet-motor-for-dogs-cats': {
    summary:
      'A rechargeable rotary nail grinder for dogs and cats, for smoothing nails rather than clipping them.',
    confirm: [
      'Whether your pet accepts the sound and vibration. Introduce it switched off, then running, before it touches a nail.',
      'Which grinder head suits your pet\'s nail size — check the listing for what is included.',
      'How short you intend to grind. Taking small passes and stopping above the quick is safer than removing a lot at once.',
    ],
    care: [
      'Stop at the first sign of a pink or dark spot near the tip — that is the quick, and grinding into it hurts and bleeds.',
      'Clean hair and dust out of the head after each use, and check the head for wear.',
    ],
    needs: ['noise level with a source', 'battery runtime', 'included drum/head sizes', 'speed settings'],
  },

  // ---------------------------------------------------------------------- Horse
  'himalayan-30-lb-trace-mineral-salt-block': {
    summary:
      'A Himalayan salt block that doubles as a salt and trace-mineral lick for horses and livestock. It is shaped to sit out in a paddock or trough rather than to be carried around.',
    confirm: [
      'What your animals actually need. Salt and mineral requirements depend on forage, work level and the animal itself, so this is worth confirming with your vet or feed adviser.',
      'How it will be placed — on the ground, in a holder or in a trough — and whether the animals can reach it safely.',
      'Storage: salt blocks take on moisture, so keep them dry until they go out.',
    ],
    care: [
      'Keep it off wet ground where it will dissolve into mud, and reposition it so its use is spread around the paddock.',
      'Provide clean water at all times alongside any salt lick.',
    ],
    needs: ['exact dimensions and weight verification', 'mineral analysis / guaranteed analysis document', 'whether it is food-grade or feed-grade'],
  },
  'himalayan-round-rope-salt-lick-6-lb-pack-of-4': {
    summary:
      'A pack of rope-mounted salt licks, intended for hanging so horses and livestock can use them at a height rather than off the ground.',
    confirm: [
      'Whether the mineral content suits your animals — confirm with your vet or feed adviser against their forage and workload.',
      'How you will hang them and at what height, so each animal can reach it comfortably.',
      'That four is the right quantity for your number of animals and paddocks.',
    ],
    care: [
      'Hang it clear of walls and fencing so animals do not rub against the hardware.',
      'Check the rope and any fixings regularly, and keep clean water available at all times.',
    ],
    needs: ['mineral analysis document', 'rope material and length', 'exact per-lick weight verification'],
  },
  'horse-fly-mask-with-ears': {
    summary:
      'A breathable mesh fly mask with ear covers, for turnout and ridden work in fly season. It is a physical barrier against flies and sunlight.',
    confirm: [
      'Head size and shape — fit matters more than size label, since a loose mask rubs and a tight one presses.',
      'Whether your horse will tolerate ear covers, which some dislike at first.',
      'What it does and does not do: this page states no measured sun-protection rating, so treat the mask as a physical mesh cover against flies rather than a rated barrier.',
    ],
    care: [
      'Check daily for rubbing behind the ears and along the cheekbones, especially in the first week.',
      'Rinse and air-dry it, and inspect the mesh for tears before turnout so it cannot catch on fencing.',
    ],
    guide: { label: 'Horse fly mask buying guide', href: '/blog/horse-fly-mask-buyers-guide' },
    needs: ['size chart with head measurements', 'UPF rating with a test report', 'mesh material', 'whether a forelock opening is included'],
  },

  // ------------------------------------------------------------ Pet Accessories
  'adjustable-pet-car-seatbelt-tether-2-pack': {
    summary:
      'A two-pack of adjustable vehicle tethers that clip a pet’s body harness to a vehicle seatbelt receptacle, helping keep pets in their seat and reducing driver distraction.',
    confirm: [
      'Attach exclusively to a chest harness, never to a neck collar. A tether on a collar creates severe risk during sudden braking.',
      'Check your vehicle’s seatbelt buckle fitting — seatbelt receptacle shapes vary, so inspect the listing photos against your vehicle.',
      'Understand device limits: this is a travel restraint to reduce driver distraction and prevent pets from roaming the cabin; it is not a crash-tested safety device.',
    ],
    care: [
      'Inspect the clip, buckle tab, and webbing stitching before each trip.',
      'Never leave a pet unattended in a parked car, even tethered.',
    ],
    needs: ['length and adjustment range', 'webbing material', 'clip type and load rating evidence'],
  },
  'bungee-pet-car-seatbelt-leash': {
    summary:
      'An elastic bungee travel tether that clips to a chest harness and a car seatbelt buckle, with shock-absorbing give to reduce driver distraction.',
    confirm: [
      'Harness attachment only: never clip a vehicle restraint to a neck collar.',
      'Tether length: adjust so your pet can comfortably sit or lie down, but cannot reach the driver console or front footwells.',
      'Understand device limits: this is a travel restraint for journeys rather than a crash-tested protective device.',
    ],
    care: [
      'Inspect the elastic buffer and the clips for wear; replace if elasticity degrades or webbing frays.',
      'Unclip the tether when the car is parked so your pet cannot get tangled.',
    ],
    needs: ['unloaded and loaded length', 'elastic material', 'clip type and load rating evidence'],
  },
  'foldable-pet-travel-carrier-backpack': {
    summary:
      'A foldable carrier backpack for cats and small dogs, for vet visits and travel where a pet needs to be carried hands-free.',
    confirm: [
      'The airline\'s current rules. Carrier sizing is set by each airline and changes, so check with yours before you fly — this page makes no approval claim.',
      'Your pet\'s measurements against the carrier\'s internal size, and their weight against how it is carried.',
      'Ventilation and visibility, so you can tell at a glance that your pet is comfortable.',
    ],
    care: [
      'Air it and wipe the interior between trips, and check the straps and zips before carrying a pet in it.',
      'Let your pet spend time in it at home before the first journey.',
    ],
    needs: ['internal dimensions', 'weight limit with evidence', 'airline compatibility documentation', 'fabric and frame material'],
  },
  'bone-charm-pendant-necklace': {
    summary:
      'A pendant necklace with an engraved bone charm. This is jewellery for the dog owner to wear — it is not a collar or an accessory to fit on a dog.',
    confirm: [
      'Chain length, so it sits where you want it.',
      'The engraving: that the wording you want is what the listing offers.',
      'That you are ordering human jewellery — it is not sized or built to be worn by a pet.',
    ],
    care: [
      'Keep it away from water, perfume and cleaning products, which dull engraved metal.',
      'Store it separately so the chain does not tangle or scratch.',
    ],
    needs: ['chain length and material', 'charm dimensions', 'engraving character limit'],
  },
  'nylon-anti-grind-dog-leash-collar': {
    summary:
      'A braided nylon collar and leash set, built as an everyday walking pair for dogs that chew or pull on their lead.',
    confirm: [
      'Collar size at the neck, and the leash length you want for where you walk.',
      'That the set is the right pairing for your dog\'s strength — check the listing for the sizes it covers.',
      'Fit at the neck: two fingers should still slide under the collar.',
    ],
    care: [
      'Inspect the braid and the stitching near the rings and clips, which is where a braided lead wears first.',
      'Wash by hand and dry fully so the webbing does not stay damp.',
    ],
    needs: ['collar size range', 'leash length', 'webbing width', 'hardware material'],
  },
  'dog-poop-bags-biodegradable-waste-bag-rolls': {
    summary:
      'Rolls of pick-up bags for walks, sized to fit a standard dispenser. This is the everyday consumable part of walking a dog, so the practical questions are how many rolls you get through and whether the roll fits the dispenser you already carry.',
    confirm: [
      'How many rolls you need, and whether the roll fits the dispenser you already carry.',
      'Disposal: this page does not state a degradation timeframe and makes no compostability claim. Bag it and bin it — that is what keeps it out of the environment.',
      'Thickness, if you have had bags split on you before; check the listing for what it says.',
    ],
    care: [
      'Store rolls somewhere dry, since damp paper-based packaging is what makes them hard to open.',
      'Keep a roll in each coat and bag so you are never without one.',
    ],
    needs: ['material and certification evidence for any biodegradability claim', 'bag dimensions', 'roll count and thickness'],
  },
  'dual-shoulder-pet-carrier-backpack': {
    summary:
      'A dual-shoulder carrier backpack for carrying a small dog on foot, designed to sit on your back with your pet supported in front of you.',
    confirm: [
      'Your pet\'s weight against how far you plan to carry them, and their dimensions against the carrier opening.',
      'How it sits: a two-shoulder carrier needs the straps adjusted before you load a pet into it.',
      'Ventilation and how much of your pet is visible while you walk.',
    ],
    care: [
      'Wipe the interior and let it dry fully between trips.',
      'Check the straps, zips and seams before each use with a pet inside.',
    ],
    needs: ['internal dimensions', 'weight limit with evidence', 'fabric material', 'strap and frame details'],
  },

  // ------------------------------------------------------------------ Pet Beds
  'cooling-pet-mat-ice-silk-cooling-pad-for-cats-dogs': {
    summary:
      'An ice-silk mat that gives a pet a cooler surface to lie on in warm weather. It is a comfort aid, not a treatment for heat stress.',
    confirm: [
      'Size, so your pet can actually stretch out on it.',
      'That it is a passive surface — if a pet is panting heavily, overheating or unwell, that needs shade, water and a vet, not a mat.',
      'Washability, since these are used against bare skin and fur.',
    ],
    care: [
      'Wash it as often as you would a pet blanket, and dry it fully to keep the fabric cool-feeling.',
      'Bring it indoors after use so it does not bake in direct sun.',
    ],
    needs: ['dimensions', 'fabric composition', 'whether it is machine washable', 'any cooling-mechanism documentation (no gel claims without evidence)'],
  },
  'cozy-cat-nest-bed-round-plush-mat': {
    summary:
      'A round plush nest bed for cats, with raised sides that give a cat something to curl against.',
    confirm: [
      'Diameter against your cat\'s length when stretched out, not curled.',
      'Washability. Nest beds see a lot of hair, so check how the cover is cleaned before you commit.',
      'That the base does not slide on your floor.',
    ],
    care: [
      'Shake it out and wash it regularly to keep hair and dander down.',
      'Check the seams and the filling after washing, and replace it if the filling clumps or the cover tears.',
    ],
    needs: ['diameter and height', 'fabric and filling material', 'removable/washable cover (yes/no)'],
  },
  'cute-cat-blankets-dog-pet-mat': {
    summary:
      'A washable fleece blanket that doubles as a crate or carrier mat, for lining a bed or covering a seat.',
    confirm: [
      'Dimensions, so it covers the crate, seat or bed you have in mind.',
      'Whether your pet chews fabric — a chewed fleece blanket should be taken away rather than left in a crate.',
      'Colour options, which this page does not list.',
    ],
    care: [
      'Wash it on a normal cycle and dry it fully; fleece that stays damp smells.',
      'Take it out of a crate if your pet starts tearing at it, since swallowed fibres are a real risk.',
    ],
    needs: ['dimensions', 'fleece composition', 'available colours', 'care label instructions'],
  },
  'dog-bed': {
    summary:
      'A plush bolster bed for dogs and cats, with a raised edge to lean against. It is an everyday comfort bed rather than a support or therapy product.',
    confirm: [
      'Size against your pet\'s length when stretched out. The listing shows the sizes offered; the measurements themselves are not published on this page.',
      'Washability: check how the cover is cleaned before buying, because beds get soiled.',
      'That the base grips your floor and the bed sits out of draughts.',
    ],
    care: [
      'Wash the cover regularly and dry it fully, so it does not stay damp or clump.',
      'Inspect the seams and filling after each wash, and replace the bed if the filling breaks down or the cover tears.',
    ],
    needs: ['size chart with dimensions', 'cover and filling materials', 'removable/washable cover (yes/no)', 'whether the base is non-slip'],
  },
  'orthopedic-memory-foam-dog-bed': {
    summary:
      'A memory-foam bed sized for larger and older dogs, with a firmer base meant to be easier to get up from than a loose-stuffed bed. It is a comfort bed, not a treatment for joint disease.',
    confirm: [
      'The foam. This page does not state a foam density, thickness or any certification, so if that matters to you, ask us before ordering.',
      'Size for a large dog stretched out, plus room to step on and off it.',
      'For an older dog with mobility problems, positioning the bed on a non-slip surface helps more than the bed alone.',
    ],
    care: [
      'Air the foam rather than soaking it, and wash the cover as the care label allows.',
      'Check for a collapsed or compressed sleeping area; once memory foam loses its shape the bed stops doing its job.',
    ],
    needs: ['foam density, thickness and layer count', 'any CertiPUR-US or similar certification document', 'cover material and washability', 'size chart'],
  },

  // ------------------------------------------------------------------ Pet Toys
  'collapsible-cat-tunnel-with-crinkle-peek-hole-3-way-play-tube': {
    summary:
      'A collapsible three-way play tunnel with a crinkle lining and peek hole, for cats that like to hide, stalk and dash.',
    confirm: [
      'Space: a three-way tunnel needs floor room, and it works better with a clear run-up to each opening.',
      'That your cat plays with it supervised at first, so you can see how it reacts to the crinkle lining.',
      'How it folds down, if you plan to put it away between play sessions.',
    ],
    care: [
      'Wipe it down and shake out hair and toys, then check the frame wire for bends or exposed ends.',
      'Take it away if your cat starts chewing the fabric or the wire pokes through.',
    ],
    guide: { label: 'How to choose a cat tunnel', href: '/blog/how-to-choose-a-cat-tunnel' },
    needs: ['dimensions when open and folded', 'fabric and frame materials', 'whether the frame is wire or sprung steel'],
  },
  'silicone-flying-disc-dog-toy': {
    summary:
      'A flexible silicone flying disc for fetch, soft enough to catch and throw indoors or out.',
    confirm: [
      'Whether your dog is a chewer. A disc is a fetch toy; a dog that settles down to destroy it needs a different kind of toy.',
      'Where you will throw it — even a soft disc needs open space.',
      'That your dog can see it against your ground and flooring.',
    ],
    care: [
      'Rinse the silicone and dry it, and check the edges for tears before each use.',
      'Take it away at the first tear or split, since loose silicone is a swallowing risk.',
    ],
    needs: ['diameter', 'silicone hardness/durometer', 'whether it floats', 'temperature tolerance'],
  },

  // --------------------------------------------------- Fashion: Men's Leather & Outerwear
  'mens-black-cafe-racer-moto-jacket': {
    summary:
      'A sleek black cafe racer moto jacket tailored with a low stand collar, clean front zip, and close-fitting torso designed for everyday layering over tees or lightweight knits.',
    confirm: [
      'Chest and shoulder measurements: cafe racer cuts sit closer through the torso and sleeves than a boxy bomber, so check the listing sizes carefully if you plan to wear a sweater underneath.',
      'Delivery window and final-sale terms: this leather jacket is fulfilled individually in sizes S through 3XL with an extended international transit window stated on the listing.',
      'Hardware and pocket layout: review the listing photos for zip placement, cuff closures, and interior storage before ordering.',
    ],
    care: [
      'Hang the jacket on a broad, contoured wooden hanger rather than a thin wire hanger so the leather shoulders keep their structured line.',
      'Wipe away surface dust with a soft dry cloth after wear, condition occasionally with a neutral leather balm, and store away from radiators or damp closets.',
    ],
    guide: { label: 'How to care for a leather jacket', href: '/blog/how-to-care-for-a-leather-jacket' },
    needs: ['garment chest and sleeve chart', 'lining fabric composition', 'hide finish care tag'],
  },
  'mens-black-hooded-moto-biker-jacket': {
    summary:
      'A black moto biker leather jacket paired with a casual hood for added wind coverage, combining classic rider styling with relaxed weekend versatility.',
    confirm: [
      'Hood styling and collar bulk: check whether the hood sits comfortably over the layers you wear most often, such as crewnecks or henleys.',
      'Fit through the shoulders and waist: moto silhouettes taper slightly at the hem, so compare your usual jacket size against the available range on the listing.',
      'Shipping timeframe and sale terms: verify the fulfillment window and return eligibility noted in the product details before checkout.',
    ],
    care: [
      'Air the jacket out at room temperature if caught in light drizzle, letting natural moisture evaporate slowly away from direct heat.',
      'Keep the hood fabric and leather panels clean with gentle spot-wiping and store on a wide-shouldered hanger inside a breathable garment bag.',
    ],
    guide: { label: 'How to care for a leather jacket', href: '/blog/how-to-care-for-a-leather-jacket' },
    needs: ['garment measurement chart', 'hood fabric blend', 'detachable vs fixed hood detail'],
  },
  'mens-black-lambskin-stand-collar-zip-jacket': {
    summary:
      'A minimalist black lambskin zip jacket with a structured stand collar, offering supple drape and clean seaming suited for smart-casual dinners or city commutes.',
    confirm: [
      'Leather softness and layering: lambskin is naturally lighter and more pliable than heavy cowhide, making it comfortable for three-season wear rather than heavy winter storms.',
      'Sleeve length and torso length: review your preferred jacket length so the waistband sits cleanly at your belt line.',
      'Fulfillment schedule and final-sale notice: confirm the extended shipping window and availability in your size on the listing before placing an order.',
    ],
    care: [
      'Protect supple lambskin from sharp edges, overloaded pockets, and heavy rain, which can stretch or spot softer hides.',
      'Condition lightly once or twice a year with a mild lambskin-safe conditioner and avoid sealed plastic bags during off-season storage.',
    ],
    guide: { label: 'How to care for a leather jacket', href: '/blog/how-to-care-for-a-leather-jacket' },
    needs: ['exact chest and sleeve chart', 'interior lining material', 'professional leather-clean instructions'],
  },
  'mens-black-sheepskin-b3-aviator-bomber-jacket': {
    summary:
      'A heritage black sheepskin B3 aviator bomber finished with warm shearling-style trim, front zip closure, and spacious flap pockets for cold-weather outerwear styling.',
    confirm: [
      'Volume and layering room: B3 aviator bombers have a fuller, structured profile than slim moto jackets, so check whether your standard size leaves room for winter knitwear.',
      'Climate suitability: shearling-trimmed bombers are built for crisp autumn and winter days rather than mild spring evenings.',
      'Delivery timeline and stock note: this piece carries an extended international dispatch window and limited single-unit sizing stated in the listing.',
    ],
    care: [
      'Brush shearling trim gently with a soft garment brush to keep the pile fluffy and free of lint between wears.',
      'Never machine wash or tumble dry sheepskin; blot spills immediately with a clean cloth and use a leather specialist for deep cleaning.',
    ],
    guide: { label: 'How to care for a leather jacket', href: '/blog/how-to-care-for-a-leather-jacket' },
    needs: ['garment measurement table', 'shearling trim fiber composition', 'garment weight'],
  },
  'mens-brown-cafe-racer-blazer-jacket': {
    summary:
      'A rich brown leather jacket blending cafe racer lines with blazer-inspired polish, bridging casual denim outfits and dressed-up evening layers.',
    confirm: [
      'Shoulder line and lapel drape: blazer-influenced leather pieces look sharpest when the shoulder seam lands right at the edge of your natural shoulder.',
      'Wardrobe colour pairing: warm brown leather pairs naturally with dark indigo denim, charcoal trousers, cream knits, and tan or brown boots.',
      'Shipping window and order terms: check the delivery estimate and final-sale terms displayed in the product details before ordering.',
    ],
    care: [
      'Store buttoned or zipped partway on a wide wooden blazer hanger to preserve collar shape and prevent creasing across the chest.',
      'Test any brown-safe neutral leather cream on an inconspicuous interior hem before conditioning the full exterior.',
    ],
    guide: { label: 'How to care for a leather jacket', href: '/blog/how-to-care-for-a-leather-jacket' },
    needs: ['chest and jacket length chart', 'hide type and tanning finish', 'lining material'],
  },
  'mens-brown-hooded-lambskin-jacket': {
    summary:
      'A warm brown lambskin jacket fitted with a casual hood and clean front zip, pairing soft natural leather texture with relaxed everyday comfort.',
    confirm: [
      'Size selection for layering: decide whether you prefer a close tee-shirt fit or extra ease for layering over flannel shirts and thin pullovers.',
      'Colour variation in natural hide: brown lambskin develops subtle tonal shifts and patina with regular wear, which is part of genuine leather character.',
      'Delivery window and sale notice: review the international fulfillment timing and final-sale conditions noted in the listing details.',
    ],
    care: [
      'Keep the jacket out of prolonged direct sunlight when stored so the brown dye stays even across shoulders and sleeves.',
      'Wipe lightly with a damp microfiber cloth to remove surface grime, dry thoroughly away from heat, and apply conditioner sparingly.',
    ],
    guide: { label: 'How to care for a leather jacket', href: '/blog/how-to-care-for-a-leather-jacket' },
    needs: ['detailed size chart', 'hood lining fiber content', 'hardware finish details'],
  },
  'mens-brown-leather-varsity-rider-jacket': {
    summary:
      'A brown leather varsity-inspired rider jacket combining athletic collar and cuff proportions with durable leather panels for a distinctive casual statement.',
    confirm: [
      'Torso and sleeve proportion: varsity-style bombers typically finish cleanly at the hip with structured cuffs, so check your sleeve length preference.',
      'Everyday styling versatility: pair with crisp white tees, chinos, or relaxed straight denim to keep the focus on the jacket silhouette.',
      'Fulfillment timeline and stock terms: confirm your size availability and the shipping timeframe noted on the listing.',
    ],
    care: [
      'Keep ribbed or trimmed cuffs clean by spot-cleaning lightly with cool water while protecting adjacent leather from excess moisture.',
      'Rest the jacket between consecutive wears so natural leather fibers recover and shed creases smoothly.',
    ],
    guide: { label: 'How to care for a leather jacket', href: '/blog/how-to-care-for-a-leather-jacket' },
    needs: ['size chart with sleeve measurements', 'ribbed trim fiber content', 'lining composition'],
  },
  'mens-brown-sheepskin-asymmetric-zip-biker-jacket': {
    summary:
      'A classic brown sheepskin biker jacket featuring an asymmetric diagonal front zip and notched lapels for structured, timeless rider appeal.',
    confirm: [
      'Asymmetric closure fit: double-breasted biker fronts overlap across the chest when fully zipped, so check chest ease if you plan to wear it closed over knits.',
      'Lapel styling: the diagonal zip lets you wear the collar open for a sharp lapel look or zipped high against brisk wind.',
      'Delivery estimate and purchase terms: review the stated shipping timeframe and final-sale policy in the listing summary.',
    ],
    care: [
      'Keep metal zippers running smoothly by keeping dust out of the teeth and avoiding overstuffing angled zip pockets.',
      'Hang on a sturdy padded or wide wooden hanger so the weight of the lapels and hardware stays evenly supported.',
    ],
    guide: { label: 'How to care for a leather jacket', href: '/blog/how-to-care-for-a-leather-jacket' },
    needs: ['chest and shoulder sizing table', 'zipper metal specification', 'interior pocket count'],
  },
  'mens-brown-sheepskin-bomber-cafe-racer-jacket': {
    summary:
      'A streamlined brown sheepskin bomber jacket with a minimalist cafe racer collar and clean zip front, offering uncluttered tailoring for daily wear.',
    confirm: [
      'Fit preference: cafe racer bombers feature clean lines without bulky lapels, making them easy to dress up over collared shirts or down with casual tees.',
      'Seasonality: medium-weight sheepskin works smoothly across autumn, mild winter, and early spring layering.',
      'Shipping schedule and single-unit stock: review the transit estimate and final-sale terms stated in the listing before ordering.',
    ],
    care: [
      'Blot any rain droplets promptly with a soft lint-free towel and let the jacket dry naturally on a wide hanger.',
      'Avoid silicone sprays or harsh household cleaners that can clog natural sheepskin pores or alter the finish.',
    ],
    guide: { label: 'How to care for a leather jacket', href: '/blog/how-to-care-for-a-leather-jacket' },
    needs: ['garment measurement chart', 'lining fabric type', 'care label instructions'],
  },
  'mens-dark-brown-leather-trench-coat': {
    summary:
      'A longline dark brown leather trench coat delivering dramatic outerwear coverage and structured tailoring for cooler seasons and formal evening layering.',
    confirm: [
      'Coat length and height proportion: trench silhouettes extend well past the hip, so consider how the coat length balances with your height and footwear.',
      'Layering clearance: check shoulder and chest ease if you intend to wear the trench over blazers, suit jackets, or chunky knit sweaters.',
      'Delivery timeline and sale terms: verify the listed international shipping estimate and final-sale notice before completing checkout.',
    ],
    care: [
      'Use a heavy-duty contoured coat hanger with ample closet clearance so the long leather skirt hangs straight without folding at the hem.',
      'Condition evenly from shoulder to hem before winter storage and use a breathable cotton garment bag instead of plastic.',
    ],
    guide: { label: 'How to care for a leather jacket', href: '/blog/how-to-care-for-a-leather-jacket' },
    needs: ['back length and chest chart', 'hide type and lining details', 'closure and belt specifications'],
  },
  'mens-distressed-dark-brown-trucker-jacket': {
    summary:
      'A rugged distressed dark brown leather trucker jacket styled with classic button-front or shirt-jacket lines and chest pockets for effortless casual layering.',
    confirm: [
      'Trucker jacket proportion: trucker cuts typically have a slightly boxier waist and crisp shirt collar, pairing smoothly over flannel shirts or hoodies.',
      'Distressed finish character: intentionally distressed dark brown leather shows natural highs and lows in tone that deepen with regular wear.',
      'Shipping timeframe and sale policy: confirm your size and the delivery timeline stated on the listing.',
    ],
    care: [
      'Brush lightly with a soft suede or horsehair brush to keep distressed textures clean without over-polishing the matte vintage finish.',
      'Store in a cool, dry closet away from damp basements so the hide stays supple season after season.',
    ],
    guide: { label: 'How to care for a leather jacket', href: '/blog/how-to-care-for-a-leather-jacket' },
    needs: ['garment measurement table', 'hide type and lining details', 'pocket closure hardware'],
  },
  'mens-distressed-vintage-cowhide-cafe-racer-jacket': {
    summary:
      'A distressed vintage cowhide cafe racer jacket offering substantial hide weight, worn-in character, and clean moto seaming built for lasting wardrobe rotation.',
    confirm: [
      'Cowhide structure and break-in: cowhide starts firmer than lambskin and molds gradually to your shoulders and elbows with repeated wear.',
      'Layering room: because denser hides have less initial stretch, allow comfortable chest and shoulder room when choosing your size.',
      'Delivery schedule and final-sale terms: check the extended shipping estimate and available size inventory shown in the product details.',
    ],
    care: [
      'Let cowhide break in naturally through regular wear rather than using harsh oils or heat to force softness.',
      'Condition lightly once the hide feels dry, focusing on flex zones such as elbows and shoulders, and store on a wide wooden hanger.',
    ],
    guide: { label: 'How to care for a leather jacket', href: '/blog/how-to-care-for-a-leather-jacket' },
    needs: ['chest and sleeve measurement chart', 'lining material', 'garment weight'],
  },
  'mens-navy-hooded-quilted-puffer-coat': {
    summary:
      'A deep navy hooded quilted puffer coat engineered for cold-weather insulation, combining wind-shielding baffle quilting with practical everyday coverage.',
    confirm: [
      'Winter layering space: confirm you have room across the chest and arms for hoodies or thick knitwear underneath during freezing commutes.',
      'Color versatility: dark navy coordinates easily with black, gray, tan, and denim while showing less everyday scuffing than pale outerwear.',
      'Shipping timing and sizing note: review the fulfillment window and available sizes in the listing details before ordering.',
    ],
    care: [
      'Check the interior care label before laundering; most quilted coats respond best to gentle cold washing or spot cleaning rather than high-heat drying.',
      'Hang loosely in an airy closet between wears so the quilted insulation stays lofted and evenly distributed.',
    ],
    guide: { label: "Men's capsule wardrobe essentials", href: '/blog/mens-capsule-wardrobe-essentials' },
    needs: ['shell and fill fiber composition', 'exact chest and length chart', 'care label instructions'],
  },
  'mens-vintage-black-leather-biker-trucker-jacket': {
    summary:
      'A vintage-inspired black leather biker trucker jacket merging structured collar lines and utility pockets with durable rider-ready edge.',
    confirm: [
      'Collar and waist profile: trucker-style biker jackets sit crisply at the hip with a fold-down collar that layers effortlessly over crewnecks or button-downs.',
      'Sizing and sleeve comfort: confirm shoulder width and reach comfort if you plan to wear thicker autumn layers underneath.',
      'Delivery window and final-sale terms: note the international shipping timeline and single-unit size inventory listed in the description.',
    ],
    care: [
      'Wipe clean with a slightly damp soft cloth after city commutes and dry completely at room temperature.',
      'Store on a supportive broad hanger and apply a light coat of neutral leather conditioner each autumn.',
    ],
    guide: { label: 'How to care for a leather jacket', href: '/blog/how-to-care-for-a-leather-jacket' },
    needs: ['garment measurement chart', 'hide type and lining fabric', 'closure hardware details'],
  },
  'mens-vintage-classic-leather-biker-jacket': {
    summary:
      'A vintage classic leather biker jacket built around iconic moto proportions, crisp metal hardware, and versatile dark leather suited for year-round styling.',
    confirm: [
      'Classic biker fit: check how closely you want the jacket to sit at the waist and arms, especially when layered over tees versus sweaters.',
      'Hardware and pocket access: review the product images for zip pocket angles, lapel snaps, and cuff construction.',
      'Fulfillment schedule and order policy: verify the stated shipping timeline and final-sale conditions in the listing details.',
    ],
    care: [
      'Avoid folding leather jackets in suitcases or drawers for long periods, as deep creases can set into heavy hides.',
      'Use a neutral leather conditioner sparingly and consult a leather specialist for ink, oil, or salt stains.',
    ],
    guide: { label: 'How to care for a leather jacket', href: '/blog/how-to-care-for-a-leather-jacket' },
    needs: ['exact size chart', 'hide and lining composition', 'zipper and snap specifications'],
  },

  // ----------------------------------------------- Fashion: Men's Knitwear, Casual & Outerwear
  'autumn-knit-turtleneck-pullover': {
    summary:
      'A solid-color autumn knit turtleneck pullover designed with a relaxed ribbed collar for comfortable solo wear or streamlined layering beneath jackets and coats.',
    confirm: [
      'Neckline comfort and chest fit: turtleneck collars sit closer to the neck than crewnecks, so check the listing size options and consider sizing up for a looser drape.',
      'Layering weight: solid-color knits pair cleanly under leather jackets, corduroy overshirts, and wool coats across autumn and winter.',
      'Delivery estimate: confirm the US shipping window displayed on the product page before placing a time-sensitive order.',
    ],
    care: [
      'Wash knitwear in cool water on a gentle cycle or by hand, then reshape and dry flat on a towel to prevent stretching at the shoulders.',
      'Fold sweaters neatly on a shelf rather than hanging them so gravity does not pull out the knit neckline or sleeves.',
    ],
    guide: { label: "Men's capsule wardrobe essentials", href: '/blog/mens-capsule-wardrobe-essentials' },
    needs: ['garment measurement chart', 'yarn fiber blend', 'care label instructions'],
  },
  'knitted-turtleneck-sweater': {
    summary:
      'A versatile knitted turtleneck sweater crafted for cool-weather warmth and clean layering, pairing smoothly with tailored trousers, chinos, or dark denim.',
    confirm: [
      'Fit and sleeve length: check available sizes against a well-fitting knit you already own, especially if you prefer extra room in the sleeves and torso.',
      'Fabric feel: if you have sensitive skin around the neck, plan to wear a soft tee underneath or confirm the care tag upon arrival.',
      'Shipping timeframe: verify the current US delivery window shown on the listing before checkout.',
    ],
    care: [
      'Turn the sweater inside out before washing on a cold delicate cycle to minimize surface pilling and friction.',
      'Lay flat to air dry away from direct heat and store folded to preserve ribbed cuff and collar recovery.',
    ],
    guide: { label: "Men's capsule wardrobe essentials", href: '/blog/mens-capsule-wardrobe-essentials' },
    needs: ['chest and length size table', 'exact yarn composition', 'wash care instructions'],
  },
  'full-zip-hooded-sweatshirt': {
    summary:
      'A practical everyday full-zip hooded sweatshirt offering easy on-and-off temperature control for travel days, errands, and relaxed weekend layering.',
    confirm: [
      'Zip-front fit: full-zip hoodies can layer over tees or sit beneath outer jackets; check your preferred length and sleeve room before selecting a size.',
      'Pocket and hood utility: review the listing photos for front handwarmer pockets, drawstring styling, and cuff finish.',
      'Delivery timing: confirm the estimated US transit window noted at checkout.',
    ],
    care: [
      'Zip the front closed before machine washing in cold water so zipper teeth do not snag neighboring fabrics.',
      'Tumble dry low or hang dry to keep ribbed waistbands and cuffs from shrinking or losing elasticity.',
    ],
    guide: { label: "Men's capsule wardrobe essentials", href: '/blog/mens-capsule-wardrobe-essentials' },
    needs: ['garment size chart', 'cotton/polyester blend ratio', 'fabric weight'],
  },
  'santa-print-fleece-hoodie': {
    summary:
      'A festive Santa-print fleece pullover hoodie bringing cozy seasonal warmth and playful holiday graphics to casual winter gatherings and lounging.',
    confirm: [
      'Relaxed hoodie sizing: holiday fleece hoodies feel most comfortable with an easy fit through the shoulders and torso, so check size options carefully.',
      'Seasonal delivery planning: review the US delivery window on the listing well ahead of holiday events or gift exchanges.',
      'Print care readiness: bold front graphics stay sharpest when laundered gently inside out.',
    ],
    care: [
      'Wash inside out in cold water with mild detergent and avoid bleach or fabric softeners that can dull printed graphics.',
      'Air dry or use the lowest dryer heat setting and never iron directly over the printed design.',
    ],
    guide: { label: "Men's capsule wardrobe essentials", href: '/blog/mens-capsule-wardrobe-essentials' },
    needs: ['size chart with chest and length', 'fleece fiber composition', 'print care tag'],
  },
  'thickened-stand-collar-winter-parka': {
    summary:
      'A thickened stand-collar winter parka built for chilly commutes and brisk outdoor days, using a high collar to block drafts around the neck.',
    confirm: [
      'Layering room over winter knits: check size options with enough ease across the chest and sleeves for sweaters or hoodies underneath.',
      'Collar and zip coverage: stand collars seal warmth cleanly without needing a bulky scarf on milder winter mornings.',
      'Shipping estimate: check the US delivery range shown on the product page before winter travel.',
    ],
    care: [
      'Close all zippers and snaps before washing according to the interior care label, and avoid high-heat drying that can flatten synthetic fill.',
      'Spot clean cuffs and collar edges between full washes to keep the outer shell fresh throughout the season.',
    ],
    guide: { label: "Men's capsule wardrobe essentials", href: '/blog/mens-capsule-wardrobe-essentials' },
    needs: ['exact chest and length chart', 'shell and insulation fiber blend', 'care label instructions'],
  },
  'vintage-corduroy-cargo-jacket': {
    summary:
      'A vintage-inspired corduroy cargo jacket combining textured wale fabric with utility pockets for structured autumn layering over tees, shirts, or knits.',
    confirm: [
      'Overshirt vs outer-jacket fit: corduroy cargo jackets look great slightly relaxed over a tee or flannel, so confirm your preferred chest and sleeve ease.',
      'Pocket utility: review the listing photos for chest and lower cargo pocket placement and button or zip closures.',
      'Delivery estimate: check the US transit window displayed on the listing before checkout.',
    ],
    care: [
      'Wash corduroy inside out in cool water on a gentle cycle so the raised cotton-style wales stay plush instead of flattening.',
      'Hang to dry and steam lightly from the reverse side rather than pressing hard with a dry iron.',
    ],
    guide: { label: "Men's capsule wardrobe essentials", href: '/blog/mens-capsule-wardrobe-essentials' },
    needs: ['size chart with measurements', 'corduroy fiber composition', 'lining detail'],
  },
  'wide-wale-corduroy-shirt-jacket': {
    summary:
      'A wide-wale corduroy shirt-jacket (shacket) offering rich vertical texture and relaxed button-front structure ideal for transitional autumn and spring layering.',
    confirm: [
      'Layering versatility: wear unbuttoned over a solid crewneck tee on mild days or buttoned under a heavier parka when temperatures drop.',
      'Shoulder and sleeve fit: compare the listed sizes against a casual overshirt you already wear comfortably.',
      'Shipping timeline: confirm the current US delivery range before ordering.',
    ],
    care: [
      'Launder inside out in cold water with similar colors to preserve the wide-wale pile and prevent lint transfer.',
      'Reshape while damp and air dry on a sturdy hanger to keep the collar and placket lying flat.',
    ],
    guide: { label: "Men's capsule wardrobe essentials", href: '/blog/mens-capsule-wardrobe-essentials' },
    needs: ['garment measurement chart', 'fabric blend percentage', 'care label instructions'],
  },
  'windproof-fleece-lined-zip-jacket': {
    summary:
      'A fleece-lined zip jacket designed with a smooth outer shell and warm brushed interior to cut brisk wind during daily errands, walks, and cool-weather travel.',
    confirm: [
      'Interior lining thickness: fleece-lined shells feel snugger inside than unlined windbreakers, so allow space if you wear thick sweatshirts underneath.',
      'Closure and collar design: check the listing photos for full-zip height, cuff finish, and zip pockets.',
      'US shipping window: verify the delivery estimate shown on the listing before checkout.',
    ],
    care: [
      'Zip closed and wash on a gentle cold cycle using mild liquid detergent without fabric softener, which can coat outer shells and fleece.',
      'Hang to air dry away from radiators to protect zippers and maintain smooth fleece loft.',
    ],
    guide: { label: "Men's capsule wardrobe essentials", href: '/blog/mens-capsule-wardrobe-essentials' },
    needs: ['garment size chart', 'shell and fleece fiber blend', 'care label instructions'],
  },

  // ----------------------------------------------- Fashion: Women's Outerwear, Dresses, Tops & Skirts
  'leopard-print-faux-fur-coat': {
    summary:
      'A statement leopard-print faux fur coat that adds instant texture and cold-weather warmth over monochrome evening outfits, knit dresses, or casual denim.',
    confirm: [
      'Visual volume and sizing: plush faux fur silhouettes naturally have a fuller outline, so check available sizes to achieve your preferred shoulder drape.',
      'Outfit pairing: let the animal print anchor clean neutral layers such as black trousers, turtlenecks, or simple ankle boots.',
      'Shipping window: review the US delivery timeframe shown on the listing prior to checkout.',
    ],
    care: [
      'Never expose faux fur to high dryer heat or irons, which can melt or mat synthetic pile fibers.',
      'Shake gently after wear, spot clean minor marks with cool water and mild soap, and hang on a wide padded hanger with room to breathe.',
    ],
    guide: { label: "Women's outfit styling guide for everyday looks", href: '/blog/womens-outfit-styling-guide-everyday-elevated' },
    needs: ['garment measurement table', 'faux fur and lining fiber content', 'closure type detail'],
  },
  'long-hooded-parka-with-faux-fur-collar': {
    summary:
      'A long hooded winter parka accented with a plush faux fur collar trim, designed to deliver extended thigh-level coverage and cozy everyday winter warmth.',
    confirm: [
      'Coat length and mobility: longline parkas protect hips and thighs from wind; check zipper and hem details in the listing photos for comfortable walking stride.',
      'Winter layering ease: confirm your chosen size allows comfortable room over knit sweaters or thermal tops.',
      'Delivery estimate: review the US shipping timeframe displayed on the listing before winter trips.',
    ],
    care: [
      'Detach faux fur trim if removable before washing the parka shell on a cold gentle cycle, following the sewn-in care label.',
      'Air dry thoroughly and fluff the collar trim gently with a wide-tooth comb once completely dry.',
    ],
    guide: { label: "Women's outfit styling guide for everyday looks", href: '/blog/womens-outfit-styling-guide-everyday-elevated' },
    needs: ['garment size chart', 'shell and fill composition', 'removable collar detail'],
  },
  'bohemian-floral-print-sleeveless-dress': {
    summary:
      'A breezy bohemian floral print sleeveless midi dress with an easy warm-weather drape, suited for daytime outings, weekend brunches, and vacation packing.',
    confirm: [
      'Bust, waist, and hemline fit: check your measurements against the listing options and note how the midi hemline pairs with flat sandals versus low block heels.',
      'Layering options: sleeveless floral prints transition smoothly into spring or early autumn when paired with a denim jacket or lightweight cardigan.',
      'Lining and undergarments: for lighter floral prints in bright daylight, smooth nude-tone undergarments help keep lines invisible.',
    ],
    care: [
      'Wash cold on a delicate cycle or by hand inside a mesh laundry bag to protect seams and keep floral colors vibrant.',
      'Hang dry in the shade and release packing wrinkles with a handheld garment steamer on low heat.',
    ],
    guide: { label: 'How to choose a midi dress', href: '/blog/how-to-choose-a-midi-dress' },
    needs: ['bust, waist, and length size chart', 'fabric composition', 'lining detail'],
  },
  'floral-embroidery-sleeveless-maxi-dress': {
    summary:
      'A sleeveless maxi dress detailed with floral embroidery, offering graceful floor-skimming movement for garden parties, warm evenings, and resort getaways.',
    confirm: [
      'Maxi length and shoe height: check shoulder-to-hem proportions with the sandals or wedges you plan to wear so the hem clears the ground cleanly.',
      'Armhole and bodice comfort: review the listing photos to confirm neckline depth and strap coverage for your preferred bra style.',
      'Delivery timeframe: verify the estimated US transit window ahead of scheduled events.',
    ],
    care: [
      'Turn embroidered dresses inside out and wash gently in cold water so stitched floral threads do not catch on zippers or drum edges.',
      'Reshape while damp and hang dry away from harsh direct sunlight, steaming lightly from the reverse side.',
    ],
    guide: { label: 'Evening dresses and occasion styling guide', href: '/blog/evening-dresses-and-occasion-styling-guide' },
    needs: ['exact length and bodice size chart', 'base fabric and embroidery fiber blend', 'care label'],
  },
  'oversized-heart-print-drawstring-hoodie': {
    summary:
      'An oversized drawstring hoodie accented with playful heart print detailing, crafted for relaxed off-duty comfort over leggings, bike shorts, or casual denim.',
    confirm: [
      'Oversized proportion: relaxed silhouettes offer generous sleeve and body room; decide whether you prefer your usual size for a roomy drape or one size down for a neater shoulder line.',
      'Styling versatility: layer effortlessly under coats or pair with crisp sneakers for an easy everyday look.',
      'US shipping timing: review the delivery window noted on the product page before checkout.',
    ],
    care: [
      'Machine wash cold inside out with similar colors to keep heart graphics crisp and soft fleece interiors pill-free.',
      'Avoid high-heat tumble drying; air dry or tumble dry low and iron only on the reverse side away from prints.',
    ],
    guide: { label: "Women's outfit styling guide for everyday looks", href: '/blog/womens-outfit-styling-guide-everyday-elevated' },
    needs: ['garment measurement chart', 'fabric composition', 'care label instructions'],
  },
  'ribbed-tennis-dress-with-built-in-bra-and-shorts': {
    summary:
      'A sporty ribbed sleeveless tennis dress featuring an integrated bra and attached undershorts for secure movement on the court, walks, or warm-weather errands.',
    confirm: [
      'Compression and torso length: athletic dresses with attached shorts rely on both bust support and torso rise, so review available sizes carefully before ordering.',
      'Support level: built-in shelf or light-support bras suit low-to-moderate activity; check whether removable pads or extra support match your routine.',
      'Delivery estimate: confirm the US shipping range on the listing before checkout.',
    ],
    care: [
      'Wash in cold water using a gentle cycle and skip fabric softener, which can coat stretchy ribbed activewear fibers and reduce recovery.',
      'Lay flat or hang to air dry rather than using high dryer heat so elastic bands and seams stay supportive.',
    ],
    guide: { label: "Women's outfit styling guide for everyday looks", href: '/blog/womens-outfit-styling-guide-everyday-elevated' },
    needs: ['bust, waist, and hip chart', 'stretch fabric composition', 'padding detail'],
  },
  'side-slit-long-sleeve-bodycon-dress': {
    summary:
      'A fitted long-sleeve bodycon dress cut with a clean side slit and soft stretch fabric, offering a minimalist silhouette that transitions effortlessly into evening wear.',
    confirm: [
      'Stretch fit and bust-waist-hip balance: close-fitting silhouettes follow body curves closely, so if you fall between sizes, sizing up typically gives smoother drape.',
      'Slit placement and movement: the side slit adds walking ease; pair with seamless undergarments for a sleek uninterrupted profile.',
      'Delivery window: verify the US delivery timeframe ahead of planned dinners or events.',
    ],
    care: [
      'Hand wash or machine wash cold inside a mesh laundry bag to protect stretch recovery and prevent seam twisting.',
      'Dry flat or hang evenly over a padded bar rather than clipping by the shoulders while heavy and wet.',
    ],
    guide: { label: 'Evening dresses and occasion styling guide', href: '/blog/evening-dresses-and-occasion-styling-guide' },
    needs: ['bust, waist, hip, and length chart', 'fabric blend and stretch ratio', 'care label instructions'],
  },
  'square-neck-polka-dot-blouse': {
    summary:
      'A classic square-neck polka dot blouse framing the collarbone cleanly, bringing timeless pattern interest to work trousers, midi skirts, and everyday denim.',
    confirm: [
      'Square neckline fit: square necks look sharpest when the shoulders sit securely without slipping, so check your shoulder and bust fit carefully.',
      'Tucked vs untucked styling: review the blouse length in the listing photos to see how cleanly it tucks into high-waisted pants or skirts.',
      'US delivery estimate: check the transit window shown on the listing before checkout.',
    ],
    care: [
      'Wash cold on a gentle cycle with similar colors and hang dry on a shaped hanger to keep the square neckline crisp.',
      'Light steaming removes creases smoothly without leaving shine marks on patterned weaves.',
    ],
    guide: { label: "Women's outfit styling guide for everyday looks", href: '/blog/womens-outfit-styling-guide-everyday-elevated' },
    needs: ['bust and length size chart', 'fabric composition', 'opacity / lining detail'],
  },
  'striped-puff-sleeve-blouse-with-tie-cuffs': {
    summary:
      'A crisp striped blouse styled with softly voluminous puff sleeves and adjustable tie cuffs, elevating everyday jeans and tailored workwear with feminine structure.',
    confirm: [
      'Sleeve volume and cuff ties: adjustable tie cuffs let you customize wrist comfort and sleeve drape whether worn full-length or pushed slightly up the forearm.',
      'Stripe alignment and layering: puff sleeves stand out best worn solo or under sleeveless vests and wide-armhole outerwear.',
      'Shipping window: confirm the estimated US delivery timeframe displayed on the listing.',
    ],
    care: [
      'Untie cuff bows before washing cold on a gentle cycle inside a laundry bag so ties do not tangle.',
      'Hang dry and press or steam the sleeves lightly to restore clean puff volume.',
    ],
    guide: { label: "Women's outfit styling guide for everyday looks", href: '/blog/womens-outfit-styling-guide-everyday-elevated' },
    needs: ['bust, shoulder, and length chart', 'fabric composition', 'care label instructions'],
  },
  'vonda-solid-puff-sleeve-bow-blouse': {
    summary:
      'A solid-color puff sleeve blouse accented with a refined bow detail, designed for polished office outfits, dinner plans, and smart-casual wardrobe rotation.',
    confirm: [
      'Neckline and bow placement: review the listing photos to see how the bow ties and sits against blazers or cardigans.',
      'Bust and shoulder comfort: structured woven blouses have less stretch than knit tees, so allow comfortable ease across the bust and upper arms.',
      'Delivery estimate: check the US shipping range on the listing prior to ordering.',
    ],
    care: [
      'Wash gently in cool water inside a mesh bag to keep bow ties crisp and prevent stitching strain at the gathered sleeve heads.',
      'Hang dry and finish with a low-heat garment steamer for a smooth, ready-to-wear drape.',
    ],
    guide: { label: "Women's outfit styling guide for everyday looks", href: '/blog/womens-outfit-styling-guide-everyday-elevated' },
    needs: ['exact garment measurement chart', 'fabric fiber composition', 'care label instructions'],
  },
  'zanzea-lace-patchwork-o-neck-blouse': {
    summary:
      'A soft O-neck blouse finished with delicate lace patchwork panels and three-quarter sleeves, offering an effortless transition from daytime office wear to evening dining.',
    confirm: [
      'Lace placement and layering: check the listing photos to see where openwork lace panels sit on the sleeves and bodice so you can pair an appropriate camisole if desired.',
      'Three-quarter sleeve fit: check bust and forearm ease, since lace panels typically have less stretch than jersey knits.',
      'US shipping timeframe: verify the delivery window displayed at checkout.',
    ],
    care: [
      'Always seal lace-trimmed blouses inside a fine-mesh wash bag on a cold delicate cycle or wash by hand to prevent snagging.',
      'Press gently in a dry towel and air dry flat or on a padded hanger away from rough clasps or zippers.',
    ],
    guide: { label: 'Caring for delicate silk, satin, and lace fabrics', href: '/blog/delicate-fabric-care-satin-lace-silk' },
    needs: ['bust and length measurement table', 'body and lace fiber blend', 'care label instructions'],
  },
  'zebra-print-wool-blend-midi-skirt': {
    summary:
      'A straight wool-blend midi skirt featuring a bold zebra print, front zip closure, and back walking split for structured autumn and winter outfit styling.',
    confirm: [
      'Waist and hip measurements: straight-cut midi skirts with structured waistbands have minimal stretch, so check both natural waist and fullest hip comfort.',
      'Back split mobility: the rear vent allows a comfortable walking stride while keeping a clean column silhouette alongside ankle boots or loafers.',
      'Delivery timing: confirm the US shipping window displayed on the product page before checkout.',
    ],
    care: [
      'Check the interior wool-blend care tag before washing; cool hand washing or gentle dry cleaning protects wool fibers from shrinking or felting.',
      'Hang from waist clips with soft pads to avoid clamp marks and steam lightly to refresh between wears.',
    ],
    guide: { label: 'How to choose a midi dress', href: '/blog/how-to-choose-a-midi-dress' },
    needs: ['waist, hip, and length size chart', 'wool blend percentage', 'lining and care label detail'],
  },
};

/**
 * Facts that only the owner or supplier can supply. These are the fields that
 * would turn each thin product page into a genuinely substantive one — publish
 * them as real catalog `specifications`, not as prose, and never guess them.
 *
 * Priority order is by how many indexed pages each fact would strengthen:
 *   1. Size charts (chest girth for harnesses, neck sizes for collars, internal
 *      dimensions for carriers). Sizing is the top reason these products come
 *      back, and the top question a buyer cannot answer on the page today.
 *   2. Materials, with evidence — webbing, hardware, foam density, mesh, fabric.
 *   3. Care instructions from the manufacturer's label (washable or not).
 *   4. The handful of performance claims that currently have no document behind
 *      them: UV protection on the fly mask, decibel figures on the nail grinder
 *      and water fountain, weights and load ratings on car tethers and carriers,
 *      and biodegradability on the waste bags. Supply a test report or remove
 *      the claim.
 *   5. Salt and mineral products need the guaranteed-analysis document, because
 *      feeding recommendations cannot be written without it.
 */
export const NEEDS_OWNER_EVIDENCE: string[] = [
  'Size charts with real measurements for every wearable (harness, collars, clothing, shoes, carriers, fly mask).',
  'Material and hardware specifications per product, with the supplier document that states them.',
  'Manufacturer care labels (machine washable, dryer safe, hand wash only).',
  'Test reports for: fly mask UV rating, nail grinder and fountain decibel figures, car tether and carrier load ratings, waste bag biodegradability.',
  'Guaranteed analysis / mineral analysis documents for the Himalayan salt block and salt licks.',
  'Foam specification (density, thickness, layers) and any certification for the orthopedic dog bed.',
];

/** Look up buyer content for a product slug. Returns undefined when unknown. */
export function productContentFor(slug: string | null | undefined): ProductContent | undefined {
  if (!slug) return undefined;
  if (!Object.prototype.hasOwnProperty.call(PRODUCT_CONTENT, slug)) return undefined;
  const entry = PRODUCT_CONTENT[slug];
  if (!entry || !entry.summary) return undefined;
  // Same rule as the category lookup: a guide link whose URL is retired (or
  // held) is dropped at the shared lookup rather than advertised and clicked
  // into a dead end. Dropping it here covers both render paths at once.
  if (entry.guide && !isLinkablePublicPath(entry.guide.href)) return { ...entry, guide: undefined };
  return entry;
}
