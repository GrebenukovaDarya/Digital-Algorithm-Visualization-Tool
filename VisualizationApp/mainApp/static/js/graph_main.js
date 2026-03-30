const section_id = 2;
let algorithm_id = 5;

let algorithmName = getAlgorithm(document.getElementById('selectAlgorithm'));

let data;
let circles = [];
let links = [];

let currentEdge = 0;
let compArr = [];
let answer = 0;
// let state = 'notFinished';

let dist = [];
let used = [];

let state = "ok"

let speed = document.getElementById('selectSpeed').value;

// document.getElementById('clearBtn').addEventListener("click", () => {
//     data = [];
//     visualiseGraph();
// });

document.getElementById('selectAlgorithm').addEventListener("change", function(){
    algorithmName = this.value;
    if (algorithmName == "Kruskal"){
        algorithm_id = 5;
    } else {
        algorithm_id = 4;
    }
    disableControls();
  });


createTable(document.getElementById('selectSize').value);

document.getElementById('btn').addEventListener("click", () => {

    if (state==="error"){
        return;
    }

    data = getData();

    clearAnswerField()

    visualiseGraph();

    enableControls();

    answer = 0;
    currentEdge = 0;

    if (algorithmName == "Prim") {
        dist = Array.from({ length: data.length}, () => Infinity);
        dist[0] = 0;
        used = Array.from({ length: data.length}, () => false);
    }
    else {
        compArr = [];
    }

    
  });

  document.getElementById('selectSize').addEventListener('input', function() {
    // console.log("check size change");
    let size = getSize(this);

    console.log("size changing:", size);

    if (!validateIsNumber(size)) {
        console.log("not a number");
        displayErrors("Размерность должна быть целым числом");
        return;
    }
    else if (!validateRange(size, 3, 20)) {
        console.log("wrong size");
        displayErrors("Рекомендуемая размерность матрицы от 3 до 20");
        return;
    } else {
        console.log("everythings ok");
        removeError();
        createTable(size);
    }

    

});

document.getElementById('selectSpeed').addEventListener('input', function() {
    speed = getSpeed(this);
    // console.log("check speed change:", speed);
});

document.getElementById('selectAlgorithm').addEventListener("change", function(){
    algorithmName = getAlgorithm(this);

    displayManageButtons('remove');

    console.log(algorithmName);
});

document.getElementById("play").addEventListener("click", () => {

    if (algorithmName == "Kruskal") {
        Kruskal(compArr, currentEdge, answer);
    }
    else {
        Prim(dist, used, answer, currentEdge);
    }
   // 
   
});

document.getElementById("nextStep").addEventListener("click", () => {
    // KruskalStep();
    PrimStep();
});

document.getElementById("generate").addEventListener("click", () => {
    const form = document.getElementById('generator-wrapper');
  
    form.classList.toggle('hidden');
  });

function displayManageButtons(state){
    const manageButtons = document.getElementById('manage-wrapper');
    if (state === 'remove'){
      manageButtons.classList.remove('visible');
      manageButtons.classList.add('hidden');
    } else if (state == 'display') {
      manageButtons.classList.add('visible');
      manageButtons.classList.remove('hidden');
    }
}

// ----------------------------------------

