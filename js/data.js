/* CLAYORA — catalogue & content data (static, no backend) */
const IMG = (id, w = 900) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

const COLORS = {
  sand:       { name: 'Sand',        hex: '#D4C1AA' },
  ivory:      { name: 'Ivory',       hex: '#F1EBE1' },
  terracotta: { name: 'Terracotta',  hex: '#B5694A' },
  charcoal:   { name: 'Charcoal',    hex: '#3A3632' },
  sage:       { name: 'Sage',        hex: '#9C9C84' },
  blush:      { name: 'Blush',       hex: '#D9B3A3' },
  speckle:    { name: 'Speckled Oat',hex: '#CFC6B8' },
  olive:      { name: 'Olive',       hex: '#77765D' },
};

const CATEGORIES = [
  { id: 'vases',     name: 'Ceramic Vases',       short: 'Vases',      img: 7663203, blurb: 'Vessels for stems, branches and stillness.' },
  { id: 'mugs',      name: 'Handmade Mugs',       short: 'Mugs',       img: 6611421, blurb: 'Morning rituals, held in both hands.' },
  { id: 'tableware', name: 'Tableware',           short: 'Tableware',  img: 32296615, blurb: 'Plates and bowls for slow suppers.' },
  { id: 'planters',  name: 'Planters',            short: 'Planters',   img: 10922368, blurb: 'Breathing clay homes for green things.' },
  { id: 'decor',     name: 'Decorative Objects',  short: 'Objects',    img: 13801423, blurb: 'Quiet forms that hold a room together.' },
  { id: 'sculpture', name: 'Sculptural Ceramics', short: 'Sculpture',  img: 19341648, blurb: 'One-of-one pieces, shaped by instinct.' },
];

const MATERIALS = ['Stoneware', 'Terracotta', 'Porcelain', 'Raku'];

