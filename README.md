# Trashy

A small AI that sorts trash from a photo. It runs entirely in the browser: pictures never leave the device.

**Try it:** https://babanymous.github.io/trashy/ · **About:** https://trashy-ai.neocities.org

## How it works

1. A trained object detector ([D-FINE nano](https://github.com/Peterande/D-FINE), Apache-2.0, fine-tuned on trash photos) finds every item in the photo, draws a box around it and names its category. It runs with [ONNX Runtime Web](https://onnxruntime.ai) on the phone's graphics chip (WebGPU) when the browser has one, otherwise on the processor (up to 4 cores). A photo takes well under a second on the graphics chip and about 1–3 seconds on the processor. Add `?gpu=0` to the address to force the processor.
2. **Trashy Live** (the camera mode) adds up before it decides, using two ideas from [Triad Arithmetic](https://trashy-ai.neocities.org/research.html). It follows each item from frame to frame and keeps a tally: the model's score for every bin, added up over about the last second. It names a bin only when that bin has an absolute majority (more than all the other bins together) with a clear enough lead even under the worst split of the frames (the Majority Theorem). Otherwise it says which two bins it is torn between ("maybe Plastic or Paper"). This keeps the bubble steady and stops it confidently naming a bin the model keeps changing its mind about.
3. If the detector can't load (for example when `index.html` is opened straight from disk), Trashy falls back to the classic method: [MobileNet v2](https://github.com/tensorflow/tfjs-models/tree/master/mobilenet) (TensorFlow.js) fingerprints each part of the photo, and the fingerprint is compared with ~8,000 stored examples.

Categories of the default model, Trashy Kage 1: the four German bins, **Plastic** (Gelbe Tonne: plastic, metal, drink cartons), **Paper** (Blaue Tonne), **Bio** (Grüne Tonne: food waste) and **Rest** (Schwarze Tonne). Glass and batteries belong in none of these bins, so Kage 1 was trained to ignore them. Trashy Hikari 2 uses the same four bins. Trashy Caracas 2 and the classic method use the older categories **Paper, Plastic, Glass, Metal, Trash**.

The app is available in English, German and Russian (picked from the browser language, or with `?lang=en|de|ru`), and can be installed on a phone from the menu.

## Files

| Path | What it is |
|---|---|
| `index.html` | The app |
| `models/trashy-kage-1/` | The default detector, Trashy Kage 1: four bins (`model.onnx`, 8 MB, and `detector.json` with the bins, their colours, confidence levels and test results). It replaces Trashy-0.1 |
| `models/trashy-hikari-2/` | A second detector, Trashy Hikari 2: the same four bins with D-FINE small (21 MB). It continues Hikari 1 with every training photo, boxes filled in for unlabelled items and smoothed weights. The most accurate model, above all for Bio and Rest. Chosen in the ⋯ menu and only downloaded when picked. It replaces Trashy Hikari 1 |
| `models/trashy-caracas-2/` | A third detector, Trashy Caracas 2: the older five categories (D-FINE small, 21 MB, about two to three times slower per photo on the processor). Chosen in the ⋯ menu and only downloaded when picked |
| `image-model.js` | Stored examples for the classic method (~3.4 MB) |
| `image-trainer.html` | Tool for training a classic model from your own photos |
| `lib/` | TensorFlow.js and MobileNet code; `lib/ort/` is ONNX Runtime Web 1.31.1: `ort.wasm.min.js` (processor) and `ort.webgpu.min.js` with the `asyncify` files (graphics chip, only loaded when the device has one) |
| `training/train-trashy-kage-1.ipynb` | Google Colab notebook that trains Trashy Kage 1: four German bins (Plastic → Gelbe Tonne, Paper → Blaue Tonne, Bio → Grüne Tonne, Rest → Schwarze Tonne), compared with Trashy-0.1 on the same photos |
| `training/train-trashy-hikari.ipynb` | Google Colab notebook that trains Trashy Hikari: the same four bins with D-FINE small (more accurate, 21 MB), more data including MRS, compared with Kage 1 on the same photos |
| `training/train-trashy-hikari-2.ipynb` | Google Colab notebook for Trashy Hikari 2: continues from Hikari 1 with every training photo, fills in boxes for unlabelled items (pseudo-labels), smoothed weights (EMA), and picks the confidence levels for the goals (90% found, 80% right bin, as few extra boxes as possible). It reports which goals were reached and compares with Hikari 1 |
| `training/train-trashy-detector.ipynb` | The older Colab notebook for the five-category detectors (Trashy-0.1, Axel, Caracas) |
| `models/mobilenet_v2_100_224/` | MobileNet weights (`model-packed.js` is used when `index.html` is opened from disk) |
| `manifest.webmanifest`, `icons/` | Lets people install Trashy on their phone (Android and iPhone) |
| `sw.js` | Offline support: saves the app and models on the phone after the first visit. It also adds the headers that let the model use several processor cores. **Run `node tools/bump-sw.mjs` before publishing**: it changes `VERSION` when a model or library file changed, or installed copies keep the old files |
| `tools/bump-sw.mjs` | Sets `VERSION` in `sw.js` from the contents of the models, libraries and fonts |
| `svg/`, `trashy-logo.svg` | Mascot and logo |
| `fonts/` | Onest and JetBrains Mono (SIL Open Font License) |
| `fx/trashy-fx.js` | Trashy's own button and slider effects, no libraries: buttons squash and bounce on springs, the main buttons get an impact (inverted flash, burst behind the button, shards, clouds, a “ドン!” word, smoke rings), and `<trashy-model-slider>` is the model slider with named stops (keyboard and screen-reader friendly). “Reduce motion” turns the effects off. The about page (hosted separately) has its own copy |
| `privacy.html`, `terms.html`, `impressum.html` | Legal pages |

## Retrain the detector

1. Open [`training/train-trashy-kage-1.ipynb` in Google Colab](https://colab.research.google.com/github/Babanymous/trashy/blob/main/training/train-trashy-kage-1.ipynb).
2. **Runtime → Change runtime type → L4 GPU** (A100 is faster), then **Runtime → Run all** (about 20 minutes for the data and 2 hours of training on an L4). With *Save to Google Drive* on, a disconnect loses nothing: run all again and training continues.
3. Cell 5 compares the new model with Trashy-0.1 on the same unseen photos. Unzip the downloaded `trashy-kage-1.zip` into `models/trashy-kage-1/`, then run `node tools/bump-sw.mjs`.

## Training data

- [TACO](http://tacodataset.org) by Pedro F. Proença, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [TrashNet](https://huggingface.co/datasets/garythung/trashnet) by Gary Thung and Mindy Yang, MIT License
- [Bower waste annotations](https://huggingface.co/datasets/BowerApp/bower-waste-annotations) by Bower, MIT License
- [dmedhi garbage image classification & detection](https://huggingface.co/datasets/dmedhi/garbage-image-classification-detection) by dmedhi, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [GARBAGE CLASSIFICATION 3](https://universe.roboflow.com/material-identification/garbage-classification-3) by Material Identification (Roboflow Universe, via [keremberke/garbage-object-detection](https://huggingface.co/datasets/keremberke/garbage-object-detection)), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [MRS Trash Detection](https://huggingface.co/datasets/alexNova/MRS-Trash-Detection) by YizheDev (first published on [ModelScope](https://www.modelscope.cn/datasets/YizheDev/trash_detection)), Apache License 2.0
- The author's own photos

The models in `models/` are stored for graphics chips: the float64 position embedding is saved as numbers, the first MaxPool has `ceil_mode` off (stride 1, so no effect) and the weights are stored as float16 (turned back into float32 when loading). On test photos this gave the same items, boxes and categories, with confidences within 0.001. The notebook exports models this way; `detector.json` says so with `"webgpu": true`.

## Accuracy

Measured on test photos the model was not trained on. "Found and right" means the item was found (box overlaps at least 50%) **and** got the right bin or category.

**Trashy Kage 1** (four bins, with its own confidence level per bin):

| Test set | Photos | Items found | Found and right bin | Wrong extra boxes per photo |
|---|---|---|---|---|
| Bower real-home photos | 358 | 85.4% | 76.6% | 0.22 |
| dmedhi test photos | 281 | 78.1% | 70.6% | 0.25 |
| Garbage Classification 3 | 800 | 75.8% | 64.9% | 0.16 |
| TrashNet (one item, plain background) | 312 | 86.2% | 83.3% | 0.11 |
| TACO (litter outdoors) | 75 | 43.6% | 32.6% | 0.33 |
| All | 1,826 | 76.3% | 67.1% | 0.18 |

Right bin per bin: Plastic 73%, Paper 64%, Bio 50%, Rest 32%. Bio and Rest are the weakest: Bio was learned mostly from photos of fresh fruit and vegetables, and Rest from fewer than 1,000 boxes; photos of real food waste and general waste are the next step. On the same 800 unseen photos (Bio items left out, Trashy-0.1's categories mapped to bins) Trashy-0.1 found 77.0% and got 64.4% into the right bin with 0.39 wrong extra boxes per photo; Kage 1 found 76.8%, got 66.7% right and drew 0.18 wrong extra boxes.

**Trashy Hikari 2** (four bins, D-FINE small, with its own confidence level per bin):

| Test set | Photos | Items found | Found and right bin | Wrong extra boxes per photo |
|---|---|---|---|---|
| Bower real-home photos | 358 | 87.0% | 74.8% | 0.21 |
| dmedhi test photos | 281 | 76.3% | 70.5% | 0.14 |
| MRS (mixed household waste) | 752 | 76.9% | 65.1% | 0.23 |
| Garbage Classification 3 | 800 | 74.6% | 70.3% | 0.07 |
| TrashNet (one item, plain background) | 312 | 87.5% | 84.0% | 0.06 |
| TACO (litter outdoors) | 75 | 45.0% | 34.9% | 0.23 |
| All | 2,578 | 76.3% | 68.3% | 0.15 |

Right bin per bin: Plastic 70%, Paper 69%, Bio 65%, Rest 63%. On the same 800 unseen photos Hikari 2 found 74.0% and got 65.4% into the right bin (Bio 58%, Rest 56%) with 0.16 wrong extra boxes per photo; Hikari 1 found 72.4% and got 62.8% right (Bio 50%, Rest 53%) with 0.18. The notebook's goals (90% found, 80% right bin) are not reached yet: many of the remaining "extra" boxes are real items that nobody labelled in the test photos.

Trashy Hikari 1 (replaced by Hikari 2, files no longer in the app): 75.0% found, 66.3% right, 0.15 wrong extra boxes per photo on all 2,578 test photos. On the same 800 unseen photos with all four bins (MRS photos included, which Kage 1 never saw in training), Kage 1 found 69.1% and got 50.9% into the right bin (Bio 10%, Rest 9%) with 0.32 wrong extra boxes per photo; Hikari 1 found 72.3% and got 62.7% right (Bio 50%, Rest 53%) with 0.18.

Trashy-0.1 (five categories, its own lower confidence level, so it finds more items but also draws more wrong boxes), as measured before: Bower 92.1% found, 76.0% right; dmedhi 89.1% / 77.6%; TrashNet 97.9% / 91.8%; TACO 55.2% / 34.1%. Its files are no longer in the app.

Trashy-Axel 1.3 (five categories, replaced by Hikari 1, files no longer in the app): Bower 83.5% found, 69.8% right; dmedhi 73.7% found, 66.0% right; about 0.1 wrong extra boxes per photo.

Trashy Caracas 2 (D-FINE small) with its own confidence levels: Bower 83.3% found, 69.4% right, 0.09 wrong extra boxes per photo; dmedhi 79.3% found, 71.1% right, 0.13 wrong extra boxes per photo. It continues Trashy Caracas 1 with about 6,000 more training photos and replaces it.

Weakest categories: Metal (61–66%) and Trash (64%). The classic method only names items it is given (no finding): 73.3% on Bower, 79.1% on dmedhi.

Trashy is an early experiment. Its suggestions can be wrong, and sorting rules depend on where you live.
