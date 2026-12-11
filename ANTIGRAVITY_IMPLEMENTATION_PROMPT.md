# ANTIGRAVITY IMPLEMENTATION PROMPT — STRIDE UI/UX, CAFÉ DRINKS CONTENT

You are working from the user's uploaded original STRIDE website specification and the attached `Cafe_Drinks_Sample_Kit.zip`.

## Primary instruction
Rebuild the original STRIDE concept as a premium café drinks brand. **Preserve the original prompt's UI/UX, visual composition, section order, interaction design, animation choreography, responsive behaviour, and signature travelling-product experience.** The product category changes from plant protein bars to café drinks; the design system and experience do not get redesigned.

The uploaded STRIDE specification is the authoritative reference for the website. Read it fully before implementation. Treat this prompt as a content/product adaptation layer, not permission to simplify or reinterpret the original design.

## Sample drink assets
Use the five sample drink images in `assets/` as the initial visual references and temporary product assets:
1. Caramel Latte
2. Iced Coffee
3. Matcha Latte
4. Strawberry Matcha
5. Chocolate Mocha

The full lineup reference is `assets/five-drink-lineup-reference.png`.

These generated images are references/temporary product imagery. They are not transparent sprite sheets and must not be falsely treated as production-ready 3D assets. Crop/use them responsibly for temporary card imagery. For the main hero and travelling product, create a coherent reusable 3D takeaway cup model with per-drink materials/textures (Three.js/WebGL), using the same cup geometry across all five drinks. The 3D cup must look like a clear takeaway cup with lid, straw, ice, liquid layers, condensation/highlights, and a soft contact shadow. If full realism is not feasible immediately, implement a convincing lightweight 3D cup with clean geometry and flavour-specific liquid materials; do not substitute a flat image for the travelling 3D object.

## Product content adaptation
Replace every protein-bar-specific term, visual, and data point:
- STRIDE / protein bar brand copy → premium café drinks brand copy. Keep the brand name STRIDE only if the project owner has not supplied a replacement brand name; do not invent a new brand identity.
- Five bar flavours → five café drinks listed above.
- Wrapper sprite / bar packaging / nutrition panel → transparent takeaway cup / drink layers / drink information panel.
- Protein / calories / bar weight / pressed-not-baked claims → appropriate demo drink details. Do not invent health or nutrition claims. Use clearly editable sample values and mark them as demo data where appropriate.
- Bar ingredients → drink ingredients:
  - Caramel Latte: espresso, milk, caramel sauce, ice.
  - Iced Coffee: espresso or brewed coffee, milk, ice.
  - Matcha Latte: matcha, milk, ice.
  - Strawberry Matcha: matcha, strawberry, milk, ice.
  - Chocolate Mocha: espresso, chocolate, milk, ice.
- Use neutral placeholder prices in a single editable product data source. Label them as sample prices, not real store prices.
- Change “Build your 3 pack” into a “Build your 3 drinks” bundle. Preserve the three-slot selection, add/remove, count, price calculation, fly-to-basket animation, and success feedback.

## Preserve the original experience
Keep all four sections and their original intent:
1. Hero flavour carousel: same layout, 3D arc, central selected product, drag/swipe, flick momentum, click selection, keyboard arrows, autoplay, animated flavour title/counter, and expanding colour reveal.
2. Pinned “Inside” storytelling section: same scroll pinning and step navigation. Adapt the content to drink ingredients, brewing/mixing, layers, and freshness. The same single 3D cup flips/rotates to reveal its drink/back information treatment.
3. Shop: same five-column desktop product grid, mobile horizontal snap strip, card tilt/press/poke, selected-product landing, and add-to-cart flight.
4. Bundle builder: same three slots, five drink thumbnails, add/remove behaviour, sample price calculation, cart animation, and basket badge.

**Signature requirement:** one selected 3D cup must travel continuously from the hero to the pinned storytelling section and then land precisely on its matching shop card. It must remain one continuous Three.js object/instance (or a single persistent traveller object whose screen-space transform is updated), not a sequence of unrelated images or recreated cards.

## Design and technical constraints
- Follow the uploaded STRIDE specification for typography, spacing, composition, layering, colour transitions, easing, scroll choreography, controls, responsive breakpoints, and reduced-motion behaviour.
- Keep the original premium, playful, editorial product-showcase feeling. Do not create a generic café template.
- Keep the original four-section navigation structure and mobile bottom navigation behaviour.
- Preserve Three.js and GSAP (or the original specified animation approach) where appropriate.
- Keep all product content in a central typed data file so names, ingredients, colours, descriptions, and sample prices are easy to edit.
- Do not add paid APIs, paid asset services, authentication, a database, or a payment gateway for this frontend sample.
- Use local sample assets from this kit. Avoid unnecessary external network dependencies.
- Add accessible labels, keyboard support, touch support, focus states, and `prefers-reduced-motion` handling.
- Ensure the 3D renderer has resize handling, disposal/cleanup, and a graceful fallback if WebGL is unavailable.
- Maintain performance: reuse cup geometry/material resources where possible, avoid creating a new renderer per section, and avoid unnecessary per-frame allocations.

## Required workflow
1. Inspect the existing repository and identify its framework, scripts, routes, current assets, and existing design before changing anything.
2. Read the original uploaded STRIDE prompt in full and map its requirements to the café-drink adaptation.
3. Create a requirement checklist. Preserve all original UI/UX requirements unless a protein-bar-specific item must be translated into a drink equivalent.
4. Implement the complete experience in small verified stages. Do not stop after a static hero mockup.
5. Run the project's available type checks, lint, unit tests, production build, and relevant browser tests. Fix regressions before reporting.
6. Test at minimum: 1440×900, 390×844, 320px width, 844×390 landscape, and 768×1024.
7. Verify the complete hero → pinned story → matching shop card journey, all five product selections, add-to-cart, bundle selection/removal, and reduced-motion mode.
8. Report what was implemented, which original requirements are complete, any known limitations, test commands/results, and screenshots.

## Do not
- Do not redesign the original UI/UX.
- Do not remove the intro, 3D carousel, pinned story, ingredient storm, travelling product, shop interactions, bundle builder, or responsive behaviours merely to save time.
- Do not use five independent static images as a substitute for the 3D carousel/traveller.
- Do not keep protein-bar copy, wrapper art, protein claims, or nutrition facts.
- Do not claim a payment system or real checkout exists unless it is actually implemented.

Start by inspecting the repository and the uploaded STRIDE source specification. Then implement the café-drinks adaptation while preserving the original experience.
