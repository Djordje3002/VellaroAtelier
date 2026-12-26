<p align="center"><img src="mark.svg" width="64" alt="Vellaro monogram"></p>

<h1 align="center">Vellaro Atelier</h1>

<p align="center">Choose an evening jacket, scroll to separate its panels and finish the look with a monogram.</p>

<p align="center"><a href="https://djordje3002.github.io/VellaroAtelier/"><strong>Enter the atelier ↗</strong></a> &nbsp; · &nbsp; Canvas 2D · JavaScript · Scroll animation</p>

<a href="https://djordje3002.github.io/VellaroAtelier/"><img src="nocturne-look.webp" width="24%" alt="Nocturne beside the lake"> <img src="luce-look.webp" width="24%" alt="Luce in amber light"> <img src="selva-look.webp" width="24%" alt="Selva on a mountain terrace"> <img src="rosso-look.webp" width="24%" alt="Rosso at sunset"></a>

<a href="https://djordje3002.github.io/VellaroAtelier/#craft">See the construction</a> &nbsp; · &nbsp; <a href="https://djordje3002.github.io/VellaroAtelier/#lookbook">Lookbook</a>

## Follow a seam

Pause halfway through the construction sequence. Each jacket separates into seven pieces. The two edges of a seam follow the same path in opposite directions, so the panels meet cleanly when you reverse the scroll.

Vellaro is an interactive tailoring portfolio for a fictional Italian menswear house. A jacket hangs over a moonlit lake. Scroll down and the sleeves drift away, the jacket fronts separate and the shirt rises between the lapels. Keep scrolling to see the cloth up close and add a personal monogram.

## Four ways to dress for the evening

| Nocturne | Luce | Selva | Rosso |
| :---: | :---: | :---: | :---: |
| <img src="nocturne.webp" width="195" alt="Navy double-breasted jacket"> | <img src="luce.webp" width="195" alt="Ivory dinner jacket"> | <img src="selva.webp" width="195" alt="Forest-green three-piece suit"> | <img src="rosso.webp" width="195" alt="Burgundy evening jacket"> |
| Midnight pinstripe | Ivory wool and silk | Forest herringbone | Bordeaux barathea |
| Double-breasted | Shawl collar | Matching waistcoat | Satin peak lapels |

## Try it

- **Switch suits** with a horizontal drag or swipe, the arrow keys, the circular controls or a fabric swatch. You can switch in the middle of the scroll sequence.
- **Inspect the construction** by pausing at [The craft](https://djordje3002.github.io/VellaroAtelier/#craft), then scroll backwards to reassemble the suit.
- **Compare lapels** at the [close-up](https://djordje3002.github.io/VellaroAtelier/#lapel). Each jacket follows a separate outline.
- **Personalise the jacket** with up to three Latin initials and one of four thread colors in the [monogram studio](https://djordje3002.github.io/VellaroAtelier/#signature).
- **View the fit** by opening an editorial portrait from the lookbook. Use the arrows inside the dialog to compare outfits and Escape to close.
- **Save a fitting plan** as a text file with the selected suit, monogram and preferred appointment time.

This is a portfolio demo. No reservation is made. Preferences remain in memory until the page is reloaded, unless the visitor explicitly downloads their notes.

## Behind the motion

The site runs on HTML, CSS, JavaScript and the Canvas 2D API. It uses no framework, animation library, external font service or build step.

1. **Pattern cutting** — [cut.js](cut.js) traces each garment in a shared 560 × 700 coordinate system. Four independent sets of seam paths divide the jackets into seven movable pieces each. Adjacent pieces use the same seam in opposite directions. These are visual masks, not sewing patterns.
2. **Scroll choreography** — [atelier.js](atelier.js) maps progress through a sticky section to the position of the camera, the separation of the panels and the visibility of each chapter. The camera targets each suit’s own breast pocket for the monogram.
3. **Suit changes** — Continuous drag position and release velocity control the switch between neighboring looks. The last and first designs are adjacent. Buttons and swatches use the same state.
4. **Responsive rendering** — The canvas accounts for device pixel ratio and caps its longest dimension. The mobile layout places captions beneath the jacket. Reduced motion preferences replace continuous camera movement with distinct chapter views.

## Local development

Clone the repository and open `index.html`, or run a static server.

```sh
git clone https://github.com/Djordje3002/VellaroAtelier.git
cd VellaroAtelier
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000/) in a modern browser.

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Chapter anchors, stage, navigation, gallery and dialog |
| [atelier.css](atelier.css) | Cinematic lighting, layout, responsive controls and typography |
| [atelier.js](atelier.js) | Suit metadata, gestures, camera, embroidery, gallery and fitting notes |
| [cut.js](cut.js) | Seam coordinates, clipping paths, panel transforms and stitch guides |
| [mark.svg](mark.svg) | Original Vellaro mark and browser icon |
| WebP artwork | Four isolated suits, four editorial portraits and a lake backdrop |

### Making changes

Edit the suit records in `atelier.js` to change a description, palette or embroidery location. Each identifier maps to a transparent jacket and a companion portrait with the `-look.webp` suffix. Replacing a jacket requires checking its seam coordinates in `cut.js`. Test each suit at full size, fully separated and in both detail views.

GitHub Pages serves the root of `main`. All runtime assets use relative URLs. Update the project links and social preview URL when publishing a fork.

### Credits

Designed for [Djordje3002](https://github.com/Djordje3002). The garments, editorial models and environment are AI-generated concept imagery. Manrope is self-hosted under the [SIL Open Font License](Manrope-LICENSE.txt).

[Enter the atelier ↗](https://djordje3002.github.io/VellaroAtelier/) · [More interactive projects](https://github.com/Djordje3002#03--creative-development--3d)
