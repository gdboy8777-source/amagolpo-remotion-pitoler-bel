# Reference board & asset provenance

Rule: references are research only — nothing is copied. Every asset below is an original Remotion/SVG reconstruction in the supplied Chhaya-Cut style.
Bengali-first searches were run in Bengali Unicode; English only as fallback.

| Subject | Search (Bengali) | Source inspected | What it informed |
|---|---|---|---|
| Village home, courtyard, plinth | গ্রামের মাটির বাড়ি টিনের চালা বারান্দা উঠান বাংলাদেশ | https://contextbd.com/bosotbari-letter-29-village-home-gopalganj/ · https://www.ittefaq.com.bd/247775/মাটির-ঘর | Mud-plastered plinth (ডোয়া) renewed with cow-dung + clay; tin walls/roof, wooden doors/windows; the উঠান as the working yard in front of the house → `sets.tsx › Yard` (raised mud veranda, wooden posts, tin roof with rust streaks, stained plaster, kolshi pot, tulsi mancha, hens, guava tree) |
| Paan boroj (betel-leaf garden) | পানের বরজ বাঁশের খুঁটি বাংলাদেশ | https://ais.gov.bd/pages/ekrishi/পান-2e6e5c-6922da9181fc96cef9eb69ae · https://ajkerkrishi.com/পান-চাষ-পদ্ধতি/ · https://www.prothomalo.com/bangladesh/district/qkwrlyzv7k | Frames of 2.5–3 m bamboo poles with split-bamboo, straw/reed roofing and leaf screens; vines tied to sticks → `BorojPole` toppling in shot "paan boroj collapses" |
| Tea stall | গ্রামবাংলার চায়ের দোকান বেঞ্চ কেটলি | https://pranerbangla.com/categories/13/articles/5887 · https://www.prothomalo.com/bangladesh/district/y1lbllsnq9 | Wobbly benches, kettle on a clay/kerosene stove, condensed-milk tins, glass biscuit jars, bamboo + tin construction → `sets.tsx › TeaStall` |
| Bazaar | (এ রকম বাজার) গাবতলি/গ্রামীণ বাজার | design knowledge + the supplied script | Tin awnings, hand-painted Bengali signboards (সার-বীজ ভাণ্ডার, ফার্মেসি, মুদি দোকান), electric poles with tangled wires, rickshaw as scale reference → `sets.tsx › Bazaar` |
| Carrier bicycle | (roadster/“Hero-Phoenix” style) ক্যারিয়ার সাইকেল | proportions: 28" wheel ≈ 0.7 m, handle ≈ 1.0 m, rear rack | `props.tsx › Cycle` drawn at 200 px/m → wheel Ø 136 px, handle 205 px |
| Brass bicycle bell | — | construction: dome + base + thumb lever | `props.tsx › Bell` (dome, base, lever flick, ring arcs) |
| Hospital ward / drip stand | উপজেলা স্বাস্থ্য কমপ্লেক্স | typical Upazila ward: iron bed, drip stand, pale green wall | `sets.tsx › Room (ward)` |
| Land mortgage by thumbprint | জমি বন্ধক টিপসই | rural deed practice | `deed` prop + thumb-press pose (Gias) |
| Human acting | — | eating by hand (hand-to-mouth arc), sipping tea, hand-on-chest, wiping tears | `engine.tsx › ACTS` solved with 2-bone IK so the hand truly meets mouth/cup/chest |

Scale doctrine: 1 m = 200 px at the ground plane where a 0.6-scale puppet (1.65 m) stands; objects and puppets share one depth-scale function (`depthScale(y)`), so a bus/rickshaw/door can never be smaller than its people.
