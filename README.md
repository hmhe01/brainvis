BrainVis
========

BrainVis is a lightweight, browser‑based 3D visualization toolkit for brain white‑matter tracts and cortical/subcortical structures. It uses [Babylon.js](https://www.babylonjs.com/) and WebGL to render tractography data and mesh models directly in the browser, with optional export of the resulting scenes.

This repository also includes simple utilities for converting diffusion tractography files (`.trk`) into JSON files that can be loaded on the client side.


## Features

- 3D visualization of white‑matter fiber tracts from tractography data
- Direction‑encoded color mapping for fibers and mesh vertices
- Two rendering modes for tracts: polyline and tubular meshes
- Interactive camera controls (orbit, pan, zoom) via Babylon.js
- Optional glow effects and multi‑point lighting
- Export of scenes to `.glb` or `.babylon` formats from the browser
- Simple OBJ model viewer using Vue + vue‑3d‑model


## Project Structure

Top‑level files and directories:

- `brainVis.html` – main entry point for tract visualization
- `brainObjVis.html` – Babylon‑based viewer for brain OBJ meshes
- `objViewer.html` – minimal OBJ viewer using Vue + vue‑3d‑model
- `css/brainVis.css` – basic layout and styling (full‑screen canvas + FPS overlay)
- `js/` – JavaScript source code
- `data/` – example datasets (tract JSON, OBJ meshes, tractography files)
- `dataGenerator/` – offline scripts to convert `.trk`/`.mat` to JSON
- `texture/` – example textures for materials
- `save/` – example exported scene files


### JavaScript Modules

Core visualization logic:

- `js/brainVis.js`
  - Main controller for the tract visualization page.
  - Configures file names, render mode, and model type.
  - Creates the Babylon engine and delegates scene construction to `createScene`.
  - Starts the render loop and displays FPS.
  - Optionally triggers GLB export after a short delay.

- `js/createScene.js`
  - Builds the Babylon `Scene` for tract visualization.
  - Consumes `fiberData` (loaded globally) to construct fibers:
    - `modelType = 0`: `MeshBuilder.CreateLines` (lightweight polylines).
    - `modelType = 1`: `MeshBuilder.CreateTube` (tubular meshes).
  - Supports two render modes:
    - `renderMode = 0`: vertex color mode, colors derived from local spatial direction.
    - `renderMode = 1`: multi‑material mode, fibers split into segments with separate materials.
  - Computes:
    - Center of mass of all points (for camera target).
    - Bounding box of all fibers (for light placement).
  - Adds:
    - An `ArcRotateCamera` centered on the tract bundle.
    - A set of `PointLight`s around the bounding box for even illumination.
    - Optional world axes using colored `CreateLines`.
    - A `GlowLayer` for subtle emissive highlights.
  - In material mode, reveals fiber segments over time by gradually increasing material alpha.

- `js/dataLoader.js`
  - Provides `loadFiberJSONData(filename)`.
  - Uses synchronous jQuery `$.ajax` to load a JSON file from `data/json/`.
  - Returns the `fiber` array from the JSON payload.

- `js/saveSceneToFile.js`
  - Wraps `BABYLON.GLTF2Export.GLBAsync` as `saveToGLB(filename, scene)`.
  - Triggers download of the exported `.glb` file in the browser.

- `js/brainOBJVis.js`
  - Sets up a Babylon scene to load and visualize OBJ meshes (e.g., `CC_Cingulate.obj`).
  - Adds a directional light and point lights, plus shadow generators.
  - Uses `SceneLoader.ImportMeshAsync` to load meshes from `data/`.
  - If a mesh has no vertex colors, computes per‑vertex colors based on spatial differences between vertices (direction‑encoded coloring).
  - Serializes the scene using `BABYLON.SceneSerializer.Serialize` and offers a `.babylon` download after a short delay.

Third‑party libraries (in `js/public/`):

- `babylon.js`, `babylonjs.materials.min.js`, `babylonjs.loaders.min.js`, `babylonjs.serializers.min.js`
- `jquery-3.6.0.min.js`
- `vue.js`, `vue-3d-model.umd.js`


### Data and Assets

- `data/json/`
  - `tract.json`: full tract dataset (large).
  - `tract_step_count/tract_s*_c*.json`: subsampled tract datasets for more efficient rendering.

- `data/obj/`
  - Example OBJ meshes (`AP.obj`, `CC_Cingulate.obj`, `CC_Cingulate_Tensor.obj`, etc.).

- `data/trk/`
  - `tract.trk`: raw tractography file (not needed at runtime; used only for preprocessing).
  - `sy_read_trk_dk.m`: MATLAB script for reading `.trk` files into a MATLAB struct.

- `dataGenerator/`
  - `tract.mat`: MATLAB dump of the tract struct (intermediate file).
  - `trans.py`: Python script that converts `tract.mat` into JSON:
    - Reads header information.
    - Iterates over fibers with a configurable step size.
    - Writes `tract_s{step}_c{fiber_count}.json`.

- `texture/`
  - Example texture images used in some material experiments.

- `save/`
  - Example exported GLB scenes (e.g., `tract_s10_c7928.glb`).
  - Not required for visualization.


## Usage

### Prerequisites

- A modern web browser with WebGL support (Chrome, Firefox, Edge, Safari).
- A simple static file server (recommended) to avoid cross‑origin issues when loading local JSON and OBJ files.

No server‑side components are required; all rendering happens in the browser.


### Run the Tract Visualization (`brainVis.html`)

1. Start a static file server in the project root, for example:

   ```bash
   # Python 3
   python -m http.server 8000
   ```

2. Open `http://localhost:8000/brainVis.html` in your browser.

3. By default, the page:
   - Loads `data/json/tract_step_count/tract_s10_c7928.json`.
   - Builds the 3D scene using `createScene`.
   - Starts the render loop and displays FPS in the top‑right corner.

4. If `saveToFile` is set to `1` in `js/brainVis.js`, a dialog will appear after a short delay asking whether to download the scene as a GLB file.

To use a different data file or change the visualization style, edit the configuration variables at the top of `js/brainVis.js`:

- `fileName` – base name for export files.
- `fiberData = loadFiberJSONData(...)` – path to the JSON dataset under `data/json/`.
- `renderMode` – `0` for vertex colors, `1` for multi‑material segments.
- `saveToFile` – `0` to disable automatic export prompt, `1` to enable.
- `showWorldAxes` – `1` to display world coordinate axes, `0` to hide.
- `modelType` – `0` for lines, `1` for tubes.


### Run the OBJ Visualization (`brainObjVis.html`)

1. Start the same static file server as above.
2. Open `http://localhost:8000/brainObjVis.html`.
3. The script will:
   - Load `data/CC_Cingulate.obj` (configurable in `js/brainOBJVis.js`).
   - Compute direction‑based vertex colors if none are present.
   - Offer to download the scene as a `.babylon` file after a short delay.


### Run the Vue OBJ Viewer (`objViewer.html`)

1. Start the static file server.
2. Open `http://localhost:8000/objViewer.html`.
3. The page uses `vue-3d-model` to display an OBJ file specified in the template:

   ```html
   <model-obj src="data/CC_Cingulate_Tensor.obj"></model-obj>
   ```

Edit `objViewer.html` to point to different OBJ files in `data/obj/` or your own meshes.


## Data Format

The tract JSON files under `data/json/` have the following structure:

```jsonc
{
  "header": {
    "n_count": 79277,
    "n_scalars": 2,
    "n_properties": 3
  },
  "fiber": [
    {
      "num_points": 22,
      "points": [[x, y, z], ...],
      "scalars": [[s1, s2], ...],
      "properties": [[length, FA, MD]]
    },
    ...
  ]
}
```

- `header.n_count` – number of fibers in the file.
- `header.n_scalars` – number of scalar values per point (e.g., FA, MD).
- `header.n_properties` – number of properties per fiber (e.g., length, mean FA, mean MD).
- Each `fiber` entry contains:
  - `num_points` – number of 3D points along the fiber.
  - `points` – an array of `[x, y, z]` coordinates.
  - `scalars` – per‑point scalar values (not currently used by the visualizer, but preserved).
  - `properties` – per‑fiber properties (also preserved for potential future use).


## Privacy and Repository Hygiene

If your tractography data or mesh files are derived from real subjects, you may want to keep the repository free of subject‑specific data for privacy reasons.

Recommended approach:

- Keep the **code** and **small synthetic/demo data**, but do **not** commit large or sensitive datasets.
- Document how to generate the data instead of shipping it.

### Safe to Publish (Code and Configuration)

These files are generally safe and useful to keep in the public repo:

- HTML entry points:
  - `brainVis.html`
  - `brainObjVis.html`
  - `objViewer.html`
- Source code:
  - `js/brainVis.js`
  - `js/createScene.js`
  - `js/dataLoader.js`
  - `js/saveSceneToFile.js`
  - `js/brainOBJVis.js`
  - `data/trk/sy_read_trk_dk.m` (if you are comfortable sharing the MATLAB reader)
  - `dataGenerator/trans.py`
- Static assets that are generic or non‑identifiable:
  - `css/brainVis.css`
  - `js/public/` (third‑party libraries, or replaced with CDN links)
  - Placeholder textures in `texture/` (if not derived from sensitive data)


### Consider Excluding or Replacing

You should carefully evaluate the following before publishing:

- Raw or intermediate data:
  - `data/trk/tract.trk` – raw tractography; may be subject‑specific.
  - `dataGenerator/tract.mat` – MATLAB dump of the tract struct; contains full tract data.
- Derived but still subject‑specific datasets:
  - `data/json/tract.json` – full tract dataset.
  - `data/json/tract_step_count/*.json` – subsampled datasets; still reflect the original subject.
  - `save/*.glb` – exported 3D scenes; also encode the subject’s tractography.

Recommended options:

- Remove these files from the public repository, and:
  - Provide a **small synthetic example** (e.g., a tiny JSON with a few fibers), or
  - Provide only the **data schema** and **generation instructions**, letting users create their own data.
- Add them to `.gitignore` to avoid accidental commits (see below).


### Local IDE and History Files

These are not sensitive, but are usually noise in a public repo and can be omitted:

- IDE and editor configs:
  - `.idea/`
  - `.vscode/` (except minimal, generic settings if you want to share them)
- Temporary/history files:
  - `dataGenerator/.Rhistory`
  - Any auto‑generated logs or cache files.

You can safely delete them from the repo or ignore them via `.gitignore`.


## Suggested .gitignore Entries

If you plan to publish this repository, consider adding a `.gitignore` similar to:

```gitignore
# IDE
.idea/
.vscode/

# Local history
*.Rhistory

# Raw and subject-specific data
data/trk/
dataGenerator/tract.mat
data/json/
save/
```

You can keep a **small, non‑sensitive sample** under a different path (e.g., `data/sample/`) if you want to demonstrate the visualization without sharing real data.


## License

No license has been specified yet. If you intend to open‑source this project, consider adding an explicit license file (e.g., MIT, BSD, GPL) to clarify usage permissions.

