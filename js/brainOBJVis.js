const canvas = document.getElementById("renderCanvas"); // Get the canvas element
const engine = new BABYLON.Engine(canvas, true); // Generate the BABYLON 3D engine
const createScene = function () {
    // Creates a basic Babylon Scene object
    const scene = new BABYLON.Scene(engine);
    // Creates and positions a free camera
    const camera = new BABYLON.ArcRotateCamera("camera", -Math.PI / 2, Math.PI / 2.5, 15, new BABYLON.Vector3(0, 0, 0));
    // Targets the camera to scene origin
   camera.setTarget(new BABYLON.Vector3(142,142,30));
    // This attaches the camera to the canvas
    camera.attachControl(canvas, true);
    //Creates a light, aiming 0,1,0 - to the sky
    var light = new BABYLON.DirectionalLight("light", new BABYLON.Vector3(1, -1, -1), scene);
    light.position = new BABYLON.Vector3(10, 150, 10);
    light.intensity = 1.5;
    // let lightSphere = BABYLON.Mesh.CreateSphere("sphere", 10, 2, scene);
    // lightSphere.position = light.position;
    // lightSphere.material = new BABYLON.StandardMaterial("light", scene);
    // lightSphere.material.emissiveColor = new BABYLON.Color3(1, 1, 0);

    const light2 = new BABYLON.PointLight("pointLight", new BABYLON.Vector3(200, 200, -10), scene);
    light2.intensity = 0.5;
    // let lightSphere2 = BABYLON.Mesh.CreateSphere("sphere", 10, 2, scene);
    // lightSphere2.position = light2.position;
    // lightSphere2.material = new BABYLON.StandardMaterial("light2", scene);
    // lightSphere2.material.emissiveColor = new BABYLON.Color3(1, 0, 0);

    const light3 = new BABYLON.PointLight("pointLight", new BABYLON.Vector3(200, 100, -10), scene);
    light3.intensity = 0.5;
    // let lightSphere3 = BABYLON.Mesh.CreateSphere("sphere", 10, 2, scene);
    // lightSphere3.position = light3.position;
    // lightSphere3.material = new BABYLON.StandardMaterial("light3", scene);
    // lightSphere3.material.emissiveColor = new BABYLON.Color3(0, 0, 1);

    const shadowGenerator = new BABYLON.ShadowGenerator(1024, light);
    const shadowGenerator2 = new BABYLON.ShadowGenerator(1024, light2);


    // var torus = BABYLON.MeshBuilder.CreateBox("box", {});
    // torus.position = new BABYLON.Vector3(0,0,0);


    BABYLON.SceneLoader.ImportMeshAsync('','data/', 'CC_Cingulate.obj', scene).then((result)=>{
        console.log(result);
        const myMaterial = new BABYLON.StandardMaterial("myMaterial", scene);
        myMaterial.diffuseColor = new BABYLON.Color3(1, 1, 1);
        // myMaterial.specularColor = new BABYLON.Color3(0.5, 0.6, 0.87);
        myMaterial.emissiveColor = new BABYLON.Color3(1, 1, 1);
        // myMaterial.ambientColor = new BABYLON.Color3(0.23, 0.98, 0.53);
        // myMaterial.diffuseTexture = new BABYLON.Texture("texture/2.jpg", scene);
        // myMaterial.specularTexture = new BABYLON.Texture("texture/2.jpg", scene);
        // myMaterial.emissiveTexture = new BABYLON.Texture("texture/2.jpg", scene);
        // myMaterial.ambientTexture = new BABYLON.Texture("texture/2.jpg", scene);
        // myMaterial.bumpTexture = new BABYLON.Texture("texture/2.jpg", scene);
        let center={x:0,y:0,z:0};
        //torus.material = myMaterial;
        $.each(result.meshes,function (index,mesh) {
          // mesh.material = myMaterial;
         //   shadowGenerator.addShadowCaster(mesh, true);
         //   shadowGenerator2.addShadowCaster(mesh, true);
          //  mesh.receiveShadows = true;
            var positions = mesh.getVerticesData(BABYLON.VertexBuffer.PositionKind);
            var colors = mesh.getVerticesData(BABYLON.VertexBuffer.ColorKind);
            let segmentation = 20;
            let seg = Math.ceil((positions.length/3)/segmentation);
            if(!colors) {
                colors = [];
                for(var p = 0; p < positions.length / 3; p++) {
                    if(p===0){
                        colors.push(1, 1, 1, 0.1);
                    }
                    else {
                        let last,current;
                        if(p%seg!==0){
                            last = Math.floor(p/seg)*seg;
                            current = Math.min(Math.ceil(p/seg)*seg,positions.length/3-1);
                        }
                        else {
                            if(p===positions.length / 3-1){
                                last = Math.floor(p/seg)*seg;
                            }
                            else{
                                last = p-seg;
                            }
                            current = p;
                        }
                        let lastVertexPosition = {
                            x:positions[last*3],
                            y:positions[last*3+1],
                            z:positions[last*3+2]
                        };
                        let currentVertexPosition = {
                            x:positions[current*3],
                            y:positions[current*3+1],
                            z:positions[current*3+2]
                        };
                        let r = Math.abs(currentVertexPosition.x - lastVertexPosition.x),
                            b = Math.abs(currentVertexPosition.y - lastVertexPosition.y),
                            g = Math.abs(currentVertexPosition.z - lastVertexPosition.z),
                            max = Math.max(r,g,b);
                        r = r/max;
                        g = g/max;
                        b = b/max;
                        if(isNaN(r)||isNaN(g)||isNaN(b)){
                            console.log(r,g,b);
                        }
                        colors.push(r, g, b, 0.1);
                    }

                }
            }

            mesh.setVerticesData(BABYLON.VertexBuffer.ColorKind, colors);
          //  console.log(positions);
            console.log(colors);
            // let matrix = BABYLON.Space.WORLD;
            // let meshWorldPosition = BABYLON.Vector3.TransformCoordinates(mesh.position, matrix);
            // center.x += meshWorldPosition.x;
            // center.y += meshWorldPosition.y;
            // center.z += meshWorldPosition.z;
        });
        // center.x /= result.meshes.length;
        // center.y /= result.meshes.length;
        // center.z /= result.meshes.length;
        // console.log(center);
        // camera.setTarget(new BABYLON.Vector3(center.x,center.y,center.z));
    });

    return scene;
};