function visualiseGraph () {

    displayManageButtons('display');

    document.getElementById('clearBtn').addEventListener("click", () => {
        clear();
        clearAnswerField()
    });

    for (let i=0; i < data.length; i++) {
        compArr[i] = i;
    }


    // console.log(data.length);


    visualization.innerHTML = '';
  
    // data = dataString.split(',').map(Number);
    //console.log(data);

    SVGwidth = 500;
    SVGheight = 600;

    
  
    //data = [[0, 5, 6], [1, 0, 0], [1, 0, 0]];

    //data = generateData(3);

    // console.log(data);
  
    n = data.length;
    circleRadius = 20; // (SVGwidth / data.length - 2 * elementPadding) / 2;
  
    const svg = d3.select('#visualization')
      .append('svg')
      .attr('width', SVGwidth)
      .attr('height', SVGheight);


    const linksGroup = svg.append("g").attr("class", "links");    
    const circlesGroup = svg.append("g").attr("class", "circles");


    // circles = [];
    // links = [];

    for (num = 0; num < n; num++){

        const newElement = {
            id: num,
            x: Math.random() * (SVGwidth - 2 * circleRadius) + circleRadius,
            y: Math.random() * (SVGheight - 2 * circleRadius) + circleRadius,
            label: 'el ${nextId++}',
            name: String.fromCharCode(num + 65)
        };
        
        circles.push(newElement);
    }


    function updateCircles() {
        
        const circleGroups = circlesGroup.selectAll("g").data(circles, d => d.id);
        
        const newCircleGroups = circleGroups.enter()
            .append("g")
            .attr("group-id", d => d.id)
            .attr("class", "node-group")
            .attr("transform", d => `translate(${d.x},${d.y})`)
            .call(d3.drag()
                .on("start", dragStart)
                .on("drag", dragged)
                .on("end", dragEnd));
        
        newCircleGroups.append("circle")
            .attr("r", circleRadius)
            .attr("class", "element")
            .attr("id", d => d.id)
        
        newCircleGroups.append("text")
            .attr("class", "element-text")
            .text(d => d.name);

        // circleGroups
        //     .attr("transform", d => 'translate(${d.x},${d.y})');
    
        circleGroups.exit().remove();
        
         updateLinks();
    }


function dragged(event, d) {
   
    d.x = Math.min(SVGwidth - circleRadius, Math.max(circleRadius, event.x));
    d.y = Math.min(SVGheight - circleRadius, Math.max(circleRadius, event.y));
    
    d3.select(this).attr("transform", `translate(${d.x},${d.y})`);
    
    updateLinks();
}

function dragStart(event, d) {

    // TODO

    // d3.select(this).select("circle")
    //     .attr("stroke", "#ff6b6b")
    //     .attr("stroke-width", 3);
}

function dragEnd(event, d) {
    
    // TODO

    // d3.select(this).select("circle")
    //     .attr("stroke", "#333")
    //     .attr("stroke-width", 2);
}

function getCircleX(id) {
    const circle = circles.find(c => c.id === id);
    return circle ? circle.x : 0;
}

function getCircleY(id) {
    const circle = circles.find(c => c.id === id);
    return circle ? circle.y : 0;
}

//-----------------------------------------------------------------------------------

for (i = 0; i < n; i++){
    for(j = i + 1; j < data[i].length; j++){

        if (data[i][j]==0)
            continue;

        // console.log("check: ", String.fromCharCode(i), "-", String.fromCharCode(j));

        const newLink = {
            id: i + "-" + j,
            source: i,
            target: j,
            weight: data[i][j],
            comp: 0,
            minDistTo: Infinity,
        };
        links.push(newLink);
        
    }
}

updateCircles();
updateLinks();

function updateLinks() {

    const linkGroups = linksGroup.selectAll("g").data(links, d => d.id);
    
    const newGroups  = linkGroups.enter()
        .append("g")
        .attr("class", "link-group")
        .attr("group-id", d => d.id)
    
    newGroups.append("line")
        .attr("class", "line")
        .attr("x1", d => getCircleX(d.source))
        .attr("y1", d => getCircleY(d.source))
        .attr("x2", d => getCircleX(d.target))
        .attr("y2", d => getCircleY(d.target))
        .attr("id", d => d.id);
        
    newGroups.append("text")
        .attr("class", "line-text")   
        .text(d => d.weight);
        

    linkGroups.select("line")
        .attr("x1", d => getCircleX(d.source))
        .attr("y1", d => getCircleY(d.source))
        .attr("x2", d => getCircleX(d.target))
        .attr("y2", d => getCircleY(d.target));


    linkGroups.each(function(d) {
        const group = d3.select(this);
        const sourceX = getCircleX(d.source);
        const sourceY = getCircleY(d.source);
        const targetX = getCircleX(d.target);
        const targetY = getCircleY(d.target);
        
        const midX = (sourceX + targetX) / 2;
        const midY = (sourceY + targetY) / 2;
        
        group.select(".line-text")
            .attr("x", midX)
            .attr("y", midY);
        
    });
        
    linkGroups.exit().remove();

}
    function clear() {
        circles = [];
        links = [];
        updateCircles();
        updateLinks()
        // updateInfo();
    }

}
  

// ------------------------------------------------


