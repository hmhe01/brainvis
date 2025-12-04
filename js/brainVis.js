let fileName = "tract_s10_c7928";
let fiberData = loadFiberJSONData("tract_step_count/tract_s10_c7928.json");
// let fiberData = loadFiberJSONData("tract.json");
let renderMode = 0; //0：顶点颜色模式；1：材质渲染模式
let saveToFile = 1; //0：不保存成文件；1：保存成文件
let showWorldAxes = 0;//0：不显示世界坐标轴；1：显示世界坐标轴
let modelType = 0;//0：线；1：管道
const canvas = document.getElementById("renderCanvas"); // Get the canvas element
const engine = new BABYLON.Engine(canvas, true); // Generate the BABYLON 3D engine
const scene = createScene(engine);

if(saveToFile===1){
    setTimeout(function () {
        if (confirm('Do you want to download that scene?')) {
            saveToGLB(fileName, scene);
        } else {
            // Do nothing!
        }
    },15000);
}


engine.runRenderLoop(function () {
    scene.render();
    let fps = engine.getFps().toFixed(2);
    document.getElementById('showFPS').innerText = "FPS: "+fps;
});
// Watch for browser/canvas resize events
window.addEventListener("resize", function () {
    engine.resize();
});