const PRODUCTS = [
  { id: 'dune-vessel', name: 'Dune Vessel', cat: 'vases', type: 'Vase', material: 'Stoneware', price: 3450, colors: ['sand', 'ivory', 'blush'],
    imgs: [7663203, 7663201, 6476112], pop: 98, added: 20, rating: 4.9, reviews: 128, badge: 'Bestseller',
    desc: 'A softly shouldered vessel thrown on the wheel and left with the faint rings of the potter\'s fingers. Finished in a dry satin glaze that feels like warm sand.',
    dims: 'H 22 cm · Ø 13 cm', weight: '0.9 kg' },
  { id: 'halo-ring-vase', name: 'Halo Ring Vase', cat: 'vases', type: 'Vase', material: 'Stoneware', price: 2890, colors: ['ivory', 'sand'],
    imgs: [8063855, 6580016, 5040767], pop: 95, added: 30, rating: 4.8, reviews: 96, badge: 'New',
    desc: 'An open ring of clay that frames whatever it holds — a single dried stem, a sprig of pampas, or nothing at all. Hand-built and slab-joined, so no two halos are identical.',
    dims: 'H 24 cm · W 21 cm · D 7 cm', weight: '1.1 kg' },
  { id: 'ember-pitcher', name: 'Ember Pitcher', cat: 'sculpture', type: 'Sculpture', material: 'Terracotta', price: 5600, colors: ['terracotta', 'sand'],
    imgs: [19341648, 11134290, 18006804], pop: 88, added: 28, rating: 5.0, reviews: 34, badge: 'One of one',
    desc: 'A sculptural pitcher with a looping, almost gestural handle. Burnished terracotta, fired low and slow to keep its glow of embers.',
    dims: 'H 31 cm · W 19 cm', weight: '1.6 kg' },
  { id: 'ridge-totem', name: 'Ridge Totem', cat: 'sculpture', type: 'Sculpture', material: 'Stoneware', price: 4800, colors: ['speckle', 'sand'],
    imgs: [18006804, 15122643, 6801449], pop: 81, added: 25, rating: 4.9, reviews: 22,
    desc: 'Stacked, ribbed forms carved by hand while the clay was leather-hard. A small architectural study for a shelf or a console.',
    dims: 'H 26 cm · Ø 11 cm', weight: '1.3 kg' },
  { id: 'mono-bud-set', name: 'Mono Bud Vase Set', cat: 'vases', type: 'Vase', material: 'Porcelain', price: 2400, colors: ['ivory', 'charcoal'],
    imgs: [6204267, 6476112, 8987439], pop: 90, added: 18, rating: 4.7, reviews: 141,
    desc: 'Three tiny porcelain buds, each one holding a single stem. Grouped together they cast long, soft shadows — apart they punctuate a room.',
    dims: 'H 8 – 12 cm · set of 3', weight: '0.6 kg' },
  { id: 'stillwater-duo', name: 'Stillwater Vase Duo', cat: 'vases', type: 'Vase', material: 'Porcelain', price: 3980, colors: ['ivory', 'sage', 'charcoal'],
    imgs: [41295573, 34022883, 12859531], pop: 84, added: 29, rating: 4.8, reviews: 57, badge: 'New',
    desc: 'Two slender bottle vases with long, quiet necks. Slip-cast from our own thrown masters, then hand-finished and glazed in a water-smooth matte.',
    dims: 'H 30 cm & 24 cm', weight: '1.2 kg' },
  { id: 'fossil-mug', name: 'Fossil Speckle Mug', cat: 'mugs', type: 'Mug', material: 'Stoneware', price: 1250, colors: ['speckle', 'ivory'],
    imgs: [6611187, 15440780, 18688172], pop: 99, added: 15, rating: 4.9, reviews: 312, badge: 'Bestseller',
    desc: 'Our everyday mug — iron-speckled clay with a creamy glaze that breaks over every ridge. Generous handle, holds a proper 350 ml pour.',
    dims: 'H 9.5 cm · Ø 8.5 cm · 350 ml', weight: '0.38 kg' },
  { id: 'terra-stack-mugs', name: 'Terra Stack Mugs', cat: 'mugs', type: 'Mug', material: 'Terracotta', price: 2200, colors: ['terracotta', 'sand'],
    imgs: [6611421, 27130599, 6611187], pop: 92, added: 27, rating: 4.8, reviews: 88, badge: 'New',
    desc: 'A pair of stackable mugs with a raw terracotta foot and a satin-glazed interior. Stack two, stack ten — they nest like they were made for each other.',
    dims: 'H 9 cm · Ø 8 cm · 300 ml · set of 2', weight: '0.7 kg' },
  { id: 'kinfolk-tumbler', name: 'Kinfolk Tumbler', cat: 'mugs', type: 'Cup', material: 'Stoneware', price: 890, colors: ['sand', 'olive', 'ivory'],
    imgs: [7303118, 4830753, 7185796], pop: 86, added: 24, rating: 4.7, reviews: 175,
    desc: 'A handle-less cup for pour-overs, chai, or a quiet glass of wine. Unglazed exterior with a soft, chalky touch; glazed inside.',
    dims: 'H 8 cm · Ø 7.5 cm · 220 ml', weight: '0.24 kg' },
  { id: 'obsidian-cup', name: 'Obsidian Cup', cat: 'mugs', type: 'Cup', material: 'Raku', price: 1450, colors: ['charcoal'],
    imgs: [6568797, 14380628, 6213674], pop: 74, added: 22, rating: 4.6, reviews: 41,
    desc: 'Raku-fired and plunged into sawdust while still glowing, leaving a deep, smoky black. Every cup carries its own map of fire.',
    dims: 'H 8.5 cm · Ø 7 cm · 200 ml', weight: '0.26 kg' },
  { id: 'shore-nested-bowls', name: 'Shore Nested Bowls', cat: 'tableware', type: 'Bowl', material: 'Stoneware', price: 3200, colors: ['blush', 'sand', 'sage'],
    imgs: [32296615, 3847481, 7667448], pop: 93, added: 26, rating: 4.9, reviews: 204, badge: 'Bestseller',
    desc: 'A family of three bowls in graduated sizes, glazed in shades borrowed from the shoreline at dusk. Dishwasher and oven safe.',
    dims: 'Ø 12 / 15 / 18 cm · set of 3', weight: '1.4 kg' },
  { id: 'blush-dinner-set', name: 'Blush Dinner Set', cat: 'tableware', type: 'Plate', material: 'Stoneware', price: 5400, colors: ['blush', 'sage'],
    imgs: [7674560, 11371877, 6739706], pop: 83, added: 19, rating: 4.8, reviews: 66,
    desc: 'Dinner plate, side plate and bowl for two — finished in a powdery blush and a soft sage. Built for daily use and long, unhurried meals.',
    dims: 'Plates Ø 27 & 21 cm · bowl Ø 15 cm · for 2', weight: '3.2 kg' },
  { id: 'linen-serving-bowl', name: 'Linen Serving Bowl', cat: 'tableware', type: 'Bowl', material: 'Porcelain', price: 2650, colors: ['ivory'],
    imgs: [6944482, 6569303, 6944705], pop: 79, added: 21, rating: 4.7, reviews: 52,
    desc: 'A wide, shallow porcelain bowl with a hand-rolled rim — translucent at the edge when you hold it to the light.',
    dims: 'Ø 26 cm · H 8 cm', weight: '0.9 kg' },
  { id: 'grove-planter', name: 'Grove Planter', cat: 'planters', type: 'Planter', material: 'Terracotta', price: 1950, colors: ['terracotta', 'sand'],
    imgs: [10922368, 9707066, 1302305], pop: 87, added: 23, rating: 4.8, reviews: 98,
    desc: 'An unglazed terracotta planter that breathes with the soil. Comes with a matching saucer and a drainage hole cut by hand.',
    dims: 'H 16 cm · Ø 17 cm', weight: '1.5 kg' },
  { id: 'pebble-planter', name: 'Pebble Planter', cat: 'planters', type: 'Planter', material: 'Stoneware', price: 1680, colors: ['ivory', 'sand', 'olive'],
    imgs: [10894354, 7185748, 10230199], pop: 80, added: 17, rating: 4.6, reviews: 73,
    desc: 'A rounded, pebble-like pot for small plants and succulents. Glazed inside to protect your shelves, matte outside to feel like river stone.',
    dims: 'H 12 cm · Ø 14 cm', weight: '0.8 kg' },
  { id: 'wabi-vase', name: 'Wabi Speckle Vase', cat: 'decor', type: 'Vase', material: 'Raku', price: 3100, colors: ['speckle', 'charcoal'],
    imgs: [13801423, 5273720, 39625911], pop: 85, added: 30, rating: 4.8, reviews: 47, badge: 'New',
    desc: 'Textured, crater-glazed and gloriously imperfect. A celebration of wabi-sabi — beauty in what is rough, quiet and unfinished.',
    dims: 'H 20 cm · Ø 12 cm', weight: '1.0 kg' },
  { id: 'stone-clay-object', name: 'Stone & Clay Object', cat: 'decor', type: 'Object', material: 'Stoneware', price: 2750, colors: ['blush', 'ivory'],
    imgs: [6801449, 11134290, 6204267], pop: 77, added: 16, rating: 4.7, reviews: 29,
    desc: 'A pairing of a gourd-like clay form and a carved stone block — a still life you can rearrange. Sold as a set of two.',
    dims: 'H 18 cm & 9 cm · set of 2', weight: '1.7 kg' },
  { id: 'arch-vase', name: 'Ivory Arch Vase', cat: 'decor', type: 'Vase', material: 'Porcelain', price: 2350, colors: ['ivory', 'sand'],
    imgs: [8987439, 15122643, 6615807], pop: 76, added: 14, rating: 4.7, reviews: 38,
    desc: 'A thin, arched porcelain silhouette that leans gently to one side, as if listening. Made for a single grass or nothing at all.',
    dims: 'H 19 cm · W 15 cm', weight: '0.5 kg' },
];