function createTable(size) {
    let html = '<table id="dataInputTable">';
    
    for (let i = 0; i < size; i++) {
        html += '<tr>';
        for (let j = 0; j < size; j++) {
            // html += `<td><input type="text" id="${i}-${j}" placeholder="0"></td>`;
            html += `<td id="${i}-${j}"><span contenteditable="true">0</span></td>`;
        }
        html += '</tr>';
    }
    
    html += '</table>';
    document.getElementById('tableContainer').innerHTML = html;
}

function getData() {
    const table = document.getElementById('dataInputTable');
    // console.log(table);

    const data = [];
    
    for (let i = 0; i < table.rows.length; i++) {
        const row = [];
        for (let j = 0; j < table.rows.length; j++) {

            const cell = table.rows[i].cells[j];
            const value = cell.textContent.trim();
            // console.log('cellValue:', value);

            const number = parseFloat(value);
            row.push(isNaN(number) ? value : number);
            // console.log('number: ', number);

        }
        data.push(row);
    }
    
    return data;
}

function getSpeed(inputField) {
    return parseInt(inputField.value);
}

function getSize(inputField){
    return parseInt(inputField.value);
}

function getAlgorithm(inputField){
    return inputField.value;
}

changeTracking('dataInputTable', (change) => {  
});


function changeTracking(){
    const table = document.getElementById('dataInputTable');

    table.addEventListener('input', function(event) {
        const cell = event.target;

        //console.log(cell);
        
        const newValue = cell.textContent.trim();
        const row = cell.parentElement.parentElement.rowIndex;
        const col = cell.parentElement.cellIndex;
            
        // console.log(`cell [${row}, ${col}] edited:`, newValue);
        
        const newCell = table.rows[col].cells[row];
        newCell.querySelector('span').textContent = newValue;
        
        // if (onChange) {
        //     onChange({
        //         row: row,
        //         col: col,
        //         value: newValue,
        //         cell: cell,
        //         table: table
        //     });
        // }
        
    });
}

function clearAnswerField() {
    document.getElementById("answerField").textContent = "";
    document.getElementById("compField").textContent = "";
}

function printAnswer(ans) {
    document.getElementById("answerField").textContent = ans;
}

function printNodes(node) {
    
    const f = document.getElementById("compField");
    const newChar = String.fromCharCode(node + 65);

    if ((f.textContent).includes(newChar) ) {
        return;
    }
    else {
        f.textContent = f.textContent + " " + newChar;
    }
}

// =-----------------------------------------------------

document.getElementById("grafGenerator").addEventListener('submit', generate);

function generate(event) {
    event.preventDefault();

    console.log("generate");
  
    const form = event.target;
    const formData = new FormData(form);
    const d = Object.fromEntries(formData.entries());
  
    const nodesNum = d.nodesNum;
    if (nodesNum >= 20) {
      alert("warning");
      return;
    } else if( nodesNum < 2) {
      alert("warning");
      return;
    }

    document.getElementById('selectSize').value = nodesNum;
    createTable(nodesNum);
    changeTracking();
    
    //console.log('nodesnum:', nodesNum);
    data = generateData(nodesNum);

    const table = document.getElementById('dataInputTable');

    for (let i = 0; i < nodesNum; i++) {
        //const row = [];
        for (let j = 0; j < i; j++) {

           // console.log("CHECK", table.rows[i].cells[j]);
            table.rows[i].cells[j].querySelector('span').textContent = data[i][j];
            table.rows[j].cells[i].querySelector('span').textContent = data[i][j];

        }
        //data.push(row);
    }

}

function generateData(nodesNum){
    
    const data = [];
    let max = 100;
    let min = 1;

    for (let i = 0; i < nodesNum; i++){
        data.push(Array.from({ length: nodesNum}, () => 0));
    }

    for (let i = 1; i < nodesNum; i++) {
        
        const r = Math.floor(Math.random() * i);
        let value = Math.floor(Math.random() * (max - min + 1)) + min;

        data[i][r] = value;
        data[r][i] = value;
    }

    for (let i = 0; i < nodesNum; i++) {

        let eNum = Math.floor(Math.random() * Math.ceil(nodesNum/2));

        // console.log("eNUM", eNum);

        for (let j = 0; j < eNum; j++) {

            let value = Math.floor(Math.random() * (max - min + 1)) + min;

            let node = Math.floor(Math.random() * nodesNum);
            node = node==i ? i - 1 : node;
            
            data[i][j] = value;
            data[j][i] = value;
        }
    }

    // console.log(data);

    return data;
}
// ------------------------------

