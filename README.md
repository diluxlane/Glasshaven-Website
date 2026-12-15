# Glasshaven — Website

A dark, cinematic architecture and property studio site, built as a Zyberlane concept project: a
full-bleed dusk hero with the GLASSHAVEN wordmark, a studio introduction, three selected properties,
Our Services 01–04, the House Plan at 92 m² with its room-by-room table, a six-image gallery and a
contact section.

**Live:** https://glasshaven-website-zyberlane.vercel.app

![Hero](screenshot-hero.jpg)

![Our services](screenshot-services.jpg)

![House plan](screenshot-plan.jpg)

![Mobile](screenshot-mobile.jpg)

## About the build

- The design arrived as one image: three screens of a studio site by @enor.designs. No live
  original of this design exists, so the site is built from the image with the Zyberlane motion
  library, and the design's own three screens are reproduced as the page's spine: hero, Our
  Services 01–04, House Plan at 92 m².
- Static site: one page, no framework, no build step.
- GSAP 3 + ScrollTrigger with Lenis smooth scrolling, all self-hosted.
- Motion at full depth: intro screen, wordmark mask reveal, hero image settle and scroll parallax,
  per-word heading reveals that start mid-screen, clip-path image reveals, staggered service cards,
  the house-plan rows drawing their rules with the areas counting to their values, a gallery that
  reveals image by image with a lightbox, and a credits card in the footer.
- Type: Archivo, self-hosted as a variable WOFF2 with the width axis, so the display face is the
  same family at 125% width and the body at 100%.
- Responsive from 320px to 1920px, verified at ten widths with no horizontal overflow.
- Reduced motion: every reveal resolves instantly, parallax and the intro are off.

## Weight

- HTML, CSS, JS and the font: 265 KB raw, about 149 KB gzipped.
- Hero: 209 KB at 1672 px wide, 116 KB for the 900 px phone crop.
- Every image ships in two or three widths behind `srcset` and `sizes`, so a phone downloads the
  small file and a 2x screen gets the sharp one; nothing is loaded twice.
- Below-the-fold images are lazy, so the first view is the hero and the shell only.

## Credits

- Inspired by @enor.designs.
- Concept project. GLASSHAVEN is a fictional architecture and property studio; it is not a real
  practice and is not affiliated with any company of a similar name.
- Adapted by Zyberlane.
- Presented by Zyberlane.
- Imagery and the floor plan were made for this concept with AI image generation.
- Type: Archivo, distributed through Google Fonts under the SIL Open Font License.

## Structure

```
index.html              single page
404.html                not-found page
favicon.svg             site mark
assets/css/style.css    tokens, layout, motion states, responsive rules
assets/js/main.js       motion, nav, lightbox, credits card
assets/img              webp stills at slot-specific sizes
assets/fonts            Archivo variable woff2
vendor                  gsap, ScrollTrigger, lenis (self-hosted)
```