const GALLERY = [12859531, 8063855, 39625911, 6615807, 41295573, 19536432, 40317072, 5040767, 34022883];
const STUDIO = { wheel: 34230986, hands: 17846719, trim: 30147980, potter: 6611271, shaping: 27162641, mug: 9736906, shelf: 15440780, wall: 6615807, artist: 7674988, shelfMugs: 27130599 };
const HERO = 6801449;

const SEED_ORDERS = [
  { id: 'CLY-48213', date: '2026-12-09', items: [{ id: 'halo-ring-vase', color: 'ivory', qty: 1 }, { id: 'fossil-mug', color: 'speckle', qty: 2 }],
    payment: 'UPI', paymentStatus: 'Paid', status: 'Shipped', method: 'Express', shipping: 350 },
  { id: 'CLY-47108', date: '2026-11-21', items: [{ id: 'shore-nested-bowls', color: 'blush', qty: 1 }],
    payment: 'Credit Card', paymentStatus: 'Paid', status: 'Delivered', method: 'Standard', shipping: 0 },
  { id: 'CLY-45562', date: '2026-10-30', items: [{ id: 'grove-planter', color: 'terracotta', qty: 2 }, { id: 'kinfolk-tumbler', color: 'olive', qty: 2 }],
    payment: 'Net Banking', paymentStatus: 'Paid', status: 'Delivered', method: 'Standard', shipping: 0 },
];