async function Prim(distance, usedNodes, ans, currentEdge) {

    selectEl(0);

    for (let i=currentEdge; i<data.length; i++) {
        let minDist = Infinity;
        let u;

        for (let j=0; j<data.length; j++) {

            if(!usedNodes[j] && distance[j] < minDist) {
                minDist = distance[j];
                u = j;
            }
        }

        ans += minDist;
        usedNodes[u] = true;

        if(i!=0)
            await checkEdge(Math.min(circles[u].minDistTo, u), Math.max(circles[u].minDistTo, u) );
        // selectEl(u);;
        // selectEdge(u, circles[u].minDistTo);
        // selectEdge(circles[u].minDistTo, u);

        printNodes(u);

        for (let v=0; v<data.length; v++) {
            if (data[u][v]==0)
                continue;
            if (distance[v] > data[u][v]){
                distance[v] = data[u][v];
                circles[v].minDistTo = u;
            }
        }
        //console.log("dist:", dist);
    }

    printAnswer(ans);
    endAlg();
    return ans;
}

async function PrimStep() {

    disableControls();

    if (currentEdge<data.length){
        let minDist = Infinity;
        let u;

        for (let j=0; j<data.length; j++) {

            if(!used[j] && dist[j] < minDist) {
                minDist = dist[j];
                u = j;
            }
        }

        answer += minDist;
        used[u] = true;

        if(currentEdge!=0)
            await checkEdge(Math.min(circles[u].minDistTo, u), Math.max(circles[u].minDistTo, u) );
        // selectEl(u);;
        // selectEdge(u, circles[u].minDistTo);
        // selectEdge(circles[u].minDistTo, u);

        printNodes(u);

        for (let v=0; v<data.length; v++) {
            if (data[u][v]==0)
                continue;
            if (dist[v] > data[u][v]){
                dist[v] = data[u][v];
                circles[v].minDistTo = u;
            }
        }

        currentEdge++;
    }
    else {
        printAnswer(answer);
        endAlg();
    }

    enableControls();
    
}

async function Kruskal( comp, curIndex, ans) {

    links.sort((a, b) => a.weight - b.weight);

    // for (let i=0; i < data.length; i++) {
    //     comp[i] = i;
    // }

    for (let i=curIndex; i < links.length; i++){

        if (comp[links[i].source] != comp[links[i].target]) {

            await checkEdge(links[i].source, links[i].target);

            ans += links[i].weight;

            let a = comp[links[i].source];
            let b = comp[links[i].target];

            for (let j=0; j < data.length; j++){
                if(comp[j] == b)
                    comp[j] = a;
            }

            printNodes(links[i].source);
            printNodes(links[i].target);
        }
        else {
            await incorrectEdge(links[i].source, links[i].target);
        }
    }

    printAnswer(ans);
    endAlg();
    return ans;
}

async function KruskalStep() {

    links.sort((a, b) => a.weight - b.weight);

    disableControls();

    let a = compArr[0];
    // let f = false;
    // for (let i=0; i<compArr.length; i++){
    //     if (compArr[i]!=a) {
    //         f = true;
    //         break;
    //     }
    // }

    if(currentEdge < links.length) {
        if (compArr[links[currentEdge].source] != compArr[links[currentEdge].target]) {

            await checkEdge(links[currentEdge].source, links[currentEdge].target);

            answer += links[currentEdge].weight;

            let a = compArr[links[currentEdge].source];
            let b = compArr[links[currentEdge].target];

            for (let j=0; j < data.length; j++){
                if(compArr[j] == b)
                    compArr[j] = a;
            }

            printNodes(links[currentEdge].source);
            printNodes(links[currentEdge].target);
        }
        else {
            await incorrectEdge(links[currentEdge].source, links[currentEdge].target);
        }
    } else {
        printAnswer(answer);
        endAlg();
    }
    currentEdge++;
    
    enableControls();
}

// ----------------------------

