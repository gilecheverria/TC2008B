"use strict";

// API base URL is injected by the server (pageControllers.getApiBase) from the
// server's environment variables (PORT, optional PUBLIC_HOST / PUBLIC_URL).
// Fallback only for opening the page outside the server.
const url = `${window.API_BASE || 'http://localhost:5000/'}api/`;
const endpoint = 'allAttempts';

let chart = null;
let intervalID = null;

const colors = [
    'rgba(255, 99, 132, 0.5)',
    'rgba(255, 159, 64, 0.5)',
    'rgba(255, 205, 86, 0.5)',
    'rgba(75, 192, 192, 0.5)',
    'rgba(54, 162, 235, 0.5)',
    'rgba(153, 102, 255, 0.5)',
    'rgba(201, 20, 20, 0.5)'
];

async function getData(url) {
    const response = await fetch(url, {method: 'GET'});
    const data = await response.json().catch(() => null);
    if (!response.ok) {
        const detail = (data && data.message) ? `: ${data.message}` : '';
        throw new Error(`API ${url} failed with HTTP ${response.status}${detail}`);
    }
    if (!Array.isArray(data)) {
        throw new Error(`API ${url} did not return a list of attempts`);
    }
    return data;
}

async function load_charts() {

    if(chart !== null){
        chart.destroy();
    }

    const ctx = document.getElementById('myChart');

    chart = new Chart(ctx, {
    type: 'bar',
    data: {
        datasets: [
        {
          label: 'Total cars in simulation',
          borderWidth: 1
        },
        {
            label: 'Total cars that reached the end',
            borderWidth: 1
        }]
    },
    options: {
        scales: {
        y: {
            beginAtZero: true
        }
        }
    }
    });

    update_chart();
}

async function update_chart(){
    if(chart !== null){
        const yearID = document.getElementById('yearID').value;
        const classRoomID = document.getElementById('classRoomID').value;  
        const query = url + endpoint + '/' + yearID + '/' + classRoomID;  
        let data;
        try {
            data = await getData(query);
        } catch (err) {
            console.error('Failed to load attempts:', err.message);
            return;
        }

        const teamNames = data.map((row) => row['Team_name']);
        const valuesCurrent = data.map((row) => row['attempt_current_cars']);
        const valuesArrived = data.map((row) => row['attempt_total_arrived']);
        const bgColorsCurrent = teamNames.map((_name, index) => colors[index % colors.length]);
        const bgColorsArrived = teamNames.map((_name, index) => colors[index + 2 % colors.length]);
        
        chart.data.labels = teamNames;
        chart.data.datasets[0].data = valuesCurrent;
        chart.data.datasets[1].data = valuesArrived;
        chart.data.datasets[0].backgroundColor = bgColorsCurrent;
        chart.data.datasets[1].backgroundColor = bgColorsArrived;

        chart.update();
    }
}

const loadButton = document.getElementById('loadButton');
const clearButton = document.getElementById('clearButton');

loadButton.addEventListener('click', ()=>{
    load_charts();
});

clearButton.addEventListener('click', ()=>{
    if(chart !== null){
        chart.destroy();
        clearInterval(intervalID);
    }
});

intervalID = setInterval(update_chart, 5000);
