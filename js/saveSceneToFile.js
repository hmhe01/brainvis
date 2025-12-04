function saveToGLB(filename, scene) {
    BABYLON.GLTF2Export.GLBAsync(scene, filename).then((glb) => {
        glb.downloadFiles();
    });
}