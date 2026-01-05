window.onload = function() {
    let canvas = document.getElementById('chartCanvas');
    let context = canvas.getContext('2d');

    let width = canvas.width;
    let height = canvas.height;

    let xIncrement = 150;
    let yIncrement = 100;
    let valueIncrement = 20;
    let textOffset = 5;

    // Multiple data series
    let data1 = [];
    let data2 = [];
    let data3 = [];

    // Control variables
    let isPaused = false;
    let updateInterval = 1000;
    let minValue = 0;
    let maxValue = height;
    let showGrid = true;
    let smoothLines = false;
    let chartType = 'line';
    let currentTheme = 'light';
    let intervalId = null;

    // Theme colors
    let themes = {
        light: {
            background: '#ffffff',
            grid: 'gray',
            text: 'black',
            line1: 'green',
            line2: 'blue',
            line3: 'red'
        },
        dark: {
            background: '#2d2d2d',
            grid: '#555',
            text: '#e0e0e0',
            line1: '#00ff00',
            line2: '#00ccff',
            line3: '#ff6666'
        },
        contrast: {
            background: '#000000',
            grid: '#ffffff',
            text: '#ffffff',
            line1: '#ffff00',
            line2: '#00ffff',
            line3: '#ff00ff'
        }
    };

    function drawVerticalLines()
    {
        if (!showGrid) return;
        
        context.strokeStyle = themes[currentTheme].grid;
        context.lineWidth = 1;
        
        for(let i = 0; i< width; i += xIncrement)
        {
            context.beginPath();
            context.moveTo(i, 0);
            context.lineTo(i, height);
            context.stroke();
        }
    }

    function drawHorizontalLines()
    {
        if (!showGrid) return;
        
        context.strokeStyle = themes[currentTheme].grid;
        context.lineWidth = 1;

        for (let i = 0; i < height; i += yIncrement)
        {
            context.beginPath();
            context.moveTo(0, i);
            context.lineTo(width, i);
            context.stroke();
        }
    }

    function drawLineChart(data, color)
    {
        context.strokeStyle = color;
        context.lineWidth = 3;

        if (smoothLines)
        {
            drawSmoothLine(data);
        }
        else
        {
            context.beginPath();
            context.moveTo(0, height - data[0]);

            for (let i = 1; i < data.length; i++)
            {
                context.lineTo(i * valueIncrement, height - data[i]);
            }

            context.stroke();
        }
    }

    function drawSmoothLine(data)
    {
        context.beginPath();
        context.moveTo(0, height - data[0]);

        for (let i = 1; i < data.length - 2; i++)
        {
            let xc = (i * valueIncrement + (i + 1) * valueIncrement) / 2;
            let yc = (height - data[i] + height - data[i + 1]) / 2;
            context.quadraticCurveTo(i * valueIncrement, height - data[i], xc, yc);
        }

        if (data.length > 2)
        {
            context.quadraticCurveTo(
                (data.length - 2) * valueIncrement,
                height - data[data.length - 2],
                (data.length - 1) * valueIncrement,
                height - data[data.length - 1]
            );
        }

        context.stroke();
    }

    function drawBarChart(data, color)
    {
        context.fillStyle = color;
        let barWidth = valueIncrement - 2;

        for (let i = 0; i < data.length; i++)
        {
            context.fillRect(
                i * valueIncrement,
                height - data[i],
                barWidth,
                data[i]
            );
        }
    }

    function drawAreaChart(data, color)
    {
        context.fillStyle = color;
        context.globalAlpha = 0.3;

        context.beginPath();
        context.moveTo(0, height);
        context.lineTo(0, height - data[0]);

        for (let i = 1; i < data.length; i++)
        {
            context.lineTo(i * valueIncrement, height - data[i]);
        }

        context.lineTo((data.length - 1) * valueIncrement, height);
        context.closePath();
        context.fill();

        context.globalAlpha = 1.0;
        drawLineChart(data, color);
    }

    function drawScatterPlot(data, color)
    {
        context.fillStyle = color;

        for (let i = 0; i < data.length; i++)
        {
            context.beginPath();
            context.arc(i * valueIncrement, height - data[i], 4, 0, Math.PI * 2);
            context.fill();
        }
    }

    function drawChart()
    {
        if (chartType === 'line')
        {
            drawLineChart(data1, themes[currentTheme].line1);
            drawLineChart(data2, themes[currentTheme].line2);
            drawLineChart(data3, themes[currentTheme].line3);
        }
        else if (chartType === 'bar')
        {
            drawBarChart(data1, themes[currentTheme].line1);
        }
        else if (chartType === 'area')
        {
            drawAreaChart(data1, themes[currentTheme].line1);
        }
        else if (chartType === 'scatter')
        {
            drawScatterPlot(data1, themes[currentTheme].line1);
            drawScatterPlot(data2, themes[currentTheme].line2);
            drawScatterPlot(data3, themes[currentTheme].line3);
        }
    }

    function drawVerticalLabels()
    {
        context.fillStyle = themes[currentTheme].text;
        context.font = '12px Arial';
        
        for (let i = 0; i < height; i += yIncrement)
        {
            context.fillText(height - i, textOffset, i + 2 * textOffset);
        }
    }

    function drawHorizontalLabels()
    {
        context.fillStyle = themes[currentTheme].text;
        context.font = '12px Arial';
        
        for (let i = 0; i < width; i+=xIncrement)
        {
            context.fillText(i, i + textOffset, height - textOffset);
        }
    }

    function generateRandomNumber()
    {
        return parseInt(Math.random() * (maxValue - minValue) + minValue);
    }

    function generateData()
    {
        for (let i = 0; i <= width; i+= valueIncrement)
        {
            data1[i/valueIncrement] = generateRandomNumber();
            data2[i/valueIncrement] = generateRandomNumber();
            data3[i/valueIncrement] = generateRandomNumber();
        }
    }

    function draw()
    {
        context.fillStyle = themes[currentTheme].background;
        context.fillRect(0, 0, width, height);
        
        drawVerticalLines();
        drawHorizontalLines();
        drawVerticalLabels();
        drawHorizontalLabels();
        drawChart();
        updateStatistics();
    }

    function generateNewValue()
    {
        let newValue1 = generateRandomNumber();
        let newValue2 = generateRandomNumber();
        let newValue3 = generateRandomNumber();
        
        data1.push(newValue1);
        data1.shift();
        
        data2.push(newValue2);
        data2.shift();
        
        data3.push(newValue3);
        data3.shift();
    }

    function updateStatistics()
    {
        let currentValue = data1[data1.length - 1];
        let maxVal = Math.max(...data1);
        let minVal = Math.min(...data1);
        let sum = data1.reduce((a, b) => a + b, 0);
        let average = parseInt(sum / data1.length);
        
        let recentValues = data1.slice(-5);
        let trend = recentValues[4] > recentValues[0] ? '↑ Rising' : '↓ Falling';
        
        document.getElementById('statCurrent').textContent = currentValue;
        document.getElementById('statMax').textContent = maxVal;
        document.getElementById('statMin').textContent = minVal;
        document.getElementById('statAvg').textContent = average;
        document.getElementById('statTrend').textContent = trend;
    }

    function startAnimation()
    {
        if (intervalId) clearInterval(intervalId);
        
        intervalId = setInterval(function() {
            if (!isPaused)
            {
                generateNewValue();
                draw();
            }
        }, updateInterval);
    }

    function resetChart()
    {
        generateData();
        draw();
    }

    function exportChart()
    {
        let link = document.createElement('a');
        link.download = 'chart.png';
        link.href = canvas.toDataURL();
        link.click();
    }

    function applyTheme(theme)
    {
        currentTheme = theme;
        document.body.className = theme;
        draw();
    }

    // Mouse hover tooltip
    canvas.addEventListener('mousemove', function(event)
    {
        let rect = canvas.getBoundingClientRect();
        let x = event.clientX - rect.left;
        let y = event.clientY - rect.top;
        
        let dataIndex = parseInt(x / valueIncrement);
        
        if (dataIndex >= 0 && dataIndex < data1.length)
        {
            let value = data1[dataIndex];
            let tooltip = document.getElementById('tooltip');
            
            tooltip.style.display = 'block';
            tooltip.style.left = event.clientX + 10 + 'px';
            tooltip.style.top = event.clientY + 10 + 'px';
            tooltip.textContent = 'Value: ' + value + ' | Position: ' + (dataIndex * valueIncrement);
        }
    });

    canvas.addEventListener('mouseleave', function()
    {
        document.getElementById('tooltip').style.display = 'none';
    });

    // Control event listeners
    document.getElementById('pauseBtn').addEventListener('click', function()
    {
        isPaused = !isPaused;
        this.textContent = isPaused ? 'Resume' : 'Pause';
    });

    document.getElementById('resetBtn').addEventListener('click', function()
    {
        resetChart();
    });

    document.getElementById('exportBtn').addEventListener('click', function()
    {
        exportChart();
    });

    document.getElementById('speedSlider').addEventListener('input', function()
    {
        updateInterval = parseInt(this.value);
        document.getElementById('speedValue').textContent = this.value;
        startAnimation();
    });

    document.getElementById('minValue').addEventListener('input', function()
    {
        minValue = parseInt(this.value);
    });

    document.getElementById('maxValue').addEventListener('input', function()
    {
        maxValue = parseInt(this.value);
    });

    document.getElementById('gridToggle').addEventListener('change', function()
    {
        showGrid = this.checked;
        draw();
    });

    document.getElementById('smoothToggle').addEventListener('change', function()
    {
        smoothLines = this.checked;
        draw();
    });

    document.getElementById('chartType').addEventListener('change', function()
    {
        chartType = this.value;
        draw();
    });

    document.getElementById('themeSelect').addEventListener('change', function()
    {
        applyTheme(this.value);
    });

    // Initialize
    generateData();
    applyTheme('light');
    startAnimation();
}