function checkEdge(index1, index2) {
    return new Promise((resolve, reject) => {
        const element1 = d3.select(`[group-id="${index1}"]`);
        const element2 = d3.select(`[group-id="${index2}"]`);
        const element3 = d3.select(`[group-id="${index1}-${index2}"]`);

        const circle1 = element1.select('circle');
        const circle2 = element2.select('circle');
        const edge = element3.select('line');


        if (circle1.size() === 0 || circle2.size() === 0) {
            reject();
            return;
        }

        const elRad = parseFloat(circle1.attr('r'));

        circle1.classed('selectedElement', true);
        circle2.classed('selectedElement', true);

        if (edge.size() > 0) {
            edge.classed('selectedLine', true);
        }

        circle1.transition()
            .duration(speed/2)
            .attr('r', elRad * 1.3)
            .attr('stroke-width', 4);
        
        circle2.transition()
            .duration(speed/2)
            .attr('r', elRad * 1.3)
            .attr('stroke-width', 4)
            .on('end', () => {
                setTimeout(() => {
                            circle1.transition()
                                .duration(speed/2)
                                .attr('r', elRad)
                                .attr('stroke-width', 3);
                            
                            circle2.transition()
                                .duration(speed/2)
                                .attr('r', elRad)
                                .attr('stroke-width', 3)
                                .on('end', () => {
                                    resolve();
                                });

                        }, speed/2);
            });
    });
  }

function selectEdge(index1, index2) {

    console.log(`[group-id="${index1}-${index2}"]`);
    const element3 = d3.select(`[group-id="${index1}-${index2}"]`);
    const edge = element3.select('line');
    edge.classed('selectedLine', true);
}

function selectEl(index1){
    const element1 = d3.select(`[group-id="${index1}"]`);
    const circle1 = element1.select('circle');
    circle1.classed('selectedElement', true);
}


function incorrectEdge (index1, index2) {

    return new Promise((resolve, reject) => {
        const element1 = d3.select(`[group-id="${index1}"]`);
        const element2 = d3.select(`[group-id="${index2}"]`);
        const element3 = d3.select(`[group-id="${index1}-${index2}"]`);

        const circle1 = element1.select('circle');
        const circle2 = element2.select('circle');
        const edge = element3.select('line');


        if (circle1.size() === 0 || circle2.size() === 0) {
            reject();
            return;
        }

        const elRad = parseFloat(circle1.attr('r'));

        circle1.classed('incorrectElement', true);
        circle2.classed('incorrectElement', true);

        if (edge.size() > 0) {
            edge.classed('incorrectLine', true);
        }

        circle1.transition()
            .duration(speed/2)
            .attr('r', elRad * 1.3)
            .attr('stroke-width', 4);
        
        circle2.transition()
            .duration(speed/2)
            .attr('r', elRad * 1.3)
            .attr('stroke-width', 4)
            .on('end', () => {
                setTimeout(() => {
                            circle1.transition()
                                .duration(speed/2)
                                .attr('r', elRad)
                                .attr('stroke-width', 3);
                            
                            circle2.transition()
                                .duration(speed/2)
                                .attr('r', elRad)
                                .attr('stroke-width', 3)
                                .on('end', () => {
                                    circle1.classed('incorrectElement', false);
                                    circle2.classed('incorrectElement', false);
                                    edge.classed('incorrectLine', false);
                                    resolve();
                                });

                        }, speed/2);
            });
    });
}

// ----------------------

function disableControls() {
    document.getElementById('nextStep').setAttribute('disabled', 'disabled');
    document.getElementById('play').setAttribute('disabled', 'disabled');
}

function enableControls() {
    document.getElementById('nextStep').removeAttribute("disabled");
    document.getElementById('play').removeAttribute("disabled");
}

function endAlg(){
  
    const block = document.getElementById('success-message-wrapper');
    block.classList.remove('hidden');
    block.classList.add('visible');

    // TODO: notselected edges

    for (let i=0; i<links.length; i++){

        const gr = d3.select(`[group-id="${links[i].source}-${links[i].target}"]`);
        const edge = gr.select('line');
        edge.classed('notSelected', true);
    }

    saveProgress(section_id, algorithm_id);

  }


// ----------------------------------

function displayErrors(str){

    const errorBlock = document.getElementById('error-message-wrapper');
    
    errorBlock.classList.add('visible');
    errorBlock.classList.remove('hidden');
    document.getElementById('error-mes').textContent = str;
    
}

function removeError() {

    const errorBlock = document.getElementById('error-message-wrapper');

    errorBlock.classList.remove('visible');
    errorBlock.classList.add('hidden');
}