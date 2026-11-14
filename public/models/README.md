# 3D models

All four models are from [Poly Haven](https://polyhaven.com) and are licensed
**CC0** (public domain): free to use, modify and ship, no credit required. They
are credited here anyway.

| File | Source asset | Author(s) | Triangles |
|---|---|---|---|
| `desk.glb` | [Metal Office Desk](https://polyhaven.com/a/metal_office_desk) | Ulan Cabanilla | 4,722 |
| `lamp.glb` | [Desk Lamp Arm 01](https://polyhaven.com/a/desk_lamp_arm_01) | Kuutti Siitonen, Yann Kervran | 10,121 |
| `plant.glb` | [Potted Plant 04](https://polyhaven.com/a/potted_plant_04) | James Ray Cock | 8,730 |
| `chair.glb` | [Mid Century Lounge Chair](https://polyhaven.com/a/mid_century_lounge_chair) | Kuutti Siitonen | 5,752 |

## How they were prepared

Each was downloaded as the 1k glTF and run through
[glTF-Transform](https://gltf-transform.dev):

```bash
gltf-transform optimize <asset>_1k.gltf <name>.glb \
  --texture-compress webp --texture-size 1024 --compress meshopt
```

The lamp was then simplified to half its triangles
(`gltf-transform simplify --ratio 0.5 --error 0.002`) to keep the whole scene
under the 40k-triangle budget in `docs/DESIGN.md` §13.4. Together the four files
are about 1.4 MB, down from 8.7 MB.

The monitor, keyboard, books, boxing gloves and sorting bars are not models:
they are built in code under `components/entrance/scene/`.