const COUPONS = {
  CLAY10:    { type: 'pct', value: 10, label: '10% off your order' },
  FIRSTFIRE: { type: 'flat', value: 300, label: '₹300 off your first order' },
};

const INFO_PAGES = {
  faq: { title: 'Frequently Asked', kicker: 'Help', sections: [
    ['Is every piece really handmade?', 'Yes. Every CLAYORA piece is thrown, hand-built or hand-finished in our Bangalore studio. Small variations in glaze, size and texture are the signature of the hand — not a flaw.'],
    ['Are your ceramics food and dishwasher safe?', 'All tableware and mugs are glazed with lead-free, food-safe glazes and fired to 1240°C. They are dishwasher and microwave safe unless the product page says otherwise. Raku pieces are decorative.'],
    ['How long does delivery take?', 'Most orders leave the studio within 2 working days. Standard delivery takes 4–6 days; Express arrives in 2–3 days across major cities.'],
    ['Do you take custom commissions?', 'We do — for homes, restaurants and studios. Write to us from the Contact page with a few references and we will reply within two working days.'],
  ]},
  shipping: { title: 'Shipping Information', kicker: 'Customer Care', sections: [
    ['Packed to survive', 'Each piece is wrapped in recycled kraft, nested in moulded pulp and double-boxed. No plastic, ever.'],
    ['Rates', 'Standard shipping is free on orders above ₹2,500, otherwise ₹150. Express delivery is ₹350. Studio pick-up in Bangalore is always free.'],
    ['Timelines', 'Standard: 4–6 working days. Express: 2–3 working days. You will receive a tracking link as soon as your parcel leaves the studio.'],
  ]},
  returns: { title: 'Returns & Refunds', kicker: 'Customer Care', sections: [
    ['14-day returns', 'Changed your mind? Return unused pieces within 14 days of delivery for a full refund to your original payment method.'],
    ['Arrived broken?', 'It happens to the best-packed parcels. Send us a photo within 48 hours and we will ship a replacement at no cost.'],
    ['One-of-one pieces', 'Sculptural one-of-one pieces can be returned, but please write to us first so we can arrange a specialist courier.'],
  ]},
  privacy: { title: 'Privacy Policy', kicker: 'Legal', sections: [
    ['What we collect', 'Only what we need to fulfil your order: your name, contact details and delivery address.'],
    ['What we never do', 'We never sell or share your data with third parties for marketing.'],
    ['Your choices', 'You can update or delete your account details at any time from your account settings.'],
  ]},
  terms: { title: 'Terms & Conditions', kicker: 'Legal', sections: [
    ['Handmade variation', 'Product photographs are representative. Because every piece is made by hand, the one you receive will be unique in colour, size and glaze.'],
    ['Pricing', 'All prices are in Indian Rupees and include GST.'],
    ['Design showcase', 'This website is a design concept by Ananya Singha. No real orders, payments or data are processed.'],
  ]},
};
