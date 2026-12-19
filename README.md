# zephyrie.com

Michael Zephyr’s personal site. Michael is Senior Manager of Technical Marketing Engineering at NVIDIA Healthcare, where he leads developer experience for MedTech.

## Homepage

The site is static HTML and CSS with JavaScript for the theme button and interactive cortex. It has no build step. GitHub Pages serves the root `index.html` at the custom domain in `CNAME`.

- [index.html](index.html) contains the introduction, work, Project MONAI and Career sections.
- [styles.css](styles.css) defines the Graphite colors, responsive layout and typography. Antonio and Geist Mono are hosted locally with their [licenses](assets/fonts/).
- [theme.js](assets/theme.js) follows the system color scheme until a visitor chooses light or dark. It saves that choice locally when browser storage is available.
- [cortex.js](assets/cortex.js) renders the brain with WebGL 2. Drag or focus it and use the arrow keys to rotate. Press Home or click the reset button to return to the starting angle. Static images are available without JavaScript or WebGL.

## Local dev

```bash
npm install
npm run dev
```

Serves at `http://0.0.0.0:3000` so you can review on any device on your LAN.

To regenerate favicons from `mz-logo.svg`:

```bash
npm run favicons
```

## Cortex artwork

[cortex.bin](assets/cortex.bin) is a stylized adaptation of the left and right pial surfaces from Susanne Stoll and colleagues’ [OpenNeuro dataset ds006128](https://openneuro.org/datasets/ds006128/versions/1.0.11), released under [CC0](https://github.com/OpenNeuroDatasets/ds006128/blob/main/dataset_description.json). The [Brain Explorer provenance record](https://github.com/StarKnightt/brain-explorer/blob/master/public/models/brain-atlas.provenance.json) identified the original surface files. The inputs were [lh.pial.T1](https://s3.amazonaws.com/openneuro.org/ds006128/derivatives/FreeSurfer/sub-01/surf/lh.pial.T1) and [rh.pial.T1](https://s3.amazonaws.com/openneuro.org/ds006128/derivatives/FreeSurfer/sub-01/surf/rh.pial.T1).

The local mesh combines both surfaces into 115,998 triangles. It stores the vertex count, positions, normals, ambient visibility and 16-bit triangle indices. The light and dark stills in [assets/images](assets/images/) were rendered from the same mesh.

## Contact

- GitHub: [@zephyrie](https://github.com/zephyrie)
- LinkedIn: [michaeljzephyr](https://www.linkedin.com/in/michaeljzephyr/)
