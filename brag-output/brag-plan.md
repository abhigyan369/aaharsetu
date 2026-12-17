# Brag Plan: AaharSetu

## The app and the angle
AaharSetu connects restaurants, stores and individuals with local receivers and charities to redistribute edible surplus food. The film follows a meal from a donor's listing to a receiver's claim. The hook is an invitation: “Good food. A better destination.”

## Planning rubric
1. **App:** a food donation platform with listings, proximity discovery, donor connections, claims and pickup coordination.
2. **Strongest claim:** “Bridging Surplus Food with Community Need,” the homepage's own headline.
3. **Visual hook:** forest green, warm cream, the sprout mark, and a real food listing moving between donor and receiver.
4. **Actual UI:** the React Post Surplus Food Listing form, Browse Available Food grid, and listing detail/claim states.
5. **Shortest satisfying cut:** 22 seconds, allowing readable titles and a complete donation-to-claim journey.
6. **Tone:** polished; warm, purposeful product film with confident typography and restrained motion.
7. **Audio:** a warm, steady music bed and three quiet accents tied to visible actions.
8. **Caption:** “I built AaharSetu to connect surplus food with the people who can use it. List a donation, find food nearby, and coordinate a pickup.”
9. **User flow:** donor lists surplus → receiver discovers nearby food → connects with donor, claims and coordinates pickup.

## Format and visual identity
- Landscape, 1920 × 1080, 30 fps, 22 seconds.
- Source palette: forest #1B4332, primary #2D6A4F, secondary #52B788, cream #F8F9F4, ink #1B1B1B, accent #D8A838.
- Inter display and body typography, matching the project.
- Real frontend screens captured with isolated, fictional fixtures. No project database, real names, emails, chats or credentials are used.
- Demonstration data is labeled as illustrative. Quantities and distance values are examples, never impact statistics.
- No voiceover requested; use music and restrained SFX.

## Storyboard

### 1. A better destination — 0.00–3.00 (3 seconds)
Forest background. The AaharSetu sprout and wordmark establish the product. Large cream typography reads “Good food.” and mint typography resolves “A better destination.” A real listing card is introduced as the hero object. The copy holds after a fast entrance.
Sequential interaction: two short headline reads, then the listing card.
Audio: warm music begins; quiet reveal accent. Transition follows the card into the donor screen.

### 2. List the surplus — 3.00–8.74 (5.74 seconds)
Cream stage. “01 / DONATE” and “List the surplus.” sit beside the actual donation form. A fictional rice-and-curry donation is filled in, including quantity and pickup information. The pointer moves to Post Listing; the listing becomes available.
Sequential interaction: title/quantity filled, pickup details revealed, button press; hold each read.
Audio: soft button click at the press. Motion concentrates on the working interface.

### 3. From nearby to claimed — 8.74–17.47 (8.73 seconds)
“02 / DISCOVER” and “Find food nearby.” accompany the actual Browse Available Food grid and its distance/category controls. The rice-and-curry listing is selected. The actual detail screen shows its accepted donor connection, then the claim action changes the status to claimed. “Connect. Claim. Pick up.” becomes the final title. All records are illustrative.
Sequential interaction: browse → listing detail → claim confirmation, with adequate holds and an accelerating handoff into the final brand frame.
Audio: restrained claim confirmation. Readable title changes take priority over musical timing.

### 4. The bridge — 17.47–22.00 (4.53 seconds)
Forest stage becomes the final AaharSetu brand frame. “Bridging surplus food with community need.” holds below the name, followed by “Donate surplus. Feed your community.” No public URL or availability claim is invented.
Audio: music gently fades through the final 1.4 seconds; the logo lands with a quiet warm accent.

## Music cue guidance
Track: Happy Beats / Business Moves Vol. 12, Sascha Ende, ende.app, CC BY 4.0. Bundled cue preset estimates 109.96 BPM. Major scene changes target strong cues at 8.74 and 17.47 seconds. UI event sequencing may use 6.00 and 7.09 seconds, keeping reading holds primary. Music gain approximately 0.32; brief edge fades. Subtle audio-derived light on the hero object, without pulsing text or visualizer graphics.

## Grounding
Names and color/font tokens come from frontend/src/components/Navbar.jsx and frontend/src/index.css. The donation form, proximity filters, connections, claim and pickup behavior come from their React pages and API modules. No adoption numbers, impact totals, testimonials or unsupported speed claims are added.