var objectUrl;
function doDownload(filename, scene) {
    if(objectUrl) {
        window.URL.revokeObjectURL(objectUrl);
    }

    var serializedScene = BABYLON.SceneSerializer.Serialize(scene);

    var strMesh = JSON.stringify(serializedScene);

    if (filename.toLowerCase().lastIndexOf(".babylon") !== filename.length - 8 || filename.length < 9){
        filename += ".babylon";
    }

    var blob = new Blob ( [ strMesh ], { type : "octet/stream" } );

    // turn blob into an object URL; saved as a member, so can be cleaned out later
    objectUrl = (window.webkitURL || window.URL).createObjectURL(blob);

    var link = window.document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    var click = document.createEvent("MouseEvents");
    click.initEvent("click", true, false);
    link.dispatchEvent(click);
}
const scene = createScene();


// here is the serialized scene

setTimeout(function () {
    var serializedScene = BABYLON.SceneSerializer.Serialize(scene);
    var strScene = JSON.stringify(serializedScene);
    console.log(strScene);
    if (confirm('Do you want to download that scene?')) {
        doDownload('scene', scene);
    } else {
        // Do nothing!
    }
},10000);

engine.runRenderLoop(function () {
    scene.render();
});
// Watch for browser/canvas resize events
window.addEventListener("resize", function () {
    engine.resize();
});