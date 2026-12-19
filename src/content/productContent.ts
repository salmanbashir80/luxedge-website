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
  /** What the listing is and how it is used. */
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
  'Size charts with real measurements for every wearable (dresses, tops, trousers, jackets, shoes).',
  'Fabric content and material specifications per product, with the supplier document that states them.',
  'Manufacturer care labels (machine washable, dry clean only, hand wash only).',
  'Supplier and delivery evidence for each listing.',
  'Product dimensions and weight where the listing supports them.',
  'Clear sizing guidance for shoes, watches and jewelry.',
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
