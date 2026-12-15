# Capri artwork

[Complete poses](poses/) · [Original drawings and layers](source/) · [Action stills](actions/) · [Mask images](masks/) · [Image manifest](manifest.json)

For a complete character on a transparent background, start with **poses**. For the individual drawings, textures and cutouts, open **source**. These files contain no desktop UI or gallery backgrounds.

## Original PNGs

These 69 PNGs retain their original pixel dimensions and padding. Some are intermediate drawing assets and require other layers or drawn contours to complete the pose.

| Folder | Contents |
| --- | --- |
| [Masters](source/masters/) | Nine mouth-free drawings covering the front stances, profiles, back, seats and reclines. The left recline uses the tucked fingertips. |
| [Front keys](source/front-keys/) | The three front idle key drawings, with the mouth removed |
| [Standing](source/standing/) | Ink textures, rear base and individual profile and rear shards |
| [Seated](source/seated/) | Both seat base drawings, paint layers and shared ink |
| [Reclining](source/reclining/) | The two lower-leg cutouts |
| [Perches](source/perches/) | Left and right face, eye, neck, mane, planted body, shards and registration data. Window corners and desktop icons use the same two drawings. |
| [Mouths](source/mouths/) | Eight original zigzag cutouts. Each xywh in the [registration file](source/mouths/registration.json) gives the location and size in the corresponding master, measured from the top left. These belong to the original master canvases. |

## Complete PNGs

The desktop renderer combines PNG layers with drawn contours, including parts of the legs, eyes and arms. These 41 stills were rendered directly from the 0.5.2 artwork on transparency, without an animation background or GIF conversion.

- [11 poses](poses/) cover both front angles, left and right profiles, rear, both seated poses, both reclines and both outward-facing perches.
- [10 action stills](actions/) show four pointing gestures without the bolt, the held, airborne and landing poses, and three peeks before the window crops them.
- [20 masks](masks/) include all 16 expressions plus the blank mask, ordinary blink, Many Eyes and sleeping eyes.

The pose exports use the original drawing scale and a 16-pixel transparent margin. Masks use 10 pixels per drawing unit. In [anchors.json](anchors.json), pivot is the drawing origin in PNG pixels from the upper left. Scale is pixels per desktop drawing unit. Divide distances from the pivot by scale to align different drawings. A pivot may sit outside a tightly cropped image.

[manifest.json](manifest.json) lists each PNG's dimensions, alpha channel and SHA-256 digest. The five ink textures are opaque. The other 105 images include alpha.

These are fan-made artwork assets. See the [credits and original references](../README.md#credits-and-original-references) for attribution. The code license does not cover the artwork.
