const createScene = function (engine) {
    // Creates a basic Babylon Scene object
    const scene = new BABYLON.Scene(engine);
    scene.clearColor=new BABYLON.Color3(0,0,0);
    // Creates and positions a free camera


    let center = [0, 0, 0];
    let borderBox_max = [0, 0, 0], borderBox_min = [0, 0, 0];
    let total_points = 0;
    let fibers = [];
    let max_seg = 0;
    $.each(fiberData, function (index, fiber) {
        // if(index!==300){
        //     return true;
        // }
        let num_points = fiber.num_points;
        let points = fiber.points;
        let myPath = [];
        total_points += num_points;
        $.each(points, function (i, point) {
            // if(i===0){
            //     const box = BABYLON.MeshBuilder.CreateBox("box", {width:2,height:2,depth:2}, scene);
            //     box.position = new BABYLON.Vector3(points[i][0], points[i][1], points[i][2]);
            // }
            // else if(i===points.length-1){
            //     const box = BABYLON.MeshBuilder.CreateBox("box", {width:1,height:1,depth:1}, scene);
            //     box.position = new BABYLON.Vector3(points[i][0], points[i][1], points[i][2]);
            // }
            // else {
            //     const sphere = BABYLON.MeshBuilder.CreateSphere("sphere", {diameter:0.5}, scene);
            //     sphere.position = new BABYLON.Vector3(points[i][0], points[i][1], points[i][2]);
            // }
            //
            // let tempPath = [];
            // for (let j = 0; j <= i; j++) {
            //     tempPath.push(new BABYLON.Vector3(points[j][0], points[j][1], points[j][2]))
            // }
            // myPath.push(tempPath);
            myPath.push(new BABYLON.Vector3(points[i][0], points[i][1], points[i][2]));
            center[0] += point[0];
            center[1] += point[1];
            center[2] += point[2];
            if (index === 0 && i === 0) {
                borderBox_max = [point[0], point[1], point[2]];
                borderBox_min = [point[0], point[1], point[2]];
            } else {
                borderBox_max[0] = Math.max(borderBox_max[0], point[0]);
                borderBox_max[1] = Math.max(borderBox_max[1], point[1]);
                borderBox_max[2] = Math.max(borderBox_max[2], point[2]);
                borderBox_min[0] = Math.min(borderBox_min[0], point[0]);
                borderBox_min[1] = Math.min(borderBox_min[1], point[1]);
                borderBox_min[2] = Math.min(borderBox_min[2], point[2]);
            }
        });
        let visualIndex = 1;
        let options,temp_fibers;
        if(modelType===1){
            options = {
                // path: myPath[myPath.length - 1],
                // path:myPath[visualIndex],
                path:myPath,
                radius: 0.2,
                tessellation: 6,
                //updatable: true
                //sideOrientation: BABYLON.Mesh.DOUBLESIDE
            };
            temp_fibers = BABYLON.MeshBuilder.CreateTube("fiber" + index, options, scene);
        }
        else {
            options = {
                points:myPath,
                // updatable: true
            };
            temp_fibers = BABYLON.MeshBuilder.CreateLines("lines", options);
        }

        let multiMat = new BABYLON.MultiMaterial("multi" + index, scene);
        if(renderMode===1){
            temp_fibers.subMeshes = [];
        }

        // temp_fibers.simplify([
        //     { quality: 1, distance: 50, optimizeMesh: true },
        //     { quality: 0.75, distance: 250, optimizeMesh: true },
        //     { quality: 0.5, distance: 500, optimizeMesh: true },
        //     { quality: 0.25, distance: 1000, optimizeMesh: true },
        // ]);

        var positions = temp_fibers.getVerticesData(BABYLON.VertexBuffer.PositionKind);
        if(renderMode===1){
            let indices = temp_fibers.getIndices();
            let seg = Math.ceil(Math.pow(num_points, 1 / 2));
            max_seg = Math.max(max_seg, seg);
            for (let p = 0; p < seg; p++) {
                let gap = Math.ceil(num_points / seg);
                let start = p * (gap - 1),
                    end = (p + 1) * (gap - 1) >= num_points ? num_points - 1 : (p + 1) * (gap - 1);
                let delta_x = Math.abs(points[start][0] - points[end][0]),
                    delta_y = Math.abs(points[start][1] - points[end][1]),
                    delta_z = Math.abs(points[start][2] - points[end][2]),
                    max = Math.max(delta_x, delta_y, delta_z);
                ///////////////////材质设置//////////////////////
                let mat = new BABYLON.StandardMaterial("mat_" + index + "_" + p, scene);
                mat.diffuseColor = new BABYLON.Color3(delta_x / max, delta_y / max, delta_z / max);
                mat.emissiveColor = new BABYLON.Color3(delta_x / max, delta_y / max, delta_z / max);
                mat.alpha = 0;
                //mat.freeze();
                multiMat.subMaterials.push(mat);
                //multiMat.freeze();
                let indicesGap = Math.ceil(indices.length / seg);
                let indicesStart = indicesGap * p - (indicesGap * p) % 3,
                    indicesEnd = Math.min(indicesGap * (p + 1) - (indicesGap * (p + 1)) % 3, indices.length - 1);
                console.log(num_points, positions.length / 3, indices.length, indicesStart, indicesEnd, indicesEnd - indicesStart);
                new BABYLON.SubMesh(p, 0, positions.length / 3, indicesStart, indicesEnd - indicesStart, temp_fibers);
            }
        }
        else{
            ///////////////////颜色设置//////////////////////
            let colors=[];
            let factor = positions.length / num_points;
            for(let i=0;i<points.length-1;i++){
                let delta_x = Math.abs(points[i][0]-points[i+1][0]),
                    delta_y = Math.abs(points[i][1]-points[i+1][1]),
                    delta_z = Math.abs(points[i][2]-points[i+1][2]),
                    max = Math.max(delta_x,delta_y,delta_z);
                if(i===0){
                    colors.push(delta_x/max,delta_y/max,delta_z/max,1);
                }
                for(let j=i*factor;j<(i+1)*factor;j++){
                    colors.push(delta_x/max,delta_y/max,delta_z/max,1);
                }
            }
            console.log(points.length);
            console.log(positions.length);
            console.log(colors);
            temp_fibers.setVerticesData(BABYLON.VertexBuffer.ColorKind, colors);
            ///////////////////////////////////////////////
        }

    });
    const gl = new BABYLON.GlowLayer("glow", scene);
    gl.intensity = 0.3;
    center = [center[0] / total_points, center[1] / total_points, center[2] / total_points];
    const camera = new BABYLON.ArcRotateCamera("camera", -Math.PI / 2, 0, 250, new BABYLON.Vector3(center[0], center[1], center[2]));
    // This attaches the camera to the canvas
    camera.attachControl(canvas, true);
    let lights = [];
    borderBox_min = [borderBox_min[0] - 50, borderBox_min[1] - 50, borderBox_min[2] - 50];
    borderBox_max = [borderBox_max[0] + 50, borderBox_max[1] + 50, borderBox_max[2] + 50];
    lights[0]= new BABYLON.PointLight("pointLight_0", new BABYLON.Vector3(borderBox_min[0], borderBox_min[1], borderBox_min[2]), scene);
    lights[1]= new BABYLON.PointLight("pointLight_1", new BABYLON.Vector3(borderBox_min[0], borderBox_min[1], borderBox_max[2]), scene);
    lights[2]= new BABYLON.PointLight("pointLight_2", new BABYLON.Vector3(borderBox_min[0], borderBox_max[1], borderBox_min[2]), scene);
    lights[3]= new BABYLON.PointLight("pointLight_3", new BABYLON.Vector3(borderBox_max[0], borderBox_min[1], borderBox_min[2]), scene);
    lights[4]= new BABYLON.PointLight("pointLight_4", new BABYLON.Vector3(borderBox_max[0], borderBox_min[1], borderBox_max[2]), scene);
    lights[5]= new BABYLON.PointLight("pointLight_5", new BABYLON.Vector3(borderBox_max[0], borderBox_max[1], borderBox_min[2]), scene);
    lights[6]= new BABYLON.PointLight("pointLight_6", new BABYLON.Vector3(borderBox_min[0], borderBox_max[1], borderBox_max[2]), scene);
    lights[7]= new BABYLON.PointLight("pointLight_7", new BABYLON.Vector3(borderBox_max[0], borderBox_max[1], borderBox_max[2]), scene);
    lights[8] = new BABYLON.PointLight("pointLight_8", new BABYLON.Vector3(borderBox_min[0], (borderBox_max[1] + borderBox_min[1]) / 2, (borderBox_max[2] + borderBox_min[2]) / 2), scene);
    lights[9] = new BABYLON.PointLight("pointLight_9", new BABYLON.Vector3((borderBox_min[0] + borderBox_max[0]) / 2, borderBox_min[1], (borderBox_max[2] + borderBox_min[2]) / 2), scene);
    lights[10] = new BABYLON.PointLight("pointLight_10", new BABYLON.Vector3((borderBox_min[0] + borderBox_max[0]) / 2, (borderBox_max[1] + borderBox_min[1]) / 2, borderBox_min[2]), scene);
    lights[11] = new BABYLON.PointLight("pointLight_11", new BABYLON.Vector3(borderBox_max[0], (borderBox_max[1] + borderBox_min[1]) / 2, (borderBox_max[2] + borderBox_min[2]) / 2), scene);
    lights[12] = new BABYLON.PointLight("pointLight_12", new BABYLON.Vector3((borderBox_min[0] + borderBox_max[0]) / 2, borderBox_max[1], (borderBox_max[2] + borderBox_min[2]) / 2), scene);
    lights[13] = new BABYLON.PointLight("pointLight_13", new BABYLON.Vector3((borderBox_min[0] + borderBox_max[0]) / 2, (borderBox_max[1] + borderBox_min[1]) / 2, borderBox_max[2]), scene);
    lights[14] = new BABYLON.PointLight("pointLight_14", new BABYLON.Vector3(center[0], center[1], center[2]), scene);
    for (let i = 0; i < lights.length; i++) {
        if (typeof (lights[i]) !== 'undefined') {
            lights[i].intensity = 0.1;
            // let lightSphere = BABYLON.Mesh.CreateSphere("sphere", 10, 2, scene);
            // lightSphere.position = lights[i].position;
            // lightSphere.material = new BABYLON.StandardMaterial("lightSphere_"+i, scene);
            // lightSphere.material.emissiveColor = new BABYLON.Color3(0, 0, 1);
        }
    }
    if(showWorldAxes===1){
        const x_options = {
            points: [new BABYLON.Vector3(center[0], center[1], center[2]), new BABYLON.Vector3(center[0] + 100, center[1], center[2])],
            colors: [new BABYLON.Color4(1, 0, 0, 1), new BABYLON.Color4(1, 0, 0, 1)]
        };
        const y_options = {
            points: [new BABYLON.Vector3(center[0], center[1], center[2]), new BABYLON.Vector3(center[0], center[1] + 100, center[2])],
            colors: [new BABYLON.Color4(0, 1, 0, 1), new BABYLON.Color4(0, 1, 0, 1)]
        };
        const z_options = {
            points: [new BABYLON.Vector3(center[0], center[1], center[2]), new BABYLON.Vector3(center[0], center[1], center[2] + 100)],
            colors: [new BABYLON.Color4(0, 0, 1, 1), new BABYLON.Color4(0, 0, 1, 1)]
        };
        let xAxis = BABYLON.MeshBuilder.CreateLines("lines", x_options, scene);
        let yAxis = BABYLON.MeshBuilder.CreateLines("lines", y_options, scene);
        let zAxis = BABYLON.MeshBuilder.CreateLines("lines", z_options, scene);
    }

    // let flag = 'up';
    // setInterval(function (){
    //     if(gl.intensity>=0.75) {
    //         flag = 'down';
    //     }
    //     if(gl.intensity<=0){
    //         flag = 'up';
    //     }
    //     if(flag==='up'){
    //         gl.intensity+=0.02;
    //     }
    //     if(flag==='down'){
    //         gl.intensity-=0.02
    //     }
    //
    // },100);
    if(renderMode===1){
        let step = -1, finishFlag = 0;
        let showMesh = setInterval(function () {
            step++;
            if (!finishFlag) {
                finishFlag = 1;
                $.each(fiberData, function (index, fibers) {
                    let mat = scene.getMaterialByName("mat_" + index + "_" + step);
                    if (mat !== null) {
                        mat.alpha = 1;
                        finishFlag = 0;
                    }
                });
            } else {
                clearInterval(showMesh);
            }
        }, 100);
    }


    return scene;
